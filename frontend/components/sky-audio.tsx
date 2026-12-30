"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { getAudioPreference, setAudioPreference, playTone } from "@/lib/sound";
export function SkyAudio({ src }: { src: string }) {
  const player = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.35);
  const [error, report] = useState("");
  useEffect(() => {
    const audio = player.current;
    if (!audio) return;
    try {
      const rate = Number(localStorage.getItem("nx-rate") || 1);
      const level = Number(localStorage.getItem("nx-volume") || 0.35);
      if ([0.75, 1, 1.25].includes(rate)) {
        audio.playbackRate = rate;
      }
      if (level >= 0 && level <= 1) {
        audio.volume = level;
      }
    } catch {
      audio.volume = 0.35;
    }
    if (getAudioPreference()) {
      if (src)
        void audio.play().catch(() => {
          if (audio.isConnected) report("Tap Sound to resume.");
        });
      else {
        const frame = requestAnimationFrame(() => setOn(true));
        return () => cancelAnimationFrame(frame);
      }
    }
    return () => audio.pause();
  }, [src]);
  function toggle() {
    const a = player.current;
    if (!a) return;
    report("");
    if (on) {
      a.pause();
      setOn(false);
      setAudioPreference(false);
      return;
    }
    setAudioPreference(true);
    if (src)
      void a.play().catch(() => {
        setAudioPreference(false);
        report("Audio unavailable. Try again.");
      });
    else {
      setOn(true);
      playTone("intro");
    }
  }
  return (
    <>
      <audio
        ref={player}
        onVolumeChange={(e) => setVolume(e.currentTarget.volume)}
        onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
        src={src || undefined}
        loop
        preload="none"
        onPlaying={() => setOn(true)}
        onPause={() => setOn(false)}
      />
      <button
        className="inline-flex items-center gap-2"
        aria-pressed={on}
        onClick={toggle}
      >
        {on ? <Volume2 size={16} /> : <VolumeX size={16} />}Sound{" "}
        {on ? "on" : "off"}
      </button>
      {on && (
        <div className="sky-mixer">
          <select
            aria-label="Sound speed"
            value={speed}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSpeed(v);
              if (player.current) player.current.playbackRate = v;
              try {
                localStorage.setItem("nx-rate", String(v));
              } catch {}
              if (!src) playTone("intro");
            }}
          >
            <option value="0.75">Slow</option>
            <option value="1">Normal</option>
            <option value="1.25">Fast</option>
          </select>
          <input
            type="range"
            aria-label="Volume"
            min="0"
            max="1"
            step=".05"
            value={volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              if (player.current) player.current.volume = v;
              try {
                localStorage.setItem("nx-volume", String(v));
              } catch {}
            }}
          />
        </div>
      )}
      {error && <small role="status">{error}</small>}
    </>
  );
}
