let contextoAudio = null;

export const emitirPitido = (frecuencia = 880) => {
  try {
    contextoAudio ??= new AudioContext();
    const oscilador = contextoAudio.createOscillator();
    const ganancia = contextoAudio.createGain();
    oscilador.frequency.value = frecuencia;
    oscilador.connect(ganancia);
    ganancia.connect(contextoAudio.destination);
    oscilador.start();
    oscilador.stop(contextoAudio.currentTime + 0.15);
  } catch {
    // Sin audio disponible, el aviso visual sigue funcionando.
  }
};

export const vibrar = (milisegundos = 200) => {
  navigator.vibrate?.(milisegundos);
};
