const valorDe = (campo) => {
  if (campo.type === 'password' || campo.type === 'date') {
    return campo.value;
  }

  return campo.value.trim();
};

export const validarUsuario = (campo) => {
  if (campo.minLength <= 0) {
    return null;
  }

  const valor = valorDe(campo);

  return valor.length >= campo.minLength
    ? null
    : `El usuario debe tener al menos ${campo.minLength} caracteres`;
};

export const validarTelefono = (campo) =>
  /^(?:\+34\s?)?[6789]\d{8}$/.test(campo.value.trim())
    ? null
    : 'Introduce un teléfono válido de 9 dígitos';

export const validarEmail = (campo) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim())
    ? null
    : 'Introduce un email válido';
