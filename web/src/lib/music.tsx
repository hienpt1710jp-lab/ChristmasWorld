import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { MusicDto } from "../../../shared/api-types";
import { api } from "./api";
import { useToast } from "./toast";

// GL-04 Nhạc nền: một <audio> trong app shell (SPA → nhạc liên tục khi chuyển màn).
// Mặc định BẬT; phát ở thao tác đầu tiên (trình duyệt chặn tự phát); nhớ lựa chọn trong localStorage.

const STORAGE_KEY = "cw-music";
const FIRST_TOAST_KEY = "cw-music-toast";
const VOLUME = 0.4;

interface MusicState {
  available: boolean;
  enabled: boolean;
  playing: boolean;
  toggle: () => void;
  /** Tạm dừng (VD khi mở "Nghe bài hát") */
  pause: () => void;
}

const MusicCtx = createContext<MusicState>({ available: false, enabled: false, playing: false, toggle: () => {}, pause: () => {} });

export function useMusic() {
  return useContext(MusicCtx);
}

function fade(audio: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  const from = audio.volume;
  const start = performance.now();
  const step = (t: number) => {
    // t là mốc đầu khung hình, có thể sớm hơn start vài ms → không chặn dưới thì âm lượng âm, ném lỗi và fade chết ở 0
    const k = Math.max(0, Math.min(1, (t - start) / ms));
    audio.volume = from + (to - from) * k;
    if (k < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tracks, setTracks] = useState<MusicDto["tracks"]>([]);
  const [index, setIndex] = useState(0);
  const [enabled, setEnabled] = useState(() => localStorage.getItem(STORAGE_KEY) !== "off");
  const [playing, setPlaying] = useState(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  useEffect(() => {
    api<MusicDto>("/api/music")
      .then((d) => setTracks(d.tracks))
      .catch(() => setTracks([]));
  }, []);

  const play = useCallback((): Promise<boolean> => {
    const a = audioRef.current;
    if (!a || !tracks.length) return Promise.resolve(false);
    if (!a.src) a.src = tracks[index % tracks.length].url;
    a.volume = 0;
    return a.play()
      .then(() => {
        setPlaying(true);
        fade(a, VOLUME, 1500);
        if (!localStorage.getItem(FIRST_TOAST_KEY)) {
          localStorage.setItem(FIRST_TOAST_KEY, "1");
          toast("Đang phát nhạc Giáng sinh", {
            icon: "music",
            action: {
              label: "Tắt nhạc",
              onClick: () => {
                localStorage.setItem(STORAGE_KEY, "off");
                setEnabled(false);
                fade(a, 0, 500, () => a.pause());
                setPlaying(false);
              },
            },
          });
        }
        return true;
      })
      .catch(() => {
        setPlaying(false);
        return false;
      });
  }, [tracks, index, toast]);

  const pause = useCallback(() => {
    const a = audioRef.current;
    if (!a || a.paused) return;
    fade(a, 0, 500, () => a.pause());
    setPlaying(false);
  }, []);

  // Tự phát ngay; nếu trình duyệt chặn thì thử lại ở mỗi thao tác cho tới khi phát được
  useEffect(() => {
    if (!tracks.length) return;
    const events = ["pointerdown", "pointerup", "click", "keydown", "touchend"] as const;
    const remove = () => events.forEach((e) => window.removeEventListener(e, onGesture, true));
    let busy = false;
    function onGesture() {
      if (busy || !enabledRef.current || !audioRef.current?.paused) return;
      busy = true;
      void play().then((ok) => {
        busy = false;
        if (ok) remove();
      });
    }
    events.forEach((e) => window.addEventListener(e, onGesture, true));
    onGesture();
    return remove;
  }, [tracks, play]);

  const toggle = useCallback(() => {
    if (enabledRef.current && audioRef.current && audioRef.current.paused) {
      // Bật rồi nhưng chưa phát được (bị chặn tự phát) → bấm nút là phát luôn, không tắt
      void play();
    } else if (enabledRef.current) {
      localStorage.setItem(STORAGE_KEY, "off");
      setEnabled(false);
      pause();
    } else {
      localStorage.setItem(STORAGE_KEY, "on");
      setEnabled(true);
      play();
    }
  }, [pause, play]);

  const onEnded = () => {
    if (!tracks.length) return;
    const next = (index + 1) % tracks.length;
    setIndex(next);
    const a = audioRef.current!;
    a.src = tracks[next].url;
    a.play().catch(() => setPlaying(false));
  };

  return (
    <MusicCtx.Provider value={{ available: tracks.length > 0, enabled, playing, toggle, pause }}>
      {children}
      <audio ref={audioRef} onEnded={onEnded} preload="none" />
    </MusicCtx.Provider>
  );
}
