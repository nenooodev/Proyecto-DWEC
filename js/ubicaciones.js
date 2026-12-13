export const UBICACIONES_GENERICAS = [
  'Biblioteca',
  'Sala de usos múltiples',
  'Gimnasio',
  'Salón de actos',
];

export const miAulaDe = (usuario) =>
  usuario?.grupo ? `Aula ${usuario.grupo}` : null;

export const resolverUbicacion = (valor, usuario) => {
  if (valor === 'Mi aula') {
    return miAulaDe(usuario) ?? '';
  }

  if (valor) {
    return valor;
  }

  return usuario?.ubicacionUsual ?? '';
};
