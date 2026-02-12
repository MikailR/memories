"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface AudioPlaybackState {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  playbackRate: number;
}

export interface AudioPlaybackControls {
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setPlaybackRate: (rate: number) => void;
  applyTimeDelta: (delta: number) => void;
}

const NOOP_STATE: AudioPlaybackState = {
  currentTime: 0,
  duration: 0,
  isPlaying: false,
  playbackRate: 1,
};

const NOOP_CONTROLS: AudioPlaybackControls = {
  play: () => {},
  pause: () => {},
  seek: () => {},
  setPlaybackRate: () => {},
  applyTimeDelta: () => {},
};

export function useAudioPlayback(
  voiceNoteUrl: string | null
): [AudioPlaybackState, AudioPlaybackControls] {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);

  const [state, setState] = useState<AudioPlaybackState>({
    currentTime: 0,
    duration: 0,
    isPlaying: false,
    playbackRate: 1,
  });

  // Create/destroy audio element when URL changes
  useEffect(() => {
    if (!voiceNoteUrl) {
      audioRef.current = null;
      setState(NOOP_STATE);
      return;
    }

    const audio = new Audio(voiceNoteUrl);
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      setState((s) => ({ ...s, duration: audio.duration }));
    };

    const handleEnded = () => {
      setState((s) => ({ ...s, isPlaying: false, currentTime: audio.duration }));
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
      cancelAnimationFrame(rafRef.current);
    };
  }, [voiceNoteUrl]);

  // rAF loop for tracking currentTime during playback
  const startTimeTracking = useCallback(() => {
    const tick = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        setState((s) => ({ ...s, currentTime: audio.currentTime }));
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // If at end, restart from beginning
    if (audio.currentTime >= audio.duration) {
      audio.currentTime = 0;
    }
    audio.play();
    setState((s) => ({ ...s, isPlaying: true }));
    startTimeTracking();
  }, [startTimeTracking]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    cancelAnimationFrame(rafRef.current);
    setState((s) => ({ ...s, isPlaying: false, currentTime: audio.currentTime }));
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(time, audio.duration || 0));
    audio.currentTime = clamped;
    setState((s) => ({ ...s, currentTime: clamped }));
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0.25, Math.min(rate, 4));
    audio.playbackRate = clamped;
    setState((s) => ({ ...s, playbackRate: clamped }));
  }, []);

  const applyTimeDelta = useCallback((delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const newTime = Math.max(0, Math.min(audio.currentTime + delta, audio.duration || 0));
    audio.currentTime = newTime;
    setState((s) => ({ ...s, currentTime: newTime }));
  }, []);

  if (!voiceNoteUrl) {
    return [NOOP_STATE, NOOP_CONTROLS];
  }

  return [state, { play, pause, seek, setPlaybackRate, applyTimeDelta }];
}
