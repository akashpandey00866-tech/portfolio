// Lightweight optional procedural Web Audio cue (muted by default, zero assets).
let ctx: AudioContext | null = null;

export function getAudioPreference(): boolean {
  try {
    return localStorage.getItem("nexora-audio") === "on";
  } catch {
    return false;
  }
}

export function setAudioPreference(enabled: boolean) {
  try {
    localStorage.setItem("nexora-audio", enabled ? "on" : "off");
  } catch {}
}

export function playTone(kind: "select" | "intro" | "toggle" = "select") {
  if (typeof window === "undefined" || !getAudioPreference()) return;
  try {
    if (localStorage.getItem("nx-volume") === "0") return;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const rate = Number(localStorage.getItem("nx-rate")) || 1;
    const volume = Number(localStorage.getItem("nx-volume") ?? 0.35);
    const freq = kind === "intro" ? 110 : kind === "toggle" ? 330 : 260;
    osc.type = kind === "intro" ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(
      kind === "intro" ? 220 : freq * 1.25,
      now + (kind === "intro" ? 0.65 : 0.12) / rate,
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume * (kind === "intro" ? 0.12 : 0.07)),
      now + 0.03,
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (kind === "intro" ? 0.9 : 0.18) / rate,
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (kind === "intro" ? 0.95 : 0.2) / rate);
  } catch {
    // Audio failures must never interrupt browsing.
  }
}
