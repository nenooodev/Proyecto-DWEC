const valorDe = (campo) => {
  if (campo.type === 'password' || campo.type === 'date') {
    return campo.value;
  }

  return campo.value.trim();
};

export const validarUsuario = (campo) => {
  const valor = valorDe(campo);

  if (campo.pattern && valor && !new RegExp(`^(?:${campo.pattern})$`).test(valor)) {
    return 'El usuario debe tener 7 letras minúsculas seguidas de 3 o 4 números.';
  }

  if (campo.minLength <= 0) {
    return null;
  }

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
