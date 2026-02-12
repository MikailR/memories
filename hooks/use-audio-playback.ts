"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface AudioPlaybackState {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  playbackRate: number;
}

export interface AudioPlaybackControls {
  play: () => Promise<boolean>;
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
  play: async () => false,
  pause: () => {},
  seek: () => {},
  setPlaybackRate: () => {},
  applyTimeDelta: () => {},
};

export function useAudioPlayback(
  voiceNoteUrl: string | null,
  knownDuration?: number | null
): [AudioPlaybackState, AudioPlaybackControls] {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);
  const durationRef = useRef(knownDuration ?? 0);

  const [state, setState] = useState<AudioPlaybackState>({
    currentTime: 0,
    duration: knownDuration ?? 0,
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

    const initialDuration = knownDuration ?? 0;
    const audio = new Audio(voiceNoteUrl);
    audioRef.current = audio;
    durationRef.current = initialDuration;

    setState({
      currentTime: 0,
      duration: initialDuration,
      isPlaying: false,
      playbackRate: 1,
    });

    const handleLoadedMetadata = () => {
      // Only trust browser duration if it's a finite number
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        durationRef.current = audio.duration;
        setState((s) => ({ ...s, duration: audio.duration }));
      }
    };

    const handleEnded = () => {
      cancelAnimationFrame(rafRef.current);
      setState((s) => ({
        ...s,
        isPlaying: false,
        currentTime: durationRef.current,
      }));
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
      cancelAnimationFrame(rafRef.current);
    };
  }, [voiceNoteUrl, knownDuration]);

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

  const play = useCallback(async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return false;

    const dur = durationRef.current;
    // If at end, restart from beginning
    if (dur > 0 && audio.currentTime >= dur) {
      audio.currentTime = 0;
    }

    try {
      await audio.play();
      setState((s) => ({ ...s, isPlaying: true }));
      startTimeTracking();
      return true;
    } catch {
      // Autoplay policy rejection or other browser restriction
      setState((s) => ({ ...s, isPlaying: false }));
      return false;
    }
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
    const dur = durationRef.current;
    const clamped = Math.max(0, Math.min(time, dur));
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
    const dur = durationRef.current;
    const newTime = Math.max(0, Math.min(audio.currentTime + delta, dur));
    audio.currentTime = newTime;
    setState((s) => ({ ...s, currentTime: newTime }));
  }, []);

  if (!voiceNoteUrl) {
    return [NOOP_STATE, NOOP_CONTROLS];
  }

  return [state, { play, pause, seek, setPlaybackRate, applyTimeDelta }];
}
