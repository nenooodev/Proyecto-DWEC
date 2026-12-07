import { obtenerTodos } from './almacen.js';
import {
  esCampoValidable,
  aplicarEstado,
  validarYMostrar,
  validarTocados,
  limpiar,
} from './formularios.js';
import {
  validarConfirmacion,
  validarContrasena,
  validarEmail,
  validarFecha,
  validarUsuario,
} from './validacion.js';

/**
 * Configuración del formulario de acceso (login).
 */

const toggleContrasena = (e) => {
  if (e.target.closest('.campo__boton-ojo')) {
    const ojo = e.target.closest('.campo__boton-ojo');
    const input = ojo.parentElement.querySelector('input');
    input.type === 'text' ? (input.type = 'password') : (input.type = 'text');
  }
};

export const checkUsuario = async (usuario, correo) => {
  const parametros = new URLSearchParams();
  parametros.set('match', usuario);

  const usuarios = await obtenerTodos('usuarios', parametros);

  return usuarios.filter(
    (u) => u.correo.toLocaleLowerCase() === correo.toLocaleLowerCase(),
  );
};

export const configurarAcceso = (formulario) => {
  const mensajeError = document.querySelector('#acceso-error');
  const campos = [...formulario.elements].filter(esCampoValidable);
  const casillaCondiciones = formulario.elements.condiciones;
  const errorCondiciones = document.querySelector('#error-aceptar-condiciones');

  const mostrarError = (mensaje) => {
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
  };

  const ocultarError = () => {
    mensajeError.textContent = '';
    mensajeError.hidden = true;
  };

  const mostrarErrorCondiciones = (mensaje) => {
    errorCondiciones.textContent = mensaje;
    errorCondiciones.hidden = false;
    casillaCondiciones.setAttribute('aria-invalid', 'true');
  };

  const ocultarErrorCondiciones = () => {
    errorCondiciones.textContent = '';
    errorCondiciones.hidden = true;
    casillaCondiciones.setAttribute('aria-invalid', 'false');
  };

  casillaCondiciones.addEventListener('change', ocultarErrorCondiciones);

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

    if (!casillaCondiciones.checked) {
      mostrarErrorCondiciones('Debes aceptar las condiciones de la aplicación');
      casillaCondiciones.focus();
      return;
    }

    const datos = new FormData(formulario);
    const usuario = datos.get('usuario').trim();
    const correo = datos.get('correo').trim().toLowerCase();

    let usuarioSesion = null;

    const cargando = true;
    try {
      if (cargando) {
        const cargaMsg = document.createElement('p');
        cargaMsg.textContent = 'Cargando...';
        cargaMsg.classList = 'loading';
        formulario.append(cargaMsg);
      }

      const usuarios = await checkUsuario(usuario, correo);

      if (usuarios.length === 0) {
        mostrarError('El usuario o el correo no son correctos.');
        formulario.elements.usuario.focus();
        return;
      }

      usuarioSesion = usuarios[0];
      sessionStorage.setItem('usuario', JSON.stringify(usuarioSesion));
    } catch (error) {
      if (document.querySelector('.server-error')) return;
      const errorMsg = document.createElement('p');
      errorMsg.classList = 'server-error';
      errorMsg.textContent = error;
      formulario.append(errorMsg);
      setTimeout(() => document.querySelector('.server-error').remove(), 5000);
    } finally {
      document.querySelector('.loading')?.remove();
    }

    if (!usuarioSesion) return;

    limpiar(campos);
    formulario.reset();
    window.location.href =
      usuarioSesion.rol === 'PTIS' ? 'inicio-ptis.html' : 'index.html';
  });

  formulario.addEventListener('input', ocultarError);
  document.addEventListener('click', toggleContrasena);
};
