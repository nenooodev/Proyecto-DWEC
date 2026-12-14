// Proxy local entre el navegador y la API pública de Séneca/iPasén.
// El token de acceso vive solo en memoria del servidor; el navegador recibe
// una cookie HttpOnly de sesión. Ver docs/ipasen-spike.md.
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';

if (existsSync('.env')) {
  try {
    process.loadEnvFile('.env');
  } catch {
    // Sin .env se usan solo las variables del entorno.
  }
}

const BASE_POR_DEFECTO =
  'https://seneca.juntadeandalucia.es/api/public/';
const USER_AGENT =
  'iPasen/12.10.1(Google Pixel 7;ANDROID 14;Scale/2.625)';

const leerCookies = (req) => {
  const cookies = {};

  for (const parte of (req.headers.cookie ?? '').split(';')) {
    const [nombre, ...resto] = parte.trim().split('=');

    if (nombre) {
      cookies[nombre] = resto.join('=');
    }
  }

  return cookies;
};

const cookieSesion = (nombre, valor, req, maxAge) => {
  const seguro =
    req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https'
      ? '; Secure'
      : '';
  const caducidad = maxAge !== undefined ? `; Max-Age=${maxAge}` : '';

  return `${nombre}=${valor}; HttpOnly; SameSite=Lax; Path=/${seguro}${caducidad}`;
};

const leerJson = async (req) => {
  let texto = '';

  for await (const chunk of req) {
    texto += chunk;
  }

  try {
    return texto ? JSON.parse(texto) : {};
  } catch {
    return {};
  }
};

export const crearServidorProxy = ({
  baseUrl = BASE_POR_DEFECTO,
  fetchUpstream = fetch,
  sesiones = new Map(),
  desafios = new Map(),
} = {}) => {
  const cabecerasCors = (req) => {
    const origen = req.headers.origin ?? '';
    return /^https?:\/\/localhost(:\d+)?$/.test(origen)
      ? {
          'Access-Control-Allow-Origin': origen,
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          Vary: 'Origin',
        }
      : {};
  };

  const enviarJson = (req, res, estado, cuerpo, cabeceras = {}) => {
    res.writeHead(estado, {
      'Content-Type': 'application/json',
      ...cabecerasCors(req),
      ...cabeceras,
    });
    res.end(JSON.stringify(cuerpo));
  };

  const formularioToken = (datos) =>
    new URLSearchParams({
      grant_type: 'password',
      scope: 'PASENDROID',
      client_id: 'ipasen',
      ...datos,
    });

  const pedirToken = async (formulario) => {
    const respuesta = await fetchUpstream(`${baseUrl}security/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': USER_AGENT,
      },
      body: formulario,
    });
    const cuerpo = await respuesta.json().catch(() => ({}));

    return { respuesta, cuerpo };
  };

  const crearSesion = (res, req, sesion) => {
    const id = randomUUID();
    sesiones.set(id, sesion);
    res.setHeader('Set-Cookie', cookieSesion('ipasen_sesion', id, req));
    return id;
  };

  const servidor = createServer(async (req, res) => {
    const ruta = new URL(req.url, 'http://localhost').pathname;

    try {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, cabecerasCors(req));
        res.end();
        return;
      }

      if (req.method === 'POST' && ruta === '/api/ipasen/login') {
        const datos = await leerJson(req);
        const usuario = datos.usuario ?? process.env.IPASEN_USER ?? '';
        const password = datos.password ?? process.env.IPASEN_PASSWORD ?? '';

        if (!usuario || !password) {
          enviarJson(req, res, 400, { error: 'Faltan credenciales' });
          return;
        }

        const { respuesta, cuerpo } = await pedirToken(
          formularioToken({ username: usuario, password }),
        );

        if (respuesta.ok && cuerpo.access_token) {
          crearSesion(res, req, {
            usuario,
            password,
            accessToken: cuerpo.access_token,
            trustedTwoFactorToken: cuerpo.twoFactorAuthToken ?? null,
          });
          enviarJson(req, res, 200, { ok: true });
          return;
        }

        console.warn(
          '[ipasén] login upstream',
          respuesta.status,
          cuerpo.errors?.[0]?.detail ?? cuerpo.message ?? '',
        );

        const reto =
          cuerpo.data?.twoFactorAuthToken ?? cuerpo.twoFactorAuthToken;

        if (reto) {
          const idDesafio = randomUUID();
          desafios.set(idDesafio, {
            usuario,
            password,
            twoFactorAuthToken: reto,
          });
          res.setHeader(
            'Set-Cookie',
            cookieSesion('ipasen_desafio', idDesafio, req),
          );
          enviarJson(req, res, 200, {
            twoFactorRequired: true,
            sentTo: cuerpo.data?.sendTo ?? cuerpo.sendTo ?? null,
          });
          return;
        }

        enviarJson(req, res, 401, {
          error: cuerpo.errors?.[0]?.detail ?? 'Login rechazado',
        });
        return;
      }

      if (req.method === 'POST' && ruta === '/api/ipasen/login/2fa') {
        const datos = await leerJson(req);
        const idDesafio = leerCookies(req).ipasen_desafio;
        const desafio = desafios.get(idDesafio);

        if (!desafio) {
          enviarJson(req, res, 401, { error: 'Sin reto 2FA pendiente' });
          return;
        }

        const { respuesta, cuerpo } = await pedirToken(
          formularioToken({
            username: desafio.usuario,
            password: desafio.password,
            '2FactorAuthToken': desafio.twoFactorAuthToken,
            '2FactorAuthCode': String(datos.codigo ?? ''),
            trustDevice: 'true',
          }),
        );

        if (respuesta.ok && cuerpo.access_token) {
          desafios.delete(idDesafio);
          const idSesion = crearSesion(res, req, {
            usuario: desafio.usuario,
            password: desafio.password,
            accessToken: cuerpo.access_token,
            trustedTwoFactorToken:
              cuerpo.twoFactorAuthToken ?? desafio.twoFactorAuthToken,
          });
          res.setHeader('Set-Cookie', [
            cookieSesion('ipasen_sesion', idSesion, req),
            cookieSesion('ipasen_desafio', '', req, 0),
          ]);
          enviarJson(req, res, 200, { ok: true });
          return;
        }

        enviarJson(req, res, 401, {
          error: cuerpo.errors?.[0]?.detail ?? 'Código incorrecto',
        });
        return;
      }

      if (req.method === 'GET' && ruta === '/api/ipasen/grupo') {
        const idSesion = leerCookies(req).ipasen_sesion;
        const sesion = sesiones.get(idSesion);

        if (!sesion) {
          enviarJson(req, res, 401, { error: 'Sin sesión' });
          return;
        }

        const pedirHome = async () => {
          const respuestaHome = await fetchUpstream(
            `${baseUrl}generales/home`,
            {
              headers: {
                Authorization: `Bearer ${sesion.accessToken}`,
                'User-Agent': USER_AGENT,
              },
            },
          );
          const renovado = respuestaHome.headers.get('token-renew');

          if (renovado) {
            sesion.accessToken = renovado;
          }

          return respuestaHome;
        };

        let respuesta = await pedirHome();
        console.warn('[ipasén] grupo upstream', respuesta.status);

        if (respuesta.status === 401 && sesion.trustedTwoFactorToken) {
          const { respuesta: respuestaLogin, cuerpo: cuerpoLogin } =
            await pedirToken(
              formularioToken({
                username: sesion.usuario,
                password: sesion.password,
                '2FactorAuthToken': sesion.trustedTwoFactorToken,
              }),
            );

          if (respuestaLogin.ok && cuerpoLogin.access_token) {
            sesion.accessToken = cuerpoLogin.access_token;
            if (cuerpoLogin.twoFactorAuthToken) {
              sesion.trustedTwoFactorToken =
                cuerpoLogin.twoFactorAuthToken;
            }
            respuesta = await pedirHome();
            console.warn(
              '[ipasén] grupo upstream tras relogin',
              respuesta.status,
            );
          }
        }

        if (!respuesta.ok) {
          enviarJson(req, res, respuesta.status, {
            error: 'No se pudo leer el grupo',
          });
          return;
        }

        const cuerpo = await respuesta.json().catch(() => ({}));
        const envoltura = cuerpo.data ?? cuerpo;
        const home = Array.isArray(envoltura) ? envoltura[0] : envoltura;

        const buscarInscripcion = (nodo) => {
          if (!nodo || typeof nodo !== 'object') {
            return null;
          }

          if (
            !Array.isArray(nodo) &&
            nodo.course !== undefined &&
            nodo.unit !== undefined &&
            nodo.enrollment !== undefined
          ) {
            return nodo;
          }

          for (const valor of Object.values(nodo)) {
            const encontrada = buscarInscripcion(valor);

            if (encontrada) {
              return encontrada;
            }
          }

          return null;
        };

        const inscripcion =
          home?.session?.[0]?.sons?.[0]?.enrollment?.[0] ??
          buscarInscripcion(home);

        if (!inscripcion) {
          enviarJson(req, res, 502, { error: 'Sin datos de grupo' });
          return;
        }

        const curso = inscripcion.course ?? '';
        const unidad = inscripcion.unit ?? '';
        const grupo = unidad.startsWith(curso) && curso ? unidad : `${curso}${unidad}`;

        const nombreDe = (nodo) => {
          if (!nodo) {
            return null;
          }

          if (nodo.fullname) {
            return nodo.fullname;
          }

          const partes = [
            nodo.simpleName ?? nodo.name ?? nodo.firstName,
            nodo.surname ?? nodo.lastName,
            nodo.secondSurname,
          ].filter(Boolean);

          return partes.join(' ').trim() || null;
        };

        const hijos = home?.session?.[0]?.sons ?? [];
        const hijo =
          hijos.find((son) => son.enrollment?.[0] === inscripcion) ??
          hijos[0] ??
          null;
        let nombre = nombreDe(hijo);

        if (!nombre && hijos.length === 0) {
          // Cuenta de alumno: sin hijos en `sons`, el nombre va en el nodo de sesión.
          nombre = nombreDe(home?.session?.[0] ?? null);
        }

        const clavesDe = (nodo) =>
          nodo && typeof nodo === 'object' ? Object.keys(nodo).join(',') : '';
        console.warn(
          '[ipasén] home claves',
          `raiz:${clavesDe(home)} session0:${clavesDe(home?.session?.[0])} son0:${clavesDe(hijos[0])} inscripcion:${clavesDe(inscripcion)}`,
        );

        if (!nombre) {
          try {
            const respuestaInfo = await fetchUpstream(
              `${baseUrl}generales/info-session`,
              {
                headers: {
                  Authorization: `Bearer ${sesion.accessToken}`,
                  'User-Agent': USER_AGENT,
                },
              },
            );
            console.warn(
              '[ipasén] info-session upstream',
              respuestaInfo.status,
            );
            const renovadoInfo = respuestaInfo.headers.get('token-renew');

            if (renovadoInfo) {
              sesion.accessToken = renovadoInfo;
            }

            if (respuestaInfo.ok) {
              const cuerpoInfo = await respuestaInfo.json().catch(() => ({}));
              const datosInfo = cuerpoInfo.data ?? cuerpoInfo;
              const hijosInfo = Array.isArray(datosInfo.sons)
                ? datosInfo.sons
                : [];
              const hijoInfo =
                hijosInfo.find(
                  (son) =>
                    String(son.enrollment) === String(inscripcion.enrollment),
                ) ??
                hijosInfo[0] ??
                null;
              console.warn(
                '[ipasén] info-session claves',
                `son0:${clavesDe(hijoInfo)}`,
              );
              nombre = nombreDe(hijoInfo);
            }
          } catch {
            // Sin nombre de info-session, la app cae al usuario como nombre visible.
          }
        }

        enviarJson(req, res, 200, {
          curso,
          unidad,
          grupo: grupo.trim(),
          centro: inscripcion.denomination ?? null,
          nombre,
        });
        return;
      }

      if (req.method === 'POST' && ruta === '/api/ipasen/logout') {
        sesiones.delete(leerCookies(req).ipasen_sesion);
        res.setHeader(
          'Set-Cookie',
          cookieSesion('ipasen_sesion', '', req, 0),
        );
        enviarJson(req, res, 200, { ok: true });
        return;
      }

      enviarJson(req, res, 404, { error: 'Ruta no encontrada' });
    } catch {
      enviarJson(req, res, 502, { error: 'Error en el proxy de iPasén' });
    }
  });

  return servidor;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const puerto = Number(process.env.IPASEN_PROXY_PORT || 4000);
  crearServidorProxy({
    baseUrl: process.env.IPASEN_API_BASE_URL || BASE_POR_DEFECTO,
  }).listen(puerto, () => {
    console.log(`Proxy de iPasén en http://localhost:${puerto}`);
  });
}
