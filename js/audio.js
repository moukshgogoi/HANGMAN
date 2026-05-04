let audioContext;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  return audioContext;
}

export function primeAudio() {
  const context = getAudioContext();

  if (context && context.state === "suspended") {
    context.resume().catch(() => {});
  }
}

function scheduleTone({
  context,
  startTime,
  duration,
  frequency,
  endFrequency = frequency,
  gain = 0.05,
  type = "sine"
}) {
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(endFrequency, 0.001),
    startTime + duration
  );

  gainNode.gain.setValueAtTime(0.0001, startTime);
  gainNode.gain.exponentialRampToValueAtTime(gain, startTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(context.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

export function playStrokeBeeps(count) {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  const now = context.currentTime + 0.01;

  for (let index = 0; index < count; index += 1) {
    scheduleTone({
      context,
      startTime: now + index * 0.09,
      duration: 0.08,
      frequency: 760 + index * 42,
      endFrequency: 660 + index * 36,
      gain: 0.03,
      type: "square"
    });
  }
}

export function playWrongFall() {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  scheduleTone({
    context,
    startTime: context.currentTime + 0.01,
    duration: 0.55,
    frequency: 260,
    endFrequency: 92,
    gain: 0.055,
    type: "sawtooth"
  });
}

export function playCorrectCheer(isWin = false) {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  const start = context.currentTime + 0.01;
  const notes = isWin ? [420, 560, 740, 880] : [480, 620, 760];

  notes.forEach((frequency, index) => {
    scheduleTone({
      context,
      startTime: start + index * 0.11,
      duration: 0.14,
      frequency,
      endFrequency: frequency * 1.04,
      gain: isWin ? 0.05 : 0.04,
      type: "triangle"
    });
  });
}
