export const resolverRuta = (hash = '') => {
  const ruta = hash.replace(/^#/, '');

  if (ruta === '' || ruta === '/') {
    return { nombre: 'inicio', params: {} };
  }

  const segmentos = ruta.split('/').filter(Boolean);

  if (segmentos.length === 1 && segmentos[0] === 'login') {
    return { nombre: 'login', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'ptis') {
    return { nombre: 'lista-ptis', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'inicio-ptis') {
    return { nombre: 'inicio-ptis', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'solicitudes') {
    return { nombre: 'solicitudes', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'contacto') {
    return { nombre: 'contacto', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'mensajes') {
    return { nombre: 'mensajes', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'perfil') {
    return { nombre: 'perfil', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'solicitar') {
    return { nombre: 'solicitar', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'urgente') {
    return { nombre: 'urgente', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'checkin') {
    return { nombre: 'checkin', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'horario') {
    return { nombre: 'horario', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'rutinas') {
    return { nombre: 'rutinas', params: {} };
  }

  if (segmentos.length === 1 && segmentos[0] === 'admin') {
    return { nombre: 'admin', params: {} };
  }

  if (segmentos.length === 2 && segmentos[0] === 'solicitudes') {
    return {
      nombre: 'detalle-solicitud',
      params: { id: decodeURIComponent(segmentos[1]) },
    };
  }

  if (segmentos.length === 2 && segmentos[0] === 'ptis') {
    return {
      nombre: 'detalle-ptis',
      params: { id: decodeURIComponent(segmentos[1]) },
    };
  }

  return null;
};

export const crearRouter = ({ contenedor, renderizar }) => {
  let desmontarActual = null;

  const montar = async () => {
    const resultado = await renderizar(resolverRuta(window.location.hash));

    if (resultado?.redireccion) {
      window.location.hash = resultado.redireccion;
      return;
    }

    desmontarActual?.();
    contenedor.replaceChildren();
    contenedor.append(resultado?.elemento ?? resultado);
    desmontarActual = resultado?.desmontar ?? null;
  };

  const alCambiar = () => {
    montar();
  };

  window.addEventListener('hashchange', alCambiar);
  montar();

  return {
    montar,
    detener: () => {
      window.removeEventListener('hashchange', alCambiar);
      desmontarActual?.();
      desmontarActual = null;
    },
  };
};
