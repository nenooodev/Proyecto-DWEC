// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SOLICITUD_1 = {
  id: 1,
  titulo: 'Ir al baño',
  observacion: 'Necesito ayuda para llegar al baño adaptado de la planta baja.',
  alumno: { foto: 'http://imagen.png', nombre: 'Marta Sánchez Ruiz' },
  hora: '10:14',
  localizacion: 'Aula 2ºB',
};

const SOLICITUD_2 = {
  id: 2,
  titulo: 'Ayuda con ropa',
  observacion: 'Necesito ayuda para cambiarme después de Educación Física.',
  alumno: { foto: 'http://imagen.png', nombre: 'Hugo Díaz Molina' },
  hora: '10:12',
  localizacion: 'Vestuarios del gimnasio',
};

const clon = (valor) => JSON.parse(JSON.stringify(valor));

describe('vista de solicitudes recibidas', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => clon([SOLICITUD_1, SOLICITUD_2]),
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('lista las solicitudes del API con enlace a su detalle por hash', async () => {
    const { crearVistaSolicitudes } = await import(
      '../js/views/solicitudes.js'
    );

    const vista = await crearVistaSolicitudes();

    expect(vista.querySelectorAll('.ficha-solicitud').length).toBe(2);
    expect(vista.querySelector('.ficha-solicitud').getAttribute('href')).toBe(
      '#/solicitudes/1',
    );
    expect(vista.textContent).toContain('Marta Sánchez Ruiz');
    expect(vista.querySelector('#solicitudes-vacio').hidden).toBe(true);
  });
});

describe('vista de detalle de solicitud', () => {
  it('muestra motivo, observación, ubicación y hora sin acciones futuras', async () => {
    const { crearVistaDetalleSolicitud } = await import(
      '../js/views/detalle-solicitud.js'
    );

    const vista = crearVistaDetalleSolicitud(clon(SOLICITUD_1));

    expect(vista.querySelector('#nombre-solicitante').textContent).toBe(
      'Marta Sánchez Ruiz',
    );
    expect(vista.querySelector('.tarjeta-dato__titulo').textContent).toBe(
      'Ir al baño',
    );
    expect(vista.querySelector('.tarjeta-dato__parrafo').textContent).toContain(
      'baño adaptado',
    );
    expect(vista.querySelector('.tarjeta-dato__lugar').textContent).toContain(
      'Aula 2ºB',
    );
    expect(
      vista.querySelector('.detalle-solicitud__recibida time').dateTime,
    ).toBe('10:14');
    expect(vista.querySelector('.acciones-detalle')).toBeNull();
    expect(vista.querySelector('.mapa')).toBeNull();
  });
});

describe('vista de contacto', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('monta el formulario completo y enlaza a mensajes enviados', async () => {
    const { crearVistaContacto } = await import('../js/views/contacto.js');

    const vista = crearVistaContacto();

    for (const id of [
      'nombre',
      'correo',
      'telefono',
      'prefiero-llamada',
      'tipo-motivo',
      'mensaje',
      'contacto-exito',
    ]) {
      expect(vista.querySelector(`#${id}`), id).not.toBeNull();
    }

    const enlace = vista.querySelector('a[href="#/mensajes"]');
    expect(enlace.textContent).toContain('Ver mensajes enviados');
  });
});

describe('vista de mensajes de contacto', () => {
  let mensajes;

  beforeEach(() => {
    mensajes = [
      {
        id: 99,
        nombre: 'Temporal',
        correo: 'temporal@ejemplo.com',
        telefono: null,
        prefiereLlamada: false,
        tipoMotivo: 'Propuesta de mejora',
        motivo: 'Mensaje temporal para borrar en el test',
        fecha: '2026-12-13T10:00:00.000Z',
      },
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        if (opciones?.method === 'DELETE') {
          mensajes = [];
          return { ok: true, json: async () => ({}) };
        }
        return { ok: true, json: async () => clon(mensajes) };
      }),
    );
    vi.stubGlobal('confirm', () => true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('lista los mensajes y borra el elegido con confirmación', async () => {
    const { crearVistaMensajes } = await import('../js/views/mensajes.js');
    const vista = await crearVistaMensajes();
    document.body.append(vista);

    await vi.waitFor(() => {
      expect(vista.querySelectorAll('.contacto-ficha').length).toBe(1);
    });

    vista.querySelector('button[data-accion="eliminar"]').click();

    await vi.waitFor(() => {
      expect(vista.querySelectorAll('.contacto-ficha').length).toBe(0);
    });
    expect(vista.querySelector('#contactos-vacio').hidden).toBe(false);
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3000/mensajes/99',
      { method: 'DELETE' },
    );
  });
});

describe('vista de perfil', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    sessionStorage.clear();
    localStorage.clear();
  });

  it('muestra los datos de la sesión sin apodar a nadie invitado', async () => {
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vista = crearVistaPerfil({
      usuario: 'anaa',
      correo: 'ana@ejemplo.com',
      rol: 'alumno',
    });

    expect(vista.textContent).toContain('anaa');
    expect(vista.textContent).toContain('ana@ejemplo.com');
    expect(vista.textContent).toContain('Alumno');
    expect(vista.textContent).not.toContain('Invitado');
    expect(
      vista.querySelector('button[data-accion-sesion="cerrar"]').textContent,
    ).toBe('Cerrar sesión');
  });

  it('el alumnado edita su ubicación usual y se refresca la sesión', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        id: 1,
        usuario: 'anaa',
        correo: 'ana@ejemplo.com',
        rol: 'alumno',
        ubicacionUsual: 'Biblioteca',
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);
    sessionStorage.setItem(
      'usuario',
      JSON.stringify({
        id: 1,
        usuario: 'anaa',
        rol: 'alumno',
        ubicacionUsual: 'Aula 2ºB · Planta baja',
      }),
    );
    const { crearVistaPerfil } = await import('../js/views/perfil.js');
    const vista = crearVistaPerfil({
      id: 1,
      usuario: 'anaa',
      correo: 'ana@ejemplo.com',
      rol: 'alumno',
      ubicacionUsual: 'Aula 2ºB · Planta baja',
    });
    document.body.append(vista);

    expect(vista.querySelector('#ubicacion-usual').value).toBe(
      'Aula 2ºB · Planta baja',
    );

    vista.querySelector('#ubicacion-usual').value = 'Biblioteca';
    vista
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await vi.waitFor(() => {
      expect(JSON.parse(sessionStorage.getItem('usuario')).ubicacionUsual).toBe(
        'Biblioteca',
      );
    });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/usuarios/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ubicacionUsual: 'Biblioteca' }),
    });
  });

  it('si la API falla muestra error y no toca la sesión', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500 })),
    );
    const sesionPrevia = {
      id: 1,
      usuario: 'anaa',
      rol: 'alumno',
      ubicacionUsual: 'Aula 2ºB · Planta baja',
    };
    sessionStorage.setItem('usuario', JSON.stringify(sesionPrevia));
    const { crearVistaPerfil } = await import('../js/views/perfil.js');
    const vista = crearVistaPerfil(sesionPrevia);
    document.body.append(vista);

    vista.querySelector('#ubicacion-usual').value = 'Biblioteca';
    vista
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await vi.waitFor(() => {
      expect(vista.querySelector('#perfil-error').textContent).toBe(
        'No se pudo guardar la ubicación usual.',
      );
    });
    expect(JSON.parse(sessionStorage.getItem('usuario'))).toEqual(sesionPrevia);
  });

  it('el perfil PTIS no muestra el formulario de ubicación', async () => {
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vista = crearVistaPerfil({
      id: 2,
      usuario: 'javier',
      correo: 'javier@ejemplo.com',
      rol: 'PTIS',
    });

    expect(vista.querySelector('#ubicacion-usual')).toBeNull();
  });
});

describe('cabecera de bienvenida en los inicios', () => {
  it('el inicio de alumnado la lleva sin botón de cerrar sesión', async () => {
    const { crearVistaInicioAlumno } = await import('../js/views/inicio.js');

    const vista = crearVistaInicioAlumno({
      usuario: 'anaa',
      rol: 'alumno',
    });

    expect(vista.querySelector('.cabecera-perfil__nombre').textContent).toBe(
      'Hola, anaa',
    );
    expect(vista.querySelector('.cabecera-perfil__rol').textContent).toBe(
      'Alumno',
    );
    expect(vista.querySelector('[data-accion-sesion]')).toBeNull();
    expect(vista.querySelector('.cabecera-perfil').parentElement).toBe(vista);
    expect(vista.querySelector('.inicio .cabecera-perfil')).toBeNull();
  });

  it('el inicio PTIS la lleva con su clase propia y rol PTIS', async () => {
    const { crearVistaInicioPtis } = await import('../js/views/inicio.js');

    const vista = crearVistaInicioPtis({ usuario: 'javier', rol: 'PTIS' });

    expect(vista.querySelector('.cabecera-perfil--ptis')).not.toBeNull();
    expect(vista.querySelector('.cabecera-perfil__nombre').textContent).toBe(
      'Hola, javier',
    );
    expect(vista.querySelector('.cabecera-perfil__rol').textContent).toBe(
      'PTIS',
    );
    expect(vista.querySelector('[data-accion-sesion]')).toBeNull();
    expect(vista.querySelector('.cabecera-perfil').parentElement).toBe(vista);
    expect(vista.querySelector('.inicio-ptis .cabecera-perfil')).toBeNull();
  });
});

describe('vista de login', () => {
  it('no enlaza a contacto: el soporte requiere sesión', async () => {
    const { crearVistaLogin } = await import('../js/views/login.js');

    const vista = crearVistaLogin();

    expect(vista.querySelector('a[href="#/contacto"]')).toBeNull();
    expect(vista.querySelector('.login__titulo').textContent).toBe(
      'Bienvenido de nuevo.',
    );
  });
});
