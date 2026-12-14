// @vitest-environment jsdom
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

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

const SOLICITUD_3 = {
  id: 3,
  titulo: 'Ir al baño',
  observacion: 'Estoy en el recreo.',
  alumno: { foto: 'http://imagen.png', nombre: 'anaa' },
  hora: '11:20',
  localizacion: 'Aula 2ºB',
  urgente: false,
  estado: 'pendiente',
  fecha: '2026-12-13T11:20:00.000Z',
  alumnoId: 1,
};

const clon = (valor) => JSON.parse(JSON.stringify(valor));

describe('vista de solicitudes recibidas', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => clon([SOLICITUD_1, SOLICITUD_2, SOLICITUD_3]),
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

    const { elemento: vista, desmontar } = await crearVistaSolicitudes();

    expect(vista.querySelectorAll('.ficha-solicitud').length).toBe(3);
    expect(vista.textContent).toContain('anaa');
    expect(vista.querySelector('.ficha-solicitud').getAttribute('href')).toBe(
      '#/solicitudes/1',
    );
    expect(vista.textContent).toContain('Marta Sánchez Ruiz');
    expect(vista.querySelector('#solicitudes-vacio').hidden).toBe(true);
    desmontar();
  });

  it('refresca la lista al sonar el polling y para al desmontar', async () => {
    vi.useFakeTimers();
    let llamadas = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        llamadas += 1;
        return {
          ok: true,
          json: async () =>
            clon(llamadas > 1 ? [SOLICITUD_1, SOLICITUD_3] : [SOLICITUD_1]),
        };
      }),
    );
    const { crearVistaSolicitudes } = await import(
      '../js/views/solicitudes.js'
    );

    const { elemento: vista, desmontar } = await crearVistaSolicitudes();
    expect(vista.querySelectorAll('.ficha-solicitud').length).toBe(1);

    await vi.advanceTimersByTimeAsync(10000);

    expect(vista.querySelectorAll('.ficha-solicitud').length).toBe(2);
    expect(vista.textContent).toContain('anaa');

    desmontar();
    const llamadasAlDesmontar = llamadas;
    await vi.advanceTimersByTimeAsync(20000);

    expect(llamadas).toBe(llamadasAlDesmontar);
    vi.useRealTimers();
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
    expect(vista.querySelector('#resolver-solicitud')).not.toBeNull();
    expect(vista.querySelector('.mapa')).toBeNull();
  });

  it('marcar como resuelta hace PATCH y vuelve a la bandeja', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ id: 1, estado: 'resuelta' }),
    }));
    vi.stubGlobal('fetch', fetchMock);
    window.location.hash = '';
    const { crearVistaDetalleSolicitud } = await import(
      '../js/views/detalle-solicitud.js'
    );
    const vista = crearVistaDetalleSolicitud({
      ...SOLICITUD_1,
      estado: 'pendiente',
    });
    document.body.append(vista);

    vista.querySelector('#resolver-solicitud').click();

    await vi.waitFor(() => {
      expect(window.location.hash).toBe('#/solicitudes');
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/solicitudes/1',
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'resuelta' }),
      },
    );
  });

  it('una solicitud ya resuelta se muestra como tal y sin botón', async () => {
    const { crearVistaDetalleSolicitud } = await import(
      '../js/views/detalle-solicitud.js'
    );

    const vista = crearVistaDetalleSolicitud({
      ...SOLICITUD_1,
      estado: 'resuelta',
    });

    expect(vista.querySelector('#resolver-solicitud')).toBeNull();
    expect(vista.textContent).toContain('Solicitud resuelta.');
  });
});

describe('vista de contacto', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('monta el formulario completo sin enlace a mensajes para el resto', async () => {
    const { crearVistaContacto } = await import('../js/views/contacto.js');

    const vista = crearVistaContacto({ usuario: 'alumnas123', rol: 'alumno' });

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

    expect(vista.querySelector('a[href="#/mensajes"]')).toBeNull();
  });

  it('el admin global sí ve el enlace a mensajes enviados', async () => {
    const { crearVistaContacto } = await import('../js/views/contacto.js');

    const vista = crearVistaContacto({ usuario: 'admines123', rol: 'admin' });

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
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          { id: 1, nombre: 'Aula 2ºB' },
          { id: 2, nombre: 'Biblioteca' },
        ],
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    sessionStorage.clear();
    localStorage.clear();
  });

  it('muestra los datos de la sesión sin apodar a nadie invitado', async () => {
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vista = await crearVistaPerfil({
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
    expect(
      vista.querySelector('a[href="#/contacto"]').textContent,
    ).toContain('Contacta con soporte');
  });

  it('el título del perfil muestra el nombre de la sesión y no el usuario', async () => {
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vista = await crearVistaPerfil({
      usuario: 'alumnas123',
      nombre: 'Ana López García',
      correo: 'ana@ejemplo.com',
      rol: 'alumno',
    });

    expect(vista.querySelector('.perfil__nombre').textContent).toBe(
      'Ana López García',
    );
    expect(vista.querySelector('.perfil__avatar').textContent).toBe('AL');
  });

  it('los roles admin ven el enlace al registro de PTIS y el alumnado no', async () => {
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vistaAdmin = await crearVistaPerfil({
      usuario: 'admines123',
      nombre: 'Administración',
      rol: 'admin',
    });
    expect(vistaAdmin.querySelector('a[href="#/admin"]')).not.toBeNull();

    const vistaCentro = await crearVistaPerfil({
      usuario: 'admince123',
      nombre: 'Admin IES Rafael Alberti',
      rol: 'admin-centro',
      centro: 'IES Rafael Alberti',
    });
    expect(vistaCentro.querySelector('a[href="#/admin"]')).not.toBeNull();

    const vistaAlumna = await crearVistaPerfil({
      usuario: 'alumnas123',
      nombre: 'Ana López García',
      rol: 'alumno',
    });
    expect(vistaAlumna.querySelector('a[href="#/admin"]')).toBeNull();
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
        grupo: '2ºDAW',
        ubicacionUsual: 'Aula 2ºDAW',
      }),
    );
    const { crearVistaPerfil } = await import('../js/views/perfil.js');
    const vista = await crearVistaPerfil({
      id: 1,
      usuario: 'anaa',
      correo: 'ana@ejemplo.com',
      rol: 'alumno',
      grupo: '2ºDAW',
      ubicacionUsual: 'Aula 2ºDAW',
    });
    document.body.append(vista);

    expect(vista.querySelector('#ubicacion-usual').value).toBe('Mi aula');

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
      ubicacionUsual: 'Aula 2ºB',
    };
    sessionStorage.setItem('usuario', JSON.stringify(sesionPrevia));
    const { crearVistaPerfil } = await import('../js/views/perfil.js');
    const vista = await crearVistaPerfil(sesionPrevia);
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

  it('el perfil PTIS edita su horario habitual y el recordatorio', async () => {
    const parches = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        if (opciones?.method === 'PATCH') {
          parches.push(JSON.parse(opciones.body));
          return { ok: true, json: async () => ({ id: 2 }) };
        }
        return {
          ok: true,
          json: async () => ({
            id: 2,
            disponibilidad: false,
            recordatorioActivo: true,
            horarioHabitual: {
              dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
              desde: '08:00',
              hasta: '14:30',
            },
          }),
        };
      }),
    );
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vista = await crearVistaPerfil({
      id: 2,
      usuario: 'javier',
      correo: 'javier@ejemplo.com',
      rol: 'PTIS',
    });
    document.body.append(vista);

    expect(vista.querySelector('#horario-desde').value).toBe('08:00');
    expect(vista.querySelector('#horario-hasta').value).toBe('14:30');
    expect(vista.querySelector('#recordatorio-activo').checked).toBe(true);
    expect(vista.querySelector('#ubicacion-usual')).toBeNull();

    vista.querySelector('#horario-desde').value = '09:00';
    vista.querySelector('#dia-viernes').checked = false;
    const pedirPermiso = vi.fn(async () => 'granted');
    vi.stubGlobal('Notification', {
      permission: 'default',
      requestPermission: pedirPermiso,
    });
    vista
      .querySelector('#formulario-horario')
      .dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );

    await vi.waitFor(() => {
      expect(parches.length).toBe(1);
    });
    expect(parches[0]).toEqual({
      horarioHabitual: {
        dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves'],
        desde: '09:00',
        hasta: '14:30',
      },
      recordatorioActivo: true,
    });
    expect(pedirPermiso).toHaveBeenCalledTimes(1);
  });

  it('el perfil PTIS no muestra el formulario de ubicación', async () => {
    const { crearVistaPerfil } = await import('../js/views/perfil.js');

    const vista = await crearVistaPerfil({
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

  it('con nombre en la sesión saluda con el nombre y usa sus iniciales', async () => {
    const { crearVistaInicioAlumno } = await import('../js/views/inicio.js');

    const vista = crearVistaInicioAlumno({
      usuario: 'alumnas123',
      nombre: 'Ana López García',
      rol: 'alumno',
    });

    expect(vista.querySelector('.cabecera-perfil__nombre').textContent).toBe(
      'Hola, Ana',
    );
    expect(vista.querySelector('.cabecera-perfil__avatar').textContent).toBe(
      'AL',
    );
  });

  it('el inicio PTIS la lleva con su clase propia y rol PTIS', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) =>
        String(url).includes('/solicitudes')
          ? {
              ok: true,
              json: async () => [
                { id: 1, estado: 'pendiente' },
                { id: 2, estado: 'pendiente' },
                { id: 3, estado: 'resuelta' },
              ],
            }
          : { ok: true, json: async () => ({ id: 3, disponibilidad: true }) },
      ),
    );
    const { crearVistaInicioPtis } = await import('../js/views/inicio.js');

    const vista = await crearVistaInicioPtis({
      id: 2,
      ptisId: 3,
      usuario: 'javierp123',
      nombre: 'Javier Ruiz Molina',
      rol: 'PTIS',
    });

    expect(vista.querySelector('.cabecera-perfil--ptis')).not.toBeNull();
    expect(vista.querySelector('.cabecera-perfil__nombre').textContent).toBe(
      'Hola, Javier',
    );
    expect(vista.querySelector('.cabecera-perfil__rol').textContent).toBe(
      'PTIS',
    );
    expect(vista.querySelector('.acceso__contador').textContent).toContain(
      '2',
    );
    expect(vista.querySelector('[data-accion-sesion]')).toBeNull();
    expect(vista.querySelector('.cabecera-perfil').parentElement).toBe(vista);
    expect(vista.querySelector('.inicio-ptis .cabecera-perfil')).toBeNull();
  });
});

describe('lista de PTIS con el centro', () => {
  let ptisRemotos;

  beforeEach(() => {
    ptisRemotos = [
      {
        id: 1,
        nombre: 'Alex Gómez Berna',
        foto: 'http://imagen.png',
        disponibilidad: true,
        centro: 'IES Rafael Alberti',
      },
      {
        id: 3,
        nombre: 'Javier Ruiz Molina',
        foto: 'http://imagen.png',
        disponibilidad: false,
        centro: 'IES Rafael Alberti',
      },
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ptisRemotos,
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('la cabecera toma el centro de la sesión del alumno', async () => {
    const { crearVistaListaPtis } = await import('../js/views/ptis.js');

    const { elemento } = await crearVistaListaPtis({
      usuario: 'proxius123',
      rol: 'alumno',
      centro: 'IES Universidad Laboral',
    });

    expect(elemento.querySelector('.centro__nombre').textContent).toBe(
      'IES Universidad Laboral',
    );
  });

  it('sin centro en la sesión la cabecera toma el de los PTIS', async () => {
    const { crearVistaListaPtis } = await import('../js/views/ptis.js');

    const { elemento } = await crearVistaListaPtis({
      usuario: 'proxius123',
      rol: 'alumno',
    });

    expect(elemento.querySelector('.centro__nombre').textContent).toBe(
      'IES Rafael Alberti',
    );
  });

  it('cada tarjeta muestra el centro del PTIS bajo su nombre', async () => {
    const { crearVistaListaPtis } = await import('../js/views/ptis.js');

    const { elemento } = await crearVistaListaPtis({ rol: 'alumno' });

    const centroTarjeta = elemento.querySelector('.ficha-ptis__centro');
    expect(centroTarjeta.textContent).toBe('IES Rafael Alberti');
  });

  it('sin centro en los datos la cabecera usa el de reserva y la tarjeta lo omite', async () => {
    ptisRemotos = ptisRemotos.map(({ centro: _centro, ...resto }) => resto);
    const { crearVistaListaPtis } = await import('../js/views/ptis.js');

    const { elemento } = await crearVistaListaPtis({ rol: 'alumno' });

    expect(elemento.querySelector('.centro__nombre').textContent).toBe(
      'Centro desconocido',
    );
    expect(elemento.querySelector('.ficha-ptis__centro')).toBeNull();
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

describe('vista de solicitar asistencia', () => {
  const USUARIA = {
    id: 1,
    usuario: 'alumnas123',
    nombre: 'Ana López García',
    correo: 'ana@ejemplo.com',
    rol: 'alumno',
    grupo: '2ºDAW',
    ubicacionUsual: 'Aula 2ºB',
  };

  let enviosPost;
  let fallarPost;

  beforeEach(() => {
    enviosPost = [];
    fallarPost = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        if (url.includes('/aulas')) {
          return {
            ok: true,
            json: async () => [
              { id: 1, nombre: 'Aula 2ºB' },
              { id: 2, nombre: 'Biblioteca' },
            ],
          };
        }
        if (opciones?.method === 'POST') {
          if (fallarPost) {
            return { ok: false, status: 500 };
          }
          enviosPost.push(JSON.parse(opciones.body));
          return { ok: true, json: async () => ({ id: 7 }) };
        }
        return { ok: true, json: async () => ({}) };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  const enviar = async (usuario, { caso, ubicacion, observacion }) => {
    const { crearVistaSolicitar } = await import(
      '../js/views/solicitar.js'
    );
    const vista = await crearVistaSolicitar(usuario);
    document.body.append(vista);
    vista.querySelector('#caso').value = caso;
    vista.querySelector('#ubicacion-solicitud').value = ubicacion;
    vista.querySelector('#observacion').value = observacion;
    vista
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    return vista;
  };

  it('precarga las aulas y ofrece la ubicación usual como opción por defecto', async () => {
    const { crearVistaSolicitar } = await import(
      '../js/views/solicitar.js'
    );

    const vista = await crearVistaSolicitar(USUARIA);
    const opciones = [
      ...vista.querySelectorAll('#ubicacion-solicitud option'),
    ].map((opcion) => opcion.textContent);

    expect(opciones).toContain('Biblioteca');
    expect(opciones).toContain('Sala de usos múltiples');
    expect(opciones[0]).toContain('Aula 2ºB');
  });

  it('sin elegir ubicación envía la usual con el modelo de datos nuevo', async () => {
    const vista = await enviar(USUARIA, {
      caso: 'Ir al baño',
      ubicacion: '',
      observacion: 'Estoy en el recreo y necesito asistencia.',
    });

    await vi.waitFor(() => {
      expect(enviosPost.length).toBe(1);
    });
    const [cuerpo] = enviosPost;
    expect(cuerpo.titulo).toBe('Ir al baño');
    expect(cuerpo.localizacion).toBe('Aula 2ºB');
    expect(cuerpo.alumnoId).toBe(1);
    expect(cuerpo.alumno.nombre).toBe('Ana López García');
    expect(cuerpo.urgente).toBe(false);
    expect(cuerpo.estado).toBe('pendiente');
    expect(Number.isNaN(Date.parse(cuerpo.fecha))).toBe(false);
    expect(cuerpo.hora).toMatch(/^\d{2}:\d{2}$/);
    await vi.waitFor(() => {
      expect(vista.querySelector('#solicitud-exito').hidden).toBe(false);
    });
  });

  it('sin nombre en la sesión guarda el usuario como nombre', async () => {
    const sinNombre = { ...USUARIA };
    delete sinNombre.nombre;

    await enviar(sinNombre, {
      caso: 'Ir al baño',
      ubicacion: '',
      observacion: '',
    });

    await vi.waitFor(() => {
      expect(enviosPost.length).toBe(1);
    });
    expect(enviosPost[0].alumno.nombre).toBe('alumnas123');
  });

  it('la ubicación elegida en el select manda sobre la usual', async () => {
    await enviar(USUARIA, {
      caso: 'Ayuda con ropa',
      ubicacion: 'Biblioteca',
      observacion: '',
    });

    await vi.waitFor(() => {
      expect(enviosPost.length).toBe(1);
    });
    expect(enviosPost[0].localizacion).toBe('Biblioteca');
  });

  it('«Mi aula» se envía resuelta al aula del grupo', async () => {
    await enviar(USUARIA, {
      caso: 'Ayuda en desplazamiento',
      ubicacion: 'Mi aula',
      observacion: '',
    });

    await vi.waitFor(() => {
      expect(enviosPost.length).toBe(1);
    });
    expect(enviosPost[0].localizacion).toBe('Aula 2ºDAW');
  });

  it('sin ubicación elegida ni usual muestra error y no envía', async () => {
    const vista = await enviar(
      { ...USUARIA, ubicacionUsual: undefined },
      { caso: 'Ir al baño', ubicacion: '', observacion: '' },
    );

    await vi.waitFor(() => {
      expect(vista.querySelector('#error-ubicacion-solicitud').hidden).toBe(
        false,
      );
    });
    expect(enviosPost.length).toBe(0);
  });

  it('si la API falla muestra error general y conserva lo escrito', async () => {
    fallarPost = true;

    const vista = await enviar(USUARIA, {
      caso: 'Subir a ATECA',
      ubicacion: 'Biblioteca',
      observacion: 'Necesito subir en el ascensor',
    });

    await vi.waitFor(() => {
      expect(vista.querySelector('#solicitud-error').textContent).toBe(
        'No se pudo enviar la solicitud. Inténtalo de nuevo más tarde.',
      );
    });
    expect(vista.querySelector('#caso').value).toBe('Subir a ATECA');
    expect(vista.querySelector('#observacion').value).toBe(
      'Necesito subir en el ascensor',
    );
  });
});

describe('vista de asistencia urgente', () => {
  const USUARIA = {
    id: 1,
    usuario: 'anaa',
    correo: 'ana@ejemplo.com',
    rol: 'alumno',
    grupo: '2ºDAW',
    ubicacionUsual: 'Aula 2ºDAW',
  };

  let enviosPost;

  beforeEach(() => {
    vi.useFakeTimers();
    enviosPost = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        if (opciones?.method === 'POST') {
          enviosPost.push(JSON.parse(opciones.body));
        }
        return { ok: true, json: async () => ({ id: 9 }) };
      }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  const abrirModal = async (usuario) => {
    const { crearVistaUrgente } = await import('../js/views/urgente.js');
    const resultado = crearVistaUrgente(usuario);
    document.body.append(resultado.elemento);
    resultado.elemento.querySelector('#urgente-abrir').click();
    return resultado;
  };

  it('al acabar la cuenta atrás envía la solicitud urgente sola', async () => {
    const { elemento } = await abrirModal(USUARIA);

    expect(elemento.querySelector('#urgente-cuenta').textContent).toBe('5');

    await vi.advanceTimersByTimeAsync(5000);

    expect(enviosPost.length).toBe(1);
    expect(enviosPost[0].urgente).toBe(true);
    expect(enviosPost[0].titulo).toBe('Asistencia urgente');
    expect(enviosPost[0].localizacion).toBe('Aula 2ºDAW');
    expect(enviosPost[0].alumnoId).toBe(1);
    expect(elemento.querySelector('#urgente-exito').hidden).toBe(false);
  });

  it('cancelar detiene la cuenta atrás y no envía nada', async () => {
    const { elemento } = await abrirModal(USUARIA);

    elemento.querySelector('#urgente-cancelar').click();
    await vi.advanceTimersByTimeAsync(10000);

    expect(enviosPost.length).toBe(0);
  });

  it('«Enviar ahora» envía una sola vez aunque corra el tiempo', async () => {
    const { elemento } = await abrirModal(USUARIA);

    elemento.querySelector('#urgente-enviar').click();
    await vi.advanceTimersByTimeAsync(10000);

    expect(enviosPost.length).toBe(1);
  });

  it('desmontar la vista limpia el temporizador pendiente', async () => {
    const resultado = await abrirModal(USUARIA);

    resultado.desmontar();
    await vi.advanceTimersByTimeAsync(10000);

    expect(enviosPost.length).toBe(0);
  });

  it('emite un pitido y una vibración por segundo de cuenta atrás', async () => {
    let pitidos = 0;

    class AudioContextFalso {
      constructor() {
        this.currentTime = 0;
        this.destination = {};
      }

      createOscillator() {
        return {
          frequency: { value: 0 },
          connect() {},
          start() {
            pitidos += 1;
          },
          stop() {},
        };
      }

      createGain() {
        return {
          gain: {
            value: 0,
            setValueAtTime() {},
            exponentialRampToValueAtTime() {},
          },
          connect() {},
        };
      }
    }

    vi.stubGlobal('AudioContext', AudioContextFalso);
    const vibrar = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', {
      value: vibrar,
      configurable: true,
    });

    const { elemento } = await abrirModal(USUARIA);

    expect(pitidos).toBe(1);
    expect(vibrar).toHaveBeenCalledTimes(1);
    expect(vibrar).toHaveBeenCalledWith(200);

    await vi.advanceTimersByTimeAsync(2000);

    expect(pitidos).toBe(3);
    expect(vibrar).toHaveBeenCalledTimes(3);

    elemento.querySelector('#urgente-cancelar').click();
    await vi.advanceTimersByTimeAsync(10000);

    expect(pitidos).toBe(3);
    expect(enviosPost.length).toBe(0);
    delete navigator.vibrate;
  });

  it('sin ubicación usual ni grupo muestra error y no abre la cuenta', async () => {
    const { elemento } = await abrirModal({
      id: 3,
      usuario: 'luis',
      rol: 'alumno',
    });

    await vi.advanceTimersByTimeAsync(10000);

    expect(elemento.querySelector('#urgente-error').hidden).toBe(false);
    expect(enviosPost.length).toBe(0);
  });
});

describe('check-in del PTIS', () => {
  const USUARIO_PTIS = { id: 2, usuario: 'javier', rol: 'PTIS' };

  let enCentro;
  let parches;
  let fallarCarga;

  beforeEach(() => {
    enCentro = true;
    parches = [];
    fallarCarga = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        if (opciones?.method === 'PATCH') {
          const cuerpo = JSON.parse(opciones.body);
          parches.push({ url, cuerpo });
          enCentro = cuerpo.disponibilidad;
          return { ok: true, json: async () => ({ id: 2, disponibilidad: enCentro }) };
        }
        if (fallarCarga) {
          return { ok: false, status: 500 };
        }
        return {
          ok: true,
          json: async () => ({ id: 2, disponibilidad: enCentro }),
        };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('con check-in activo el botón ofrece hacer check-out y al pulsar cambia', async () => {
    const { crearVistaInicioPtis } = await import('../js/views/inicio.js');
    const vista = await crearVistaInicioPtis(USUARIO_PTIS);
    document.body.append(vista);
    const boton = vista.querySelector('.dia');

    expect(boton.getAttribute('aria-label')).toBe(
      'Check-in activo. Pulsa para hacer check-out',
    );
    expect(boton.textContent).toContain('Check-out');

    boton.click();

    await vi.waitFor(() => {
      expect(boton.getAttribute('aria-label')).toBe(
        'Sin check-in. Pulsa para hacer check-in',
      );
    });
    expect(parches).toEqual([
      {
        url: 'http://localhost:3000/ptis/2',
        cuerpo: { disponibilidad: false },
      },
    ]);
  });

  it('sin check-in el inicio no se muestra: redirige a la pantalla de check-in', async () => {
    enCentro = false;
    const { crearVistaInicioPtis } = await import('../js/views/inicio.js');

    const resultado = await crearVistaInicioPtis(USUARIO_PTIS);

    expect(resultado.redireccion).toBe('#/checkin');
    expect(parches.length).toBe(0);
  });

  it('si la ficha no carga el botón queda deshabilitado con error visible', async () => {
    fallarCarga = true;
    const { crearVistaInicioPtis } = await import('../js/views/inicio.js');
    const vista = await crearVistaInicioPtis(USUARIO_PTIS);

    expect(vista.querySelector('.dia').disabled).toBe(true);
    expect(vista.querySelector('#checkin-error').hidden).toBe(false);
  });

  it('si el PATCH falla la etiqueta no cambia y se muestra el error', async () => {
    const { crearVistaInicioPtis } = await import('../js/views/inicio.js');
    const vista = await crearVistaInicioPtis(USUARIO_PTIS);
    document.body.append(vista);
    const boton = vista.querySelector('.dia');

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) =>
        opciones?.method === 'PATCH'
          ? { ok: false, status: 500 }
          : { ok: true, json: async () => ({ id: 2, disponibilidad: true }) },
      ),
    );

    boton.click();

    await vi.waitFor(() => {
      expect(vista.querySelector('#checkin-error').hidden).toBe(false);
    });
    expect(boton.getAttribute('aria-label')).toContain('Check-in activo');
    expect(boton.disabled).toBe(false);
  });
});

describe('pantalla de check-in', () => {
  const USUARIO_PTIS = { id: 2, usuario: 'javier', rol: 'PTIS' };

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    window.location.hash = '';
  });

  it('fuera del centro muestra su pantalla y al pulsar entra al inicio', async () => {
    const fetchMock = vi.fn(async (url, opciones) => {
      if (opciones?.method === 'PATCH') {
        return {
          ok: true,
          json: async () => ({ id: 2, disponibilidad: true }),
        };
      }
      return {
        ok: true,
        json: async () => ({ id: 2, disponibilidad: false }),
      };
    });
    vi.stubGlobal('fetch', fetchMock);
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    const resultado = await crearVistaCheckin(USUARIO_PTIS);
    document.body.append(resultado.elemento);
    const boton = resultado.elemento.querySelector('.checkin__boton');

    expect(resultado.elemento.textContent).toContain('No estás en el centro');
    expect(boton.textContent).toContain('Check-in');
    expect(resultado.elemento.querySelector('#checkin-aviso').hidden).toBe(
      true,
    );

    boton.click();

    await vi.waitFor(() => {
      expect(window.location.hash).toBe('#/inicio-ptis');
    });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/ptis/2', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disponibilidad: true }),
    });
  });

  it('con nombre en la sesión la pantalla muestra el nombre y no el usuario', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ id: 2, disponibilidad: false }),
      })),
    );
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    const resultado = await crearVistaCheckin({
      ...USUARIO_PTIS,
      usuario: 'javierp123',
      nombre: 'Javier Ruiz Molina',
    });

    expect(resultado.elemento.querySelector('.checkin__nombre').textContent).toBe(
      'Javier Ruiz Molina',
    );
    expect(resultado.elemento.querySelector('.checkin__avatar').textContent).toBe(
      'JR',
    );
  });

  it('en horario habitual y sin check-in muestra el aviso de recordatorio', async () => {
    vi.setSystemTime(new Date(2026, 10, 17, 9, 0));
    const creadas = [];
    vi.stubGlobal(
      'Notification',
      class {
        static permission = 'granted';

        constructor(titulo, opciones) {
          creadas.push({ titulo, opciones });
        }
      },
    )
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          id: 2,
          disponibilidad: false,
          recordatorioActivo: true,
          horarioHabitual: {
            dias: ['Martes'],
            desde: '08:00',
            hasta: '14:30',
          },
        }),
      })),
    );
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    const resultado = await crearVistaCheckin(USUARIO_PTIS);

    const aviso = resultado.elemento.querySelector('#checkin-aviso');
    expect(aviso.hidden).toBe(false);
    expect(aviso.textContent).toBe(
      'Aún no has hecho check-in en tu horario habitual.',
    );
    expect(creadas).toEqual([
      {
        titulo: 'Recordatorio de check-in',
        opciones: {
          body: 'Aún no has hecho check-in en tu horario habitual.',
          tag: 'recordatorio-checkin',
        },
      },
    ]);
    resultado.desmontar();
    vi.setSystemTime(new Date());
  });

  it('sin permiso de notificaciones solo se ve el aviso en pantalla', async () => {
    vi.setSystemTime(new Date(2026, 10, 17, 9, 0));
    const creadas = [];
    vi.stubGlobal(
      'Notification',
      class {
        static permission = 'denied';

        constructor(titulo, opciones) {
          creadas.push({ titulo, opciones });
        }
      },
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          id: 2,
          disponibilidad: false,
          recordatorioActivo: true,
          horarioHabitual: {
            dias: ['Martes'],
            desde: '08:00',
            hasta: '14:30',
          },
        }),
      })),
    );
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    const resultado = await crearVistaCheckin(USUARIO_PTIS);

    expect(resultado.elemento.querySelector('#checkin-aviso').hidden).toBe(
      false,
    );
    expect(creadas.length).toBe(0);
    resultado.desmontar();
    vi.setSystemTime(new Date());
  });

  it('carga la ficha por ptisId aunque el id de usuario no coincida', async () => {
    const urls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        urls.push(String(url));
        return {
          ok: true,
          json: async () => ({ id: 3, disponibilidad: false }),
        };
      }),
    );
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    await crearVistaCheckin({
      id: 2,
      ptisId: 3,
      usuario: 'javier',
      rol: 'PTIS',
    });

    expect(urls[0]).toBe('http://localhost:3000/ptis/3');
  });

  it('ya con check-in redirige al inicio sin mostrar la pantalla', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ id: 2, disponibilidad: true }),
      })),
    );
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    const resultado = await crearVistaCheckin(USUARIO_PTIS);

    expect(resultado.redireccion).toBe('#/inicio-ptis');
  });

  it('si la ficha no carga el botón queda deshabilitado con error visible', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500 })),
    );
    const { crearVistaCheckin } = await import('../js/views/checkin.js');

    const resultado = await crearVistaCheckin(USUARIO_PTIS);

    expect(resultado.elemento.querySelector('.checkin__boton').disabled).toBe(
      true,
    );
    expect(resultado.elemento.querySelector('#checkin-error').hidden).toBe(
      false,
    );
  });
});

describe('editor de horario del PTIS', () => {
  const PTIS_HORARIO = {
    id: 2,
    nombre: 'Javier Ruiz Molina',
    horario: {
      Lunes: { '8:00': 'Aula 1ºA', '9:00': 'Aula 1ºB' },
      Martes: { '8:00': 'Aula 2ºB', '10:00': 'Aula PT' },
      Viernes: { '9:00': 'Biblioteca' },
    },
  };

  beforeEach(() => {
    // Martes 17 de noviembre de 2026
    vi.setSystemTime(new Date(2026, 10, 17, 9, 0));
  });

  afterEach(() => {
    vi.setSystemTime(new Date());
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('en lectura muestra los tramos del día seleccionado y cambia al pulsar otro día', async () => {
    const { crearVistaHorario } = await import('../js/views/horario.js');
    const vista = crearVistaHorario(PTIS_HORARIO);
    document.body.append(vista);

    expect(vista.querySelector('.horario__titulo').textContent).toBe(
      'Mi horario',
    );
    expect(vista.textContent).toContain('Aula 2ºB');
    expect(vista.querySelectorAll('.tramo').length).toBe(2);

    vista.querySelector('[data-dia="Viernes"]').click();

    expect(vista.querySelectorAll('.tramo').length).toBe(1);
    expect(vista.textContent).toContain('Biblioteca');
  });

  it('al guardar envía el horario completo con los cambios del día', async () => {
    const parches = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        parches.push({ url, cuerpo: JSON.parse(opciones.body) });
        return { ok: true, json: async () => ({ id: 2 }) };
      }),
    );
    const { crearVistaHorario } = await import('../js/views/horario.js');
    const vista = crearVistaHorario(PTIS_HORARIO);
    document.body.append(vista);

    vista.querySelector('#editar-tramos').click();
    vista.querySelector('[data-hora="8:00"]').value = 'Aula PT';
    vista.querySelector('#guardar-horario').click();

    await vi.waitFor(() => {
      expect(parches.length).toBe(1);
    });
    expect(parches[0].url).toBe('http://localhost:3000/ptis/2');
    expect(parches[0].cuerpo.horario.Martes['8:00']).toBe('Aula PT');
    expect(parches[0].cuerpo.horario.Lunes['8:00']).toBe('Aula 1ºA');
    await vi.waitFor(() => {
      expect(vista.querySelector('#horario-exito').hidden).toBe(false);
    });
  });

  it('permite añadir y quitar tramos del día antes de guardar', async () => {
    const parches = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        parches.push(JSON.parse(opciones.body));
        return { ok: true, json: async () => ({ id: 2 }) };
      }),
    );
    const { crearVistaHorario } = await import('../js/views/horario.js');
    const vista = crearVistaHorario(PTIS_HORARIO);
    document.body.append(vista);

    vista.querySelector('#editar-tramos').click();
    vista.querySelector('#nueva-hora').value = '15:00';
    vista.querySelector('#anadir-tramo').click();
    vista.querySelector('[data-lugar-hora="15:00"]').value = 'Taller';
    vista.querySelector('[data-quitar-hora="10:00"]').click();
    vista.querySelector('#guardar-horario').click();

    await vi.waitFor(() => {
      expect(parches.length).toBe(1);
    });
    expect(parches[0].horario.Martes['15:00']).toBe('Taller');
    expect(parches[0].horario.Martes['10:00']).toBeUndefined();
  });

  it('si el PATCH falla conserva la edición y muestra el error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500 })),
    );
    const { crearVistaHorario } = await import('../js/views/horario.js');
    const vista = crearVistaHorario(PTIS_HORARIO);
    document.body.append(vista);

    vista.querySelector('#editar-tramos').click();
    vista.querySelector('[data-hora="8:00"]').value = 'Aula PT';
    vista.querySelector('#guardar-horario').click();

    await vi.waitFor(() => {
      expect(vista.querySelector('#horario-error').hidden).toBe(false);
    });
    expect(vista.querySelector('[data-hora="8:00"]').value).toBe('Aula PT');
  });
});

describe('vista de rutinas', () => {
  const USUARIO_PTIS = {
    id: 2,
    ptisId: 3,
    usuario: 'javier',
    rol: 'PTIS',
    grupo: '2ºDAW',
  };

  const RUTINA_1 = {
    id: 5,
    ptisId: 3,
    titulo: 'Subir a ATECA',
    descripcion: 'Acompañar a Juan Pérez Lara en el ascensor',
    alumno: 'Juan Pérez Lara',
    dias: ['Miércoles'],
    hora: '11:30',
    visible: true,
    activa: true,
    ultimaEmision: null,
  };

  const RUTINA_2 = {
    id: 6,
    ptisId: 3,
    titulo: 'Baño asistido',
    descripcion: 'Acompañar al baño adaptado',
    alumno: 'Juan Pérez Lara',
    dias: ['Lunes', 'Jueves'],
    hora: '12:30',
    visible: false,
    activa: true,
    ultimaEmision: null,
  };

  let rutinas;
  let peticiones;

  beforeEach(() => {
    rutinas = [
      { ...RUTINA_1 },
      { ...RUTINA_2 },
      { ...RUTINA_1, id: 9, ptisId: 1, titulo: 'Rutina ajena' },
    ];
    peticiones = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        const textoUrl = String(url);
        peticiones.push({ url: textoUrl, opciones });

        if (opciones?.method === 'POST') {
          const cuerpo = JSON.parse(opciones.body);
          rutinas.push({ ...cuerpo, id: 7 });
          return { ok: true, json: async () => ({ id: 7, ...cuerpo }) };
        }

        if (opciones?.method === 'PATCH') {
          const id = Number(textoUrl.split('/').pop());
          const cuerpo = JSON.parse(opciones.body);
          rutinas = rutinas.map((rutina) =>
            rutina.id === id ? { ...rutina, ...cuerpo } : rutina,
          );
          return { ok: true, json: async () => ({ id, ...cuerpo }) };
        }

        if (opciones?.method === 'DELETE') {
          const id = Number(textoUrl.split('/').pop());
          rutinas = rutinas.filter((rutina) => rutina.id !== id);
          return { ok: true, json: async () => ({}) };
        }

        return { ok: true, json: async () => JSON.parse(JSON.stringify(rutinas)) };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('lista solo las rutinas propias con su resumen y filtra ocultas', async () => {
    const { crearVistaRutinas } = await import('../js/views/rutinas.js');

    const vista = await crearVistaRutinas(USUARIO_PTIS);
    document.body.append(vista);

    expect(vista.querySelectorAll('.rutina-ficha').length).toBe(2);
    expect(vista.querySelector('#rutinas-resumen').textContent).toBe(
      '2 rutinas · 2 activas',
    );
    expect(vista.textContent).toContain('Visible');
    expect(vista.textContent).toContain('Oculta');
    expect(vista.textContent).not.toContain('Rutina ajena');

    vista.querySelector('[data-filtro="ocultas"]').click();

    expect(vista.querySelectorAll('.rutina-ficha').length).toBe(1);
    expect(vista.textContent).toContain('Baño asistido');
  });

  it('crear una rutina hace POST con ptisId y la lista la muestra', async () => {
    const { crearVistaRutinas } = await import('../js/views/rutinas.js');
    const vista = await crearVistaRutinas(USUARIO_PTIS);
    document.body.append(vista);

    vista.querySelector('#rutinas-crear').click();
    vista.querySelector('#rutina-titulo').value = 'Cambio tras EF';
    vista.querySelector('#rutina-alumno').value = 'Hugo Díaz';
    vista.querySelector('#dia-viernes').checked = true;
    vista.querySelector('#rutina-hora').value = '12:30';
    vista
      .querySelector('#formulario-rutina')
      .dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );

    await vi.waitFor(() => {
      expect(vista.textContent).toContain('Cambio tras EF');
    });
    const post = peticiones.find(
      (peticion) => peticion.opciones?.method === 'POST',
    );
    expect(post.url).toBe('http://localhost:3000/rutinas');
    expect(JSON.parse(post.opciones.body)).toMatchObject({
      ptisId: 3,
      titulo: 'Cambio tras EF',
      alumno: 'Hugo Díaz',
      dias: ['Viernes'],
      hora: '12:30',
    });
  });

  it('editar una rutina hace PATCH a su id con el título nuevo', async () => {
    const { crearVistaRutinas } = await import('../js/views/rutinas.js');
    const vista = await crearVistaRutinas(USUARIO_PTIS);
    document.body.append(vista);

    vista.querySelector('[data-editar="5"]').click();
    expect(vista.querySelector('#rutina-titulo').value).toBe('Subir a ATECA');

    vista.querySelector('#rutina-titulo').value = 'Subir a ATECA (turno tarde)';
    vista
      .querySelector('#formulario-rutina')
      .dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );

    await vi.waitFor(() => {
      expect(vista.textContent).toContain('Subir a ATECA (turno tarde)');
    });
    expect(
      peticiones.some(
        (peticion) =>
          peticion.opciones?.method === 'PATCH' &&
          peticion.url === 'http://localhost:3000/rutinas/5',
      ),
    ).toBe(true);
  });

  it('borrar una rutina pide confirmación y hace DELETE con su id', async () => {
    vi.stubGlobal('confirm', () => true);
    const { crearVistaRutinas } = await import('../js/views/rutinas.js');
    const vista = await crearVistaRutinas(USUARIO_PTIS);
    document.body.append(vista);

    vista.querySelector('[data-eliminar="5"]').click();

    await vi.waitFor(() => {
      expect(vista.querySelectorAll('.rutina-ficha').length).toBe(1);
    });
    expect(
      peticiones.some(
        (peticion) =>
          peticion.opciones?.method === 'DELETE' &&
          peticion.url === 'http://localhost:3000/rutinas/5',
      ),
    ).toBe(true);
  });
});

describe('panel de registro de PTIS', () => {
  const ADMIN_GLOBAL = { usuario: 'admines123', nombre: 'Administración', rol: 'admin' };
  const ADMIN_CENTRO = {
    usuario: 'admince123',
    nombre: 'Admin IES Rafael Alberti',
    rol: 'admin-centro',
    centro: 'IES Rafael Alberti',
  };

  let ptisRemotos;
  let usuariosRemotos;
  let peticiones;
  let fallarPost;
  let fallarPostUsuarios;

  beforeEach(() => {
    fallarPost = false;
    fallarPostUsuarios = false;
    usuariosRemotos = [
      {
        id: 5,
        usuario: 'docente123',
        nombre: 'Profesor Existente',
        rol: 'admin-centro',
        centro: 'IES Universidad Laboral',
      },
    ];
    ptisRemotos = [
      {
        id: 1,
        nombre: 'Alex Gómez Berna',
        centro: 'IES Rafael Alberti',
        disponibilidad: true,
        foto: 'http://imagen.png',
        horario: {},
      },
      {
        id: 2,
        nombre: 'María López Serrano',
        centro: 'IES Rafael Alberti',
        disponibilidad: false,
        foto: 'http://imagen.png',
        horario: {},
      },
      {
        id: 3,
        nombre: 'Sara Torres Navarro',
        centro: 'IES Universidad Laboral',
        disponibilidad: true,
        foto: 'http://imagen.png',
        horario: {},
      },
    ];
    peticiones = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opciones) => {
        const cuerpo = opciones?.body ? JSON.parse(opciones.body) : null;
        peticiones.push({ url: String(url), metodo: opciones?.method ?? 'GET', cuerpo });

        if (String(url).includes('/usuarios')) {
          if (opciones?.method === 'POST') {
            if (fallarPostUsuarios) {
              return { ok: false, status: 500 };
            }
            const nuevoUsuario = { id: 50 + usuariosRemotos.length, ...cuerpo };
            usuariosRemotos.push(nuevoUsuario);
            return { ok: true, json: async () => nuevoUsuario };
          }
          if (opciones?.method === 'DELETE') {
            const idUsuario = Number(String(url).split('/').pop());
            usuariosRemotos = usuariosRemotos.filter((item) => item.id !== idUsuario);
            return { ok: true, json: async () => ({}) };
          }
          return { ok: true, json: async () => usuariosRemotos };
        }

        if (opciones?.method === 'POST') {
          if (fallarPost) {
            return { ok: false, status: 500 };
          }
          const nuevo = { id: 99, foto: 'http://imagen.png', horario: {}, ...cuerpo };
          ptisRemotos.push(nuevo);
          return { ok: true, json: async () => nuevo };
        }
        if (opciones?.method === 'PATCH') {
          const id = Number(String(url).split('/').pop());
          Object.assign(ptisRemotos.find((item) => item.id === id), cuerpo);
          return { ok: true, json: async () => ({}) };
        }
        if (opciones?.method === 'DELETE') {
          const id = Number(String(url).split('/').pop());
          ptisRemotos = ptisRemotos.filter((item) => item.id !== id);
          return { ok: true, json: async () => ({}) };
        }
        return { ok: true, json: async () => ptisRemotos };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  const montar = async (usuario) => {
    const { crearVistaAdmin } = await import('../js/views/admin.js');
    const vista = await crearVistaAdmin(usuario);
    document.body.append(vista);
    return vista;
  };

  const enviarFormulario = (vista) => {
    vista
      .querySelector('#formulario-admin-ptis')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  };

  it('el admin global ve los PTIS de todos los centros y puede elegir centro', async () => {
    const vista = await montar(ADMIN_GLOBAL);

    expect(vista.querySelector('#admin-lista-ptis').textContent).toContain('Alex Gómez Berna');
    expect(vista.querySelector('#admin-lista-ptis').textContent).toContain('Sara Torres Navarro');
    expect(vista.querySelector('#admin-centro').disabled).toBe(false);
  });

  it('el admin de centro solo ve los de su centro y el centro va fijo', async () => {
    const vista = await montar(ADMIN_CENTRO);

    expect(vista.querySelector('#admin-lista-ptis').textContent).toContain('Alex Gómez Berna');
    expect(vista.querySelector('#admin-lista-ptis').textContent).not.toContain('Sara Torres Navarro');
    expect(vista.querySelector('#admin-centro').value).toBe('IES Rafael Alberti');
    expect(vista.querySelector('#admin-centro').disabled).toBe(true);
  });

  it('crear un PTIS como admin de centro lo guarda con su centro', async () => {
    const vista = await montar(ADMIN_CENTRO);
    vista.querySelector('#admin-nombre').value = 'Nuevo Profesional';
    vista.querySelector('#admin-disponibilidad').checked = true;
    vista.querySelector('#admin-cuenta-usuario').value = 'becario123';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-lista-ptis').textContent).toContain('Nuevo Profesional');
    });
    const alta = peticiones.find((peticion) => peticion.metodo === 'POST');
    expect(alta.cuerpo).toEqual({
      nombre: 'Nuevo Profesional',
      centro: 'IES Rafael Alberti',
      disponibilidad: true,
      foto: 'http://imagen.png',
      horario: {},
    });
  });

  it('si la API falla al crear muestra el error y no añade el PTIS', async () => {
    fallarPost = true;
    const vista = await montar(ADMIN_GLOBAL);
    vista.querySelector('#admin-nombre').value = 'Nuevo Profesional';
    vista.querySelector('#admin-centro').value = 'IES Rafael Alberti';
    vista.querySelector('#admin-cuenta-usuario').value = 'becario123';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-error').hidden).toBe(false);
    });
    expect(vista.querySelector('#admin-error').textContent).toContain('No se pudo guardar');
    expect(vista.querySelector('#admin-lista-ptis').textContent).not.toContain('Nuevo Profesional');
  });

  it('editar rellena el formulario y guarda con PATCH', async () => {
    const vista = await montar(ADMIN_CENTRO);
    vista.querySelector('[data-accion="editar"][data-id="1"]').click();
    vista.querySelector('#admin-nombre').value = 'Alex Gómez Bernal';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(
        peticiones.some(
          (peticion) =>
            peticion.metodo === 'PATCH' &&
            peticion.url === 'http://localhost:3000/ptis/1' &&
            peticion.cuerpo.nombre === 'Alex Gómez Bernal',
        ),
      ).toBe(true);
    });
  });

  it('cancelar el borrado no llama a la API', async () => {
    vi.stubGlobal('confirm', () => false);
    const vista = await montar(ADMIN_GLOBAL);

    vista.querySelector('[data-accion="borrar"][data-id="3"]').click();
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });

    expect(peticiones.some((peticion) => peticion.metodo === 'DELETE')).toBe(false);
    expect(vista.querySelector('#admin-lista-ptis').textContent).toContain('Sara Torres Navarro');
  });

  it('confirmar el borrado hace DELETE con el id', async () => {
    vi.stubGlobal('confirm', () => true);
    const vista = await montar(ADMIN_GLOBAL);

    vista.querySelector('[data-accion="borrar"][data-id="3"]').click();

    await vi.waitFor(() => {
      expect(
        peticiones.some(
          (peticion) =>
            peticion.metodo === 'DELETE' &&
            peticion.url === 'http://localhost:3000/ptis/3',
        ),
      ).toBe(true);
    });
    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-lista-ptis').textContent).not.toContain('Sara Torres Navarro');
    });
  });

  it('el global designa un admin de centro y aparece en la lista', async () => {
    const vista = await montar(ADMIN_GLOBAL);

    expect(vista.querySelector('#admin-admins-lista').textContent).toContain('Profesor Existente');

    vista.querySelector('#admin-centro-nombre').value = 'Profesora Nueva';
    vista.querySelector('#admin-centro-usuario').value = 'maestro123';
    vista.querySelector('#admin-centro-centro').value = 'IES Universidad Laboral';
    vista
      .querySelector('#formulario-admin-centro')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-admins-lista').textContent).toContain('Profesora Nueva');
    });
    const alta = peticiones.find(
      (peticion) => peticion.metodo === 'POST' && peticion.url.includes('/usuarios'),
    );
    expect(alta.cuerpo).toEqual({
      usuario: 'maestro123',
      nombre: 'Profesora Nueva',
      rol: 'admin-centro',
      centro: 'IES Universidad Laboral',
    });
  });

  it('el admin de centro no ve la sección de designar admins', async () => {
    const vista = await montar(ADMIN_CENTRO);

    expect(vista.querySelector('#formulario-admin-centro')).toBeNull();
  });

  it('designar con un usuario ya existente no crea nada y avisa', async () => {
    const vista = await montar(ADMIN_GLOBAL);
    vista.querySelector('#admin-centro-nombre').value = 'Profesora Nueva';
    vista.querySelector('#admin-centro-usuario').value = 'docente123';
    vista.querySelector('#admin-centro-centro').value = 'IES Universidad Laboral';
    vista
      .querySelector('#formulario-admin-centro')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-error').hidden).toBe(false);
    });
    expect(vista.querySelector('#admin-error').textContent).toContain('ya existe');
    expect(peticiones.some((p) => p.metodo === 'POST' && p.url.includes('/usuarios'))).toBe(false);
  });

  it('designar con formato de usuario inválido no consulta la API de usuarios', async () => {
    const vista = await montar(ADMIN_GLOBAL);
    vista.querySelector('#admin-centro-nombre').value = 'Profesora Nueva';
    vista.querySelector('#admin-centro-usuario').value = 'docente';
    vista.querySelector('#admin-centro-centro').value = 'IES Universidad Laboral';
    vista
      .querySelector('#formulario-admin-centro')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-error').textContent).toBe(
        'El usuario debe tener 7 letras minúsculas seguidas de 3 o 4 números.',
      );
    });
    expect(peticiones.some((p) => p.metodo === 'POST')).toBe(false);
  });

  it('al crear un PTIS con cuenta se crea el usuario PTIS enlazado a la ficha', async () => {
    const vista = await montar(ADMIN_CENTRO);
    vista.querySelector('#admin-nombre').value = 'Profesional Nuevo';
    vista.querySelector('#admin-cuenta-usuario').value = 'becario123';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(
        peticiones.some(
          (peticion) =>
            peticion.metodo === 'POST' &&
            peticion.url.includes('/usuarios') &&
            peticion.cuerpo.usuario === 'becario123',
        ),
      ).toBe(true);
    });
    const cuenta = peticiones.find(
      (peticion) => peticion.metodo === 'POST' && peticion.url.includes('/usuarios'),
    );
    expect(cuenta.cuerpo).toEqual({
      usuario: 'becario123',
      nombre: 'Profesional Nuevo',
      rol: 'PTIS',
      ptisId: 99,
    });
  });

  it('crear un PTIS sin usuario de cuenta no crea ni la ficha', async () => {
    const vista = await montar(ADMIN_CENTRO);
    vista.querySelector('#admin-nombre').value = 'Profesional Nuevo';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-error').hidden).toBe(false);
    });
    expect(vista.querySelector('#admin-error').textContent).toBe(
      'El usuario debe tener 7 letras minúsculas seguidas de 3 o 4 números.',
    );
    expect(peticiones.some((p) => p.metodo === 'POST')).toBe(false);
  });

  it('cuenta duplicada al crear el PTIS: no crea ni la ficha', async () => {
    usuariosRemotos.push({
      id: 6,
      usuario: 'becario123',
      nombre: 'Ocupado',
      rol: 'PTIS',
      ptisId: 1,
    });
    const vista = await montar(ADMIN_CENTRO);
    vista.querySelector('#admin-nombre').value = 'Profesional Nuevo';
    vista.querySelector('#admin-cuenta-usuario').value = 'becario123';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-error').hidden).toBe(false);
    });
    expect(vista.querySelector('#admin-error').textContent).toContain('ya existe');
    expect(peticiones.some((p) => p.metodo === 'POST')).toBe(false);
  });

  it('si la cuenta falla tras crear la ficha avisa del fallo parcial', async () => {
    fallarPostUsuarios = true;
    const vista = await montar(ADMIN_CENTRO);
    vista.querySelector('#admin-nombre').value = 'Profesional Nuevo';
    vista.querySelector('#admin-cuenta-usuario').value = 'becario123';
    enviarFormulario(vista);

    await vi.waitFor(() => {
      expect(vista.querySelector('#admin-error').hidden).toBe(false);
    });
    expect(vista.querySelector('#admin-error').textContent).toContain('se creó');
  });
});
