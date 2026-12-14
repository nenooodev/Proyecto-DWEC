// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const USUARIOS_SEED = [
  {
    id: 1,
    usuario: 'alumnas123',
    correo: 'ana@ejemplo.com',
    fechaNacimiento: '2004-03-12',
    condiciones: true,
    rol: 'alumno',
  },
  {
    id: 2,
    usuario: 'javierp123',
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
          pattern="[a-z]{7}[0-9]{3,4}"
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
    await enviar('javierp123', 'Clave123');

    await vi.waitFor(() => {
      expect(sessionStorage.getItem('usuario')).toContain('javier');
    });
    expect(sessionStorage.getItem('usuario')).toContain('PTIS');
    expect(sessionStorage.getItem('usuario')).not.toContain('Clave123');
    expect(localStorage.getItem('usuario')).toBeNull();
    expect(window.location.hash).toBe('#/inicio-ptis');
  });

  it('con «Recordarme» guarda la sesión en localStorage', async () => {
    await enviar('alumnas123', 'Clave123', true);

    await vi.waitFor(() => {
      expect(localStorage.getItem('usuario')).toContain('alumnas123');
    });
    expect(sessionStorage.getItem('usuario')).toBeNull();
    expect(window.location.hash).toBe('#/');
  });

  it('con usuario inexistente muestra error y no crea sesión', async () => {
    const formulario = await enviar('nadiezz123', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#acceso-error').textContent).toBe(
        'El usuario o la contraseña no son correctos.',
      );
    });
    expect(formulario.elements.usuario.value).toBe('nadiezz123');
    expect(sessionStorage.getItem('usuario')).toBeNull();
    expect(localStorage.getItem('usuario')).toBeNull();
  });

  it('un usuario fuera del formato 7 letras + 3-4 números se rechaza sin consultar', async () => {
    await enviar('anaa', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#error-usuario').textContent).toBe(
        'El usuario debe tener 7 letras minúsculas seguidas de 3 o 4 números.',
      );
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('usuario')).toBeNull();
  });

  it('una contraseña corta de una cuenta existente también entra', async () => {
    await enviar('javierp123', 'abc');

    await vi.waitFor(() => {
      expect(sessionStorage.getItem('usuario')).toContain('javier');
    });
  });

  it('la contraseña vacía marca su campo y no consulta nada', async () => {
    await enviar('javierp123', '');

    await vi.waitFor(() => {
      expect(document.querySelector('#error-contrasena').textContent).toBe(
        'Este campo es obligatorio',
      );
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('usuario')).toBeNull();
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
              nombre: 'Ana López García',
            }),
          };
        }
        if (String(url).includes('/api/ipasen/login')) {
          return { ok: true, json: async () => ({ ok: true }) };
        }
        return { ok: true, json: async () => USUARIOS_SEED };
      }),
    );

    await enviar('proxius123', 'Clave123');

    await vi.waitFor(() => {
      const guardada = JSON.parse(sessionStorage.getItem('usuario'));
      expect(guardada.usuario).toBe('proxius123');
      expect(guardada.grupo).toBe('2ºDAW');
      expect(guardada.rol).toBe('alumno');
      expect(guardada.nombre).toBe('Ana López García');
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

    await enviar('proxius123', 'Clave123');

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

    const formulario = await enviar('proxius123', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#acceso-error').textContent).toBe(
        'Credenciales inválidas (detalle upstream)',
      );
    });
    expect(formulario.elements.usuario.value).toBe('proxius123');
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

    await enviar('proxius123', 'Clave123');

    await vi.waitFor(() => {
      expect(document.querySelector('#acceso-error').textContent).toBe(
        'No se pudo contactar con el servidor de iPasén. Revisa que el proxy esté en marcha.',
      );
    });
    expect(sessionStorage.getItem('usuario')).toBeNull();
  });
});
