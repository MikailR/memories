/**
 * Pure math functions for rotation gesture → audio playback mapping.
 * No React dependencies — trivially testable.
 */

/** Calculate angle (radians) from a center point to a touch point. */
export function angleFromCenter(
  centerX: number,
  centerY: number,
  touchX: number,
  touchY: number
): number {
  return Math.atan2(touchY - centerY, touchX - centerX);
}

/**
 * Calculate angular delta between two angles, handling wraparound.
 * Returns value in [-π, π]. Positive = clockwise (screen coords).
 */
export function angularDelta(
  previousAngle: number,
  currentAngle: number
): number {
  let delta = currentAngle - previousAngle;
  // Normalize to [-π, π]
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  return delta;
}

/**
 * Map angular velocity (radians/ms) to audio playback rate.
 * Caps at MAX_PLAYBACK_RATE. Below MIN_VELOCITY returns 0.
 * Positive velocity = forward playback, negative = reverse.
 */
const MAX_PLAYBACK_RATE = 3;
const MIN_VELOCITY = 0.0001; // rad/ms — below this is considered stopped

export function angularVelocityToPlaybackRate(
  angularVelocity: number
): number {
  const absVelocity = Math.abs(angularVelocity);
  if (absVelocity < MIN_VELOCITY) return 0;

  // Map: ~0.002 rad/ms ≈ 1x playback rate
  // Scale linearly, cap at MAX_PLAYBACK_RATE
  const rate = Math.min(absVelocity / 0.002, MAX_PLAYBACK_RATE);
  return angularVelocity > 0 ? rate : -rate;
}

/**
 * Convert an angular delta (radians) to a time delta (seconds).
 * One full rotation (2π) ≈ total duration of the track.
 */
export function angularDeltaToTimeDelta(
  deltaRadians: number,
  totalDuration: number
): number {
  if (totalDuration <= 0) return 0;
  return (deltaRadians / (2 * Math.PI)) * totalDuration;
}
