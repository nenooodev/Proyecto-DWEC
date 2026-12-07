const URL_API = 'http://localhost:3000';
const leer = async (coleccion, id = null) => {
  const res = await fetch(
    `${id === null ? `${URL_API}/${coleccion}` : `${URL_API}/${coleccion}/${id}`}`,
  );
  if (!res.ok)
    throw new Error(
      `No se pudo leer la coleccion ${coleccion} correctamente (${res.status})`,
    );
  return res.json();
};

export const obtenerTodos = async (coleccion, parametros = null) => {
  const ordenado = parametros !== null && parametros.has('orden');
  let datos = await leer(coleccion);
  if (ordenado) {
    datos = datos.sort((a, b) => {
      if (parametros.get('orden') === 'AZ') {
        return a.nombre.localeCompare(b.nombre);
      } else if (parametros.get('orden') === 'ZA') {
        return b.nombre.localeCompare(a.nombre);
      }
      return 0;
    });
  }
  const filtrado =
    parametros !== null && (parametros.has('available') || parametros.has('q'));
  if (!filtrado) return datos;

  return datos.filter((it) => {
    if (parametros.has('q') && parametros.has('available'))
      return (
        it.nombre
          .toLocaleLowerCase()
          .startsWith(parametros.get('q').toLocaleLowerCase()) &&
        it.disponibilidad === (parametros.get('available') === 'true')
      );
    if (parametros.has('q'))
      return it.nombre
        .toLocaleLowerCase()
        .startsWith(parametros.get('q').toLocaleLowerCase());
    if (parametros.has('available'))
      return it.disponibilidad === (parametros.get('available') === 'true');
    return false;
  });
};

export async function crear(coleccion, dato) {
  const res = await fetch(`${URL_API}/${coleccion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato),
  });
  if (!res.ok) {
    throw new Error(`Error ${res.status} al crear ${coleccion}`);
  }
  return res.json();
}

export const actualizar = async (coleccion, id, dato) => {
  const res = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato),
  });
  if (!res.ok)
    throw new Error(
      `No se pudo actualizar el dato con ID ${id} de la coleccion ${coleccion} correctamente (${res.status})`,
    );
  return JSON.stringify(dato);
};

export const borrar = async (coleccion, id) => {
  const res = await fetch(`${URL_API}/${coleccion}/`, {
    method: 'DELETE',
  });

  if (!res.ok)
    throw new Error(
      `No se pudo borrar el dato con ID ${id} de la coleccion ${coleccion} correctamente (${res.status})`,
    );

  return res.json();
};
