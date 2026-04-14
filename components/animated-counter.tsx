"use client";

import { useCounterAnimation } from "@/hooks/use-scroll-animation";

interface AnimatedCounterProps {
  end: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  end,
  suffix = "",
  duration = 2000,
  className = "",
}: AnimatedCounterProps) {
  const [ref, count] = useCounterAnimation(end, duration);

  return (
    <span ref={ref} className={className}>
      {count.toLocaleString("de-DE")}
      {suffix}
    </span>
  );
}
