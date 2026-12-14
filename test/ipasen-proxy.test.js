import { createServer } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearServidorProxy } from '../server/ipasen-proxy.mjs';

const leerFormulario = async (req) => {
  let texto = '';
  for await (const chunk of req) {
    texto += chunk;
  }
  return new URLSearchParams(texto);
};

const cookieDe = (res, nombre) =>
  res.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith(`${nombre}=`))
    ?.split(';')[0];

describe('proxy de iPasén', () => {
  let upstream;
  let proxy;
  let baseProxy;
  let ultimoAuth;
  let homeSinNombre;
  let sinSons;

  beforeEach(async () => {
    ultimoAuth = null;
    homeSinNombre = false;
    sinSons = false;
    upstream = createServer(async (req, res) => {
      const enviarJson = (estado, cuerpo, cabeceras = {}) => {
        res.writeHead(estado, {
          'Content-Type': 'application/json',
          ...cabeceras,
        });
        res.end(JSON.stringify(cuerpo));
      };

      if (req.url === '/security/oauth/token' && req.method === 'POST') {
        const form = await leerFormulario(req);

        if (form.get('password') !== 'Clave123') {
          enviarJson(401, { errors: [{ status: 401, detail: 'Credenciales inválidas' }] });
          return;
        }

        if (form.get('2FactorAuthCode') === '123456') {
          enviarJson(
            200,
            { access_token: 'token-1', twoFactorAuthToken: 'trusted-1' },
            { 'token-renew': 'token-2' },
          );
          return;
        }

        enviarJson(200, {
          data: { twoFactorAuthToken: 'challenge-1', sendTo: 'móvil' },
        });
        return;
      }

      if (req.url === '/generales/home') {
        ultimoAuth = req.headers.authorization;
        enviarJson(
          200,
          {
            data: [
              {
                session: [
                  {
                    ...(sinSons
                      ? {
                          fullname: 'Ana López García',
                          simpleName: 'Ana',
                          enrollment: [
                            {
                              enrollment: 'E1',
                              denomination: 'IES Rafael Alberti',
                              course: '2º',
                              unit: 'DAW',
                            },
                          ],
                        }
                      : {}),
                    sons: sinSons
                      ? []
                      : [
                      {
                        ...(homeSinNombre ? {} : { simpleName: 'Ana' }),
                        enrollment: [
                          {
                            enrollment: 'E1',
                            denomination: 'IES Rafael Alberti',
                            course: '2º',
                            unit: 'DAW',
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          { 'token-renew': 'token-renewed-home' },
        );
        return;
      }

      if (req.url === '/generales/info-session') {
        enviarJson(200, {
          data: {
            sons: sinSons
              ? []
              : [
                  {
                    fullname: 'Ana López García',
                    simpleName: 'Ana',
                    enrollment: 'E1',
                    course: '2º',
                    unity: 'DAW',
                  },
                ],
          },
        });
        return;
      }

      enviarJson(404, { errors: [{ detail: 'No encontrado' }] });
    });
    await new Promise((resolve) => upstream.listen(0, resolve));
    const puertoUpstream = upstream.address().port;

    proxy = crearServidorProxy({
      baseUrl: `http://localhost:${puertoUpstream}/`,
    });
    await new Promise((resolve) => proxy.listen(0, resolve));
    baseProxy = `http://localhost:${proxy.address().port}`;
  });

  afterEach(async () => {
    await Promise.all([
      new Promise((resolve) => proxy.close(resolve)),
      new Promise((resolve) => upstream.close(resolve)),
    ]);
  });

  const postJson = (ruta, cuerpo, cookie) =>
    fetch(`${baseProxy}${ruta}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: JSON.stringify(cuerpo),
    });

  it('sin código pide el reto 2FA y no crea sesión', async () => {
    const respuesta = await postJson('/api/ipasen/login', {
      usuario: 'anaa',
      password: 'Clave123',
    });

    expect(respuesta.status).toBe(200);
    await expect(respuesta.json()).resolves.toEqual({
      twoFactorRequired: true,
      sentTo: 'móvil',
    });
    expect(cookieDe(respuesta, 'ipasen_desafio')).toBeTruthy();
    expect(cookieDe(respuesta, 'ipasen_sesion')).toBeUndefined();
  });

  it('con el código crea sesión HttpOnly y el grupo usa el token renovado', async () => {
    const respuestaLogin = await postJson('/api/ipasen/login', {
      usuario: 'anaa',
      password: 'Clave123',
    });
    const cookieDesafio = cookieDe(respuestaLogin, 'ipasen_desafio');

    const respuesta2fa = await postJson(
      '/api/ipasen/login/2fa',
      { codigo: '123456' },
      cookieDesafio,
    );

    expect(respuesta2fa.status).toBe(200);
    await expect(respuesta2fa.json()).resolves.toEqual({ ok: true });
    const cookieSesion = cookieDe(respuesta2fa, 'ipasen_sesion');
    expect(cookieSesion).toBeTruthy();
    expect(
      respuesta2fa.headers.getSetCookie().join(';'),
    ).toContain('HttpOnly');

    const respuestaGrupo = await fetch(`${baseProxy}/api/ipasen/grupo`, {
      headers: { Cookie: cookieSesion },
    });

    expect(ultimoAuth).toBe('Bearer token-1');
    await expect(respuestaGrupo.json()).resolves.toEqual({
      curso: '2º',
      unidad: 'DAW',
      grupo: '2ºDAW',
      centro: 'IES Rafael Alberti',
      nombre: 'Ana',
    });
  });

  it('sin nombre en home lo toma de info-session', async () => {
    homeSinNombre = true;

    const respuestaLogin = await postJson('/api/ipasen/login', {
      usuario: 'anaa',
      password: 'Clave123',
    });
    const cookieDesafio = cookieDe(respuestaLogin, 'ipasen_desafio');
    const respuesta2fa = await postJson(
      '/api/ipasen/login/2fa',
      { codigo: '123456' },
      cookieDesafio,
    );
    const cookieSesion = cookieDe(respuesta2fa, 'ipasen_sesion');

    const respuestaGrupo = await fetch(`${baseProxy}/api/ipasen/grupo`, {
      headers: { Cookie: cookieSesion },
    });

    await expect(respuestaGrupo.json()).resolves.toEqual({
      curso: '2º',
      unidad: 'DAW',
      grupo: '2ºDAW',
      centro: 'IES Rafael Alberti',
      nombre: 'Ana López García',
    });
  });

  it('cuenta de alumno sin sons: el nombre viene del nodo de sesión', async () => {
    sinSons = true;

    const respuestaLogin = await postJson('/api/ipasen/login', {
      usuario: 'anaa',
      password: 'Clave123',
    });
    const cookieDesafio = cookieDe(respuestaLogin, 'ipasen_desafio');
    const respuesta2fa = await postJson(
      '/api/ipasen/login/2fa',
      { codigo: '123456' },
      cookieDesafio,
    );
    const cookieSesion = cookieDe(respuesta2fa, 'ipasen_sesion');

    const respuestaGrupo = await fetch(`${baseProxy}/api/ipasen/grupo`, {
      headers: { Cookie: cookieSesion },
    });

    await expect(respuestaGrupo.json()).resolves.toEqual({
      curso: '2º',
      unidad: 'DAW',
      grupo: '2ºDAW',
      centro: 'IES Rafael Alberti',
      nombre: 'Ana López García',
    });
  });

  it('sin sesión el grupo devuelve 401 y al cerrar sesión se invalida', async () => {
    const sinSesion = await fetch(`${baseProxy}/api/ipasen/grupo`);
    expect(sinSesion.status).toBe(401);

    const respuestaLogin = await postJson('/api/ipasen/login', {
      usuario: 'anaa',
      password: 'Clave123',
    });
    const cookieDesafio = cookieDe(respuestaLogin, 'ipasen_desafio');
    const respuesta2fa = await postJson(
      '/api/ipasen/login/2fa',
      { codigo: '123456' },
      cookieDesafio,
    );
    const cookieSesion = cookieDe(respuesta2fa, 'ipasen_sesion');

    const respuestaLogout = await postJson(
      '/api/ipasen/logout',
      {},
      cookieSesion,
    );
    expect(respuestaLogout.status).toBe(200);

    const trasLogout = await fetch(`${baseProxy}/api/ipasen/grupo`, {
      headers: { Cookie: cookieSesion },
    });
    expect(trasLogout.status).toBe(401);
  });
});
