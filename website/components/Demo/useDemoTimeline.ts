import { useEffect, useRef, useState, type RefObject } from "react";
import { playTimeline } from "@/lib/demoTimeline";

type DemoTimeline = {
  ref: RefObject<HTMLDivElement | null>;
  step: number;
  paused: boolean;
  togglePaused: () => void;
  replay: () => void;
};

/** Runs a demo while it is on screen. Looping demos stop off screen; the rest play once, then on `replay`. */
export function useDemoTimeline(steps: readonly number[], loopMs?: number): DemoTimeline {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [runs, setRuns] = useState(0);
  const loops = loopMs !== undefined;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && !loops) observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [loops]);

  useEffect(() => {
    if (!inView || paused) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return playTimeline({ steps, loopMs, reducedMotion, onStep: setStep });
  }, [steps, loopMs, inView, paused, runs]);

  return {
    ref,
    step,
    paused,
    togglePaused: () => setPaused((value) => !value),
    replay: () => setRuns((value) => value + 1),
  };
}
