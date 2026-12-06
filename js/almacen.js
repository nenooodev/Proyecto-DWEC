const URL_API = 'http://localhost:3000';
const leer = async (coleccion, id = null) => {
  const res = await fetch(
    ` ${id === null ? `${URL_API}/${coleccion}` : `${URL_API}/${coleccion}/${id}`}`,
  );
  if (!res.ok)
    throw new Error(
      `No se pudo leer la coleccion ${coleccion} correctamente (${res.status})`,
    );
  return res.json();
};

export const obtenerTodos = (coleccion) => leer(coleccion);

export const obtenerPorId = (coleccion, id) =>
  leer(coleccion).find((item) => String(item.id) === String(id)) ?? null;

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
