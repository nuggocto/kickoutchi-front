// A short waltz for the harbour. Each bar starts with a bass note and two
// offbeats. The last six slots are the melody, in eighth notes.
const eighth = 0.18;
const score = [
  [48, 64, 67, 76, 0, 79, 81, 79, 0],
  [47, 62, 67, 74, 0, 0, 0, 71, 74],
  [45, 60, 64, 72, 0, 76, 79, 76, 0],
  [43, 62, 65, 74, 0, 0, 0, 0, 0],
  [41, 60, 65, 69, 0, 72, 74, 76, 0],
  [40, 60, 67, 79, 0, 0, 0, 76, 72],
  [38, 60, 65, 74, 0, 77, 0, 76, 74],
  [43, 59, 65, 71, 0, 0, 0, 0, 0],
  [48, 64, 67, 76, 0, 79, 81, 84, 0],
  [47, 62, 67, 83, 0, 79, 0, 74, 0],
  [45, 60, 64, 76, 0, 79, 76, 72, 0],
  [43, 58, 64, 70, 0, 0, 0, 0, 0],
  [41, 60, 65, 69, 0, 72, 76, 77, 0],
  [40, 60, 67, 76, 0, 0, 0, 72, 0],
  [43, 59, 65, 74, 0, 71, 0, 67, 0],
  [48, 60, 64, 72, 0, 0, 0, 0, 0],
];

function playBar(audio: AudioContext, bar: number, start: number) {
  const [bass, third, fifth, ...melody] = score[bar % score.length];
  function note(key: number, beat: number, volume: number) {
    const time = start + beat * eighth;
    const tone = audio.createOscillator();
    tone.type = "triangle";
    tone.frequency.value = 440 * 2 ** ((key - 69) / 12);
    const envelope = audio.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(volume, time + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.68);
    tone.connect(envelope).connect(audio.destination);
    tone.start(time);
    tone.stop(time + 0.7);
  }
  note(bass, 0, 0.18);
  for (const beat of [2, 4]) {
    note(third, beat, 0.05);
    note(fifth, beat, 0.05);
  }
  melody.forEach((key, beat) => {
    if (key) note(key, beat, 0.1);
  });
}

function wireMusic(button: HTMLButtonElement) {
  if (!window.AudioContext) {
    button.hidden = true;
    return;
  }
  let audio: AudioContext | undefined;
  let timer: number;
  function stop() {
    window.clearTimeout(timer);
    void audio?.close();
    audio = undefined;
    button.setAttribute("aria-pressed", "false");
  }
  button.onclick = () => {
    if (audio) return stop();
    audio = new AudioContext();
    button.setAttribute("aria-pressed", "true");
    let bar = 0;
    let start = audio.currentTime;
    function schedule() {
      if (!audio) return;
      start = Math.max(start, audio.currentTime);
      playBar(audio, bar++, start);
      start += 6 * eighth;
      timer = window.setTimeout(schedule, (start - audio.currentTime) * 1000 - 120);
    }
    schedule();
  };
  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
}

export function wireHarbour(scene: HTMLElement) {
  scene.querySelector<HTMLElement>(".controls")!.hidden = false;
  const pause = scene.querySelector<HTMLButtonElement>(".motion")!;
  pause.onclick = () => {
    const paused = scene.classList.toggle("paused");
    pause.setAttribute("aria-pressed", String(paused));
    pause.title = paused ? "Resume animation" : "Pause animation";
  };
  wireMusic(scene.querySelector<HTMLButtonElement>(".music")!);

  const skipper = scene.querySelector<HTMLButtonElement>(".skipper")!;
  const speech = scene.querySelector<HTMLElement>(".speech")!;
  const greetings = scene.classList.contains("lost")
    ? ["Wrong port!", "Did we miss a turn?", "Home is that way ↑"]
    : ["Ahoy!", "Bound for :3000", "Who let node aboard?", "All clear, captain!"];
  let index = 0;
  let timeout: number;
  skipper.disabled = false;
  skipper.onclick = () => {
    speech.textContent = greetings[index++ % greetings.length];
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => (speech.textContent = ""), 2500);
  };
}
