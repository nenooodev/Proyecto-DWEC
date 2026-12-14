import { obtenerTodos } from './almacen.js';
import {
  aplicarEstado,
  esCampoValidable,
  limpiar,
  validarTocados,
  validarYMostrar,
} from './formularios.js';

const toggleContrasena = (e) => {
  const ojo = e.target.closest('.campo__boton-ojo');

  if (!ojo) {
    return;
  }

  const input = ojo.parentElement.querySelector('input');
  const mostrar = input.type === 'password';
  input.type = mostrar ? 'text' : 'password';
  ojo.setAttribute('aria-pressed', String(mostrar));
};

let toggleContrasenaInstalado = false;

const URL_PROXY_IPASEN = 'http://localhost:4000/api/ipasen';

const ERROR_CONEXION_IPASEN =
  'No se pudo contactar con el servidor de iPasén. Revisa que el proxy esté en marcha.';

const intentarLoginProxy = async (usuario, contrasena) => {
  let respuestaLogin;

  try {
    respuestaLogin = await fetch(`${URL_PROXY_IPASEN}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ usuario, password: contrasena }),
    });
  } catch {
    return { error: ERROR_CONEXION_IPASEN };
  }

  const datosLogin = await respuestaLogin.json().catch(() => null);

  if (!datosLogin) {
    return { error: 'El usuario o la contraseña no son correctos.' };
  }

  if (datosLogin.twoFactorRequired) {
    const codigo = window.prompt(
      'Introduce el código de verificación de iPasén:',
    );

    if (!codigo) {
      return { error: 'Inicio de sesión cancelado.' };
    }

    let respuesta2fa;

    try {
      respuesta2fa = await fetch(`${URL_PROXY_IPASEN}/login/2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ codigo }),
      });
    } catch {
      return { error: ERROR_CONEXION_IPASEN };
    }

    const datos2fa = await respuesta2fa.json().catch(() => null);

    if (!respuesta2fa.ok || !datos2fa?.ok) {
      return {
        error: datos2fa?.error ?? 'El usuario o la contraseña no son correctos.',
      };
    }
  } else if (!respuestaLogin.ok || !datosLogin.ok) {
    return {
      error: datosLogin.error ?? 'El usuario o la contraseña no son correctos.',
    };
  }

  try {
    const respuestaGrupo = await fetch(`${URL_PROXY_IPASEN}/grupo`, {
      credentials: 'include',
    });

    if (!respuestaGrupo.ok) {
      return { error: 'No se pudo leer tu grupo de iPasén.' };
    }

    const grupo = await respuestaGrupo.json();

    return {
      sesion: {
        usuario,
        nombre: grupo.nombre ?? null,
        rol: 'alumno',
        grupo: grupo.grupo ?? '',
        centro: grupo.centro ?? null,
      },
    };
  } catch {
    return { error: 'No se pudo leer tu grupo de iPasén.' };
  }
};

export const checkUsuario = async (usuario) => {
  const parametros = new URLSearchParams();
  parametros.set('match', usuario);

  return obtenerTodos('usuarios', parametros);
};

export const configurarAcceso = (formulario) => {
  const mensajeError = formulario.querySelector('#acceso-error');
  const campos = [...formulario.elements].filter(
    (campo) => esCampoValidable(campo) && campo.name !== 'contrasena',
  );

  const mostrarError = (mensaje) => {
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
  };

  const ocultarError = () => {
    mensajeError.textContent = '';
    mensajeError.hidden = true;
  };

  campos.forEach((campo) => {
    campo.dataset.tocado = 'false';
    aplicarEstado(campo, null);

    campo.addEventListener('blur', () => {
      campo.dataset.tocado = 'true';
      validarTocados(campos);
    });

    campo.addEventListener('input', () => {
      if (campo.dataset.tocado === 'true') {
        validarTocados(campos);
      }
    });
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    ocultarError();

    const datos = new FormData(formulario);
    const contrasena = datos.get('contrasena');

    const errorContrasena = formulario.querySelector('#error-contrasena');
    if (errorContrasena) {
      errorContrasena.hidden = true;
    }

    const errores = campos.filter((campo) => {
      campo.dataset.tocado = 'true';
      return validarYMostrar(campo) !== null;
    });

    if (errores.length > 0) {
      errores[0].focus();
      return;
    }

    if (!contrasena) {
      if (errorContrasena) {
        errorContrasena.textContent = 'Este campo es obligatorio';
        errorContrasena.hidden = false;
      }
      formulario.elements.contrasena.setAttribute('aria-invalid', 'true');
      formulario.elements.contrasena.focus();
      return;
    }
    const usuario = datos.get('usuario').trim();
    const recordarme = datos.get('recordarme') === 'on';

    let usuarioSesion = null;

    try {
      const cargaMsg = document.createElement('p');
      cargaMsg.textContent = 'Cargando...';
      cargaMsg.classList = 'estado-carga';
      formulario.append(cargaMsg);

      const usuarios = await checkUsuario(usuario);

      if (usuarios.length > 0) {
        usuarioSesion = usuarios[0];
      } else {
        const resultadoProxy = await intentarLoginProxy(usuario, contrasena);

        if (resultadoProxy?.sesion) {
          usuarioSesion = resultadoProxy.sesion;
        } else {
          mostrarError(
            resultadoProxy?.error ??
              'El usuario o la contraseña no son correctos.',
          );
          formulario.elements.usuario.focus();
          return;
        }
      }
      const almacenamiento = recordarme ? localStorage : sessionStorage;
      almacenamiento.setItem('usuario', JSON.stringify(usuarioSesion));
    } catch (error) {
      if (document.querySelector('.aviso-error--servidor')) {
        return;
      }
      const errorMsg = document.createElement('p');
      errorMsg.classList = 'aviso-error--servidor';
      errorMsg.textContent = error;
      formulario.append(errorMsg);
      setTimeout(() => document.querySelector('.aviso-error--servidor').remove(), 5000);
    } finally {
      document.querySelector('.estado-carga')?.remove();
    }

    if (!usuarioSesion) {
      return;
    }

    limpiar(campos);
    formulario.reset();
    window.location.hash =
      usuarioSesion.rol === 'PTIS' ? '#/inicio-ptis' : '#/';
  });

  formulario.addEventListener('input', ocultarError);

  if (!toggleContrasenaInstalado) {
    document.addEventListener('click', toggleContrasena);
    toggleContrasenaInstalado = true;
  }
};
