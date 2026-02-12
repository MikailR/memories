/**
 * Analyzes an audio buffer and extracts normalized amplitude samples for waveform rendering.
 * Returns ~100 normalized values (0–1). Returns empty array on failure.
 */
export async function analyzeWaveform(
  audioData: ArrayBuffer
): Promise<number[]> {
  try {
    const audioContext = new OfflineAudioContext(1, 1, 44100);
    const audioBuffer = await audioContext.decodeAudioData(audioData.slice(0));

    const channelData = audioBuffer.getChannelData(0);
    const samples = 100;
    const blockSize = Math.floor(channelData.length / samples);

    if (blockSize === 0) return [];

    const amplitudes: number[] = [];

    for (let i = 0; i < samples; i++) {
      let sum = 0;
      const start = i * blockSize;
      for (let j = start; j < start + blockSize; j++) {
        sum += Math.abs(channelData[j]);
      }
      amplitudes.push(sum / blockSize);
    }

    // Normalize to 0–1
    const max = Math.max(...amplitudes);
    if (max === 0) return amplitudes.map(() => 0);

    return amplitudes.map((a) => a / max);
  } catch {
    return [];
  }
}
