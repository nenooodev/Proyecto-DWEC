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
    return null;
  }

  const datosLogin = await respuestaLogin.json().catch(() => null);

  if (!respuestaLogin.ok || !datosLogin) {
    return null;
  }

  if (datosLogin.twoFactorRequired) {
    const codigo = window.prompt(
      'Introduce el código de verificación de iPasén:',
    );

    if (!codigo) {
      return null;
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
      return null;
    }

    const datos2fa = await respuesta2fa.json().catch(() => null);

    if (!respuesta2fa.ok || !datos2fa?.ok) {
      return null;
    }
  } else if (!datosLogin.ok) {
    return null;
  }

  try {
    const respuestaGrupo = await fetch(`${URL_PROXY_IPASEN}/grupo`, {
      credentials: 'include',
    });

    if (!respuestaGrupo.ok) {
      return null;
    }

    const grupo = await respuestaGrupo.json();

    return {
      usuario,
      rol: 'alumno',
      grupo: grupo.grupo ?? '',
      centro: grupo.centro ?? null,
    };
  } catch {
    return null;
  }
};

export const checkUsuario = async (usuario) => {
  const parametros = new URLSearchParams();
  parametros.set('match', usuario);

  return obtenerTodos('usuarios', parametros);
};

export const configurarAcceso = (formulario) => {
  const mensajeError = formulario.querySelector('#acceso-error');
  const campos = [...formulario.elements].filter(esCampoValidable);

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

    const errores = campos.filter((campo) => {
      campo.dataset.tocado = 'true';
      return validarYMostrar(campo) !== null;
    });

    if (errores.length > 0) {
      errores[0].focus();
      return;
    }

    const datos = new FormData(formulario);
    const usuario = datos.get('usuario').trim();
    const contrasena = datos.get('contrasena');
    const recordarme = datos.get('recordarme') === 'on';

    let usuarioSesion = null;

    try {
      const cargaMsg = document.createElement('p');
      cargaMsg.textContent = 'Cargando...';
      cargaMsg.classList = 'estado-carga';
      formulario.append(cargaMsg);

      const usuarioProxy = await intentarLoginProxy(usuario, contrasena);

      if (usuarioProxy) {
        usuarioSesion = usuarioProxy;
      } else {
        const usuarios = await checkUsuario(usuario);

        if (usuarios.length === 0) {
          mostrarError('El usuario o la contraseña no son correctos.');
          formulario.elements.usuario.focus();
          return;
        }

        usuarioSesion = usuarios[0];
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
