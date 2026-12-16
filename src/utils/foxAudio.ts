import type { FoxAction } from './foxInteractions';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.08,
  endFreq?: number,
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Gentle Web Audio synthesized playful sound feedback triggered strictly by user clicks */
export function playFoxSound(action: FoxAction, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (action) {
      case 'tickle':
        // Cheerful playful giggle arpeggio
        playTone(ctx, 520, 0, 0.09, 'triangle', 0.07, 680);
        playTone(ctx, 640, 0.08, 0.09, 'triangle', 0.07, 820);
        playTone(ctx, 760, 0.16, 0.13, 'sine', 0.08, 960);
        break;
      case 'poke':
        // Playful grumpy boing/drop
        playTone(ctx, 310, 0, 0.14, 'sawtooth', 0.04, 155);
        playTone(ctx, 220, 0.11, 0.12, 'triangle', 0.05, 130);
        break;
      case 'pet':
        // Warm cozy two-note chime
        playTone(ctx, 440, 0, 0.18, 'sine', 0.06, 554);
        playTone(ctx, 659, 0.12, 0.24, 'sine', 0.06);
        break;
      case 'treat':
        // Quick playful munch pops
        playTone(ctx, 390, 0, 0.07, 'triangle', 0.07, 520);
        playTone(ctx, 460, 0.09, 0.08, 'triangle', 0.07, 610);
        break;
      case 'pitch':
        // Crisp glass marimba ding
        playTone(ctx, 587, 0, 0.14, 'sine', 0.06);
        playTone(ctx, 880, 0.07, 0.2, 'sine', 0.06);
        break;
      case 'trick':
        // Rising sparkle flourish
        playTone(ctx, 440, 0, 0.08, 'sine', 0.06);
        playTone(ctx, 554, 0.06, 0.08, 'sine', 0.06);
        playTone(ctx, 659, 0.12, 0.08, 'sine', 0.06);
        playTone(ctx, 880, 0.18, 0.2, 'triangle', 0.07);
        break;
    }
  } catch {
    // Gracefully ignore audio restrictions
  }
}
