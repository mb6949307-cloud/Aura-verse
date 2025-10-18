import { useEffect, useRef } from 'react';

export const useSound = (src: string, isMuted: boolean) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(src);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3;
    } else {
      audioRef.current.pause();
      audioRef.current.src = src;
    }

    const audio = audioRef.current;
    if (!isMuted) {
      audio.play().catch(error => console.error("Audio play failed:", error));
    }
    
    return () => {
      audio?.pause();
    };
  }, [src]);

  useEffect(() => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(error => console.error("Audio play failed:", error));
      }
    }
  }, [isMuted]);
};