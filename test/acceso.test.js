// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const USUARIOS_SEED = [
  {
    id: 1,
    usuario: 'anaa',
    correo: 'ana@ejemplo.com',
    fechaNacimiento: '2004-03-12',
    condiciones: true,
    rol: 'alumno',
  },
  {
    id: 2,
    usuario: 'javier',
    correo: 'javier@ejemplo.com',
    fechaNacimiento: '1999-05-23',
    condiciones: true,
    rol: 'PTIS',
  },
];

const montarFormulario = () => {
  document.body.innerHTML = `
    <form id="formulario-acceso" novalidate>
      <p class="aviso-error" id="acceso-error" role="alert" hidden></p>
      <div class="campo">
        <label class="campo__etiqueta" for="usuario">Usuario iPasen</label>
        <input
          id="usuario"
          name="usuario"
          type="text"
          minlength="4"
          maxlength="30"
          required
        />
        <p class="campo__error" id="error-usuario" hidden></p>
      </div>
      <div class="campo">
        <label class="campo__etiqueta" for="contrasena">Contraseña</label>
        <div class="campo__caja">
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            minlength="8"
            maxlength="64"
            required
          />
          <button
            class="campo__boton-ojo"
            type="button"
            aria-label="Mostrar u ocultar contraseña"
            aria-pressed="false"
          >
            <img src="assets/icons/ojo-contrasena.svg" alt="" />
          </button>
        </div>
        <p class="campo__error" id="error-contrasena" hidden></p>
      </div>
      <div class="login__recordar">
        <input id="recordarme" name="recordarme" type="checkbox" />
        <label for="recordarme">Recordarme en este dispositivo</label>
      </div>
      <button type="submit">Inicia sesión</button>
    </form>`;
  return document.querySelector('#formulario-acceso');
};

describe('acceso iPasen', () => {
  let fetchMock;

  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
    localStorage.clear();
    fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => USUARIOS_SEED,
    }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    sessionStorage.clear();
    localStorage.clear();
  });

  const enviar = async (usuario, contrasena, recordarme = false) => {
    const formulario = montarFormulario();
    const { configurarAcceso } = await import('../js/acceso.js');
    configurarAcceso(formulario);
    formulario.elements.usuario.value = usuario;
    formulario.elements.contrasena.value = contrasena;
    formulario.elements.recordarme.checked = recordarme;
    formulario.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    return formulario;
  };

  it('con usuario PTIS válido crea sesión sin guardar la contraseña', async () => {
    await enviar('javier', 'Clave123');

    await vi.waitFor(() => {
      expect(sessionStorage.getItem('usuario')).toContain('javier');
    });
    expect(sessionStorage.getItem('usuario')).toContain('PTIS');
    expect(sessionStorage.getItem('usuario')).not.toContain('Clave123');
    expect(localStorage.getItem('usuario')).toBeNull();
    expect(window.location.hash).toBe('#/inicio-ptis');
  });

  it('con «Recordarme» guarda la sesión en localStorage', async () => {
    await enviar('anaa', 'Clave123', true);

    await vi.waitFor(() => {
      expect(localStorage.getItem('usuario')).toContain('anaa');
    });
    expect(sessionStorage.getItem('usuario')).toBeNull();
    expect(window.location.hash).toBe('#/');
  });

  it('con usuario inexistente muestra error y no crea sesión', async () => {
    const formulario = await enviar('nadie1', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#acceso-error').textContent).toBe(
        'El usuario o la contraseña no son correctos.',
      );
    });
    expect(formulario.elements.usuario.value).toBe('nadie1');
    expect(sessionStorage.getItem('usuario')).toBeNull();
    expect(localStorage.getItem('usuario')).toBeNull();
  });

  it('con contraseña débil no consulta la API ni crea sesión', async () => {
    await enviar('javier', 'clave');

    await vi.waitFor(() => {
      expect(document.querySelector('#error-contrasena').textContent).toContain(
        'al menos 8 caracteres',
      );
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('usuario')).toBeNull();
  });

  it('el botón ojo alterna visibilidad y aria-pressed', async () => {
    const formulario = montarFormulario();
    const { configurarAcceso } = await import('../js/acceso.js');
    configurarAcceso(formulario);
    const boton = document.querySelector('.campo__boton-ojo');
    const { contrasena } = formulario.elements;

    boton.click();
    expect(contrasena.type).toBe('text');
    expect(boton.getAttribute('aria-pressed')).toBe('true');

    boton.click();
    expect(contrasena.type).toBe('password');
    expect(boton.getAttribute('aria-pressed')).toBe('false');
  });

  it('con el proxy de iPasén crea la sesión del grupo sin tocar el seed', async () => {
    const urls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        urls.push(String(url));
        if (String(url).includes('/api/ipasen/grupo')) {
          return {
            ok: true,
            json: async () => ({
              curso: '2º',
              unidad: 'DAW',
              grupo: '2ºDAW',
              centro: 'IES Rafael Alberti',
            }),
          };
        }
        if (String(url).includes('/api/ipasen/login')) {
          return { ok: true, json: async () => ({ ok: true }) };
        }
        return { ok: true, json: async () => USUARIOS_SEED };
      }),
    );

    await enviar('proxyuser', 'Clave123');

    await vi.waitFor(() => {
      const guardada = JSON.parse(sessionStorage.getItem('usuario'));
      expect(guardada.usuario).toBe('proxyuser');
      expect(guardada.grupo).toBe('2ºDAW');
      expect(guardada.rol).toBe('alumno');
    });
    expect(sessionStorage.getItem('usuario')).not.toContain('Clave123');
  });

  it('con reto 2FA del proxy pide el código y completa el acceso', async () => {
    vi.stubGlobal('prompt', () => '123456');
    const codigos = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        if (String(url).includes('/api/ipasen/login/2fa')) {
          codigos.push(JSON.parse(opciones.body).codigo);
          return { ok: true, json: async () => ({ ok: true }) };
        }
        if (String(url).includes('/api/ipasen/login')) {
          return {
            ok: true,
            json: async () => ({ twoFactorRequired: true, sentTo: 'móvil' }),
          };
        }
        if (String(url).includes('/api/ipasen/grupo')) {
          return {
            ok: true,
            json: async () => ({ curso: '2º', unidad: 'DAW', grupo: '2ºDAW' }),
          };
        }
        return { ok: true, json: async () => USUARIOS_SEED };
      }),
    );

    await enviar('proxyuser', 'Clave123');

    await vi.waitFor(() => {
      expect(JSON.parse(sessionStorage.getItem('usuario')).grupo).toBe(
        '2ºDAW',
      );
    });
    expect(codigos).toEqual(['123456']);
  });

  it('si no es del seed ni el proxy lo acepta muestra su detalle', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) =>
        String(url).includes(':4000')
          ? {
              ok: false,
              status: 401,
              json: async () => ({ error: 'Credenciales inválidas (detalle upstream)' }),
            }
          : { ok: true, json: async () => USUARIOS_SEED },
      ),
    );

    const formulario = await enviar('proxyuser', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#acceso-error').textContent).toBe(
        'Credenciales inválidas (detalle upstream)',
      );
    });
    expect(formulario.elements.usuario.value).toBe('proxyuser');
    expect(sessionStorage.getItem('usuario')).toBeNull();
  });

  it('si no es del seed y el proxy no responde muestra el error de conexión', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (String(url).includes(':4000')) {
          throw new TypeError('Failed to fetch');
        }
        return { ok: true, json: async () => USUARIOS_SEED };
      }),
    );

    await enviar('proxyuser', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#acceso-error').textContent).toBe(
        'No se pudo contactar con el servidor de iPasén. Revisa que el proxy esté en marcha.',
      );
    });
    expect(sessionStorage.getItem('usuario')).toBeNull();
  });
});
