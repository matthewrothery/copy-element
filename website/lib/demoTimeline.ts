type TimelineOptions = {
  /** When each step starts, in ms from the beginning, in order. */
  steps: readonly number[];
  /** Restart after this many ms. Leave out to play once. */
  loopMs?: number;
  reducedMotion?: boolean;
  /** 0 is the opening frame, steps.length the finished one. */
  onStep: (step: number) => void;
};

/** Plays a product demo and returns the function that stops it. Reduced motion shows the finished frame. */
export function playTimeline({ steps, loopMs, reducedMotion = false, onStep }: TimelineOptions): () => void {
  if (reducedMotion) {
    onStep(steps.length);
    return () => undefined;
  }

  let timers: ReturnType<typeof setTimeout>[] = [];
  const run = (): void => {
    onStep(0);
    timers = steps.map((ms, index) => setTimeout(() => onStep(index + 1), ms));
    if (loopMs !== undefined) timers.push(setTimeout(run, loopMs));
  };
  run();
  return () => timers.forEach(clearTimeout);
}
