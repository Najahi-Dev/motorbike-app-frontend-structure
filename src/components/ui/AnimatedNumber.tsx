// ============================================
// Animated Number Counter Component
// ============================================

import { useState, useEffect, useRef } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  formatter?: (n: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 800,
  formatter,
  className,
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(0);
  const rafId = useRef<number | undefined>(undefined);

  useEffect(() => {
    const start = prevValue.current;
    const diff = value - start;
    const startTime = performance.now();

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      const current = Math.round(start + diff * eased);
      setDisplayValue(current);

      if (progress < 1) {
        rafId.current = requestAnimationFrame((t) => animate(t));
      } else {
        prevValue.current = value;
      }
    }

    rafId.current = requestAnimationFrame((t) => animate(t));
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [value, duration]);

  return (
    <span className={className}>
      {formatter ? formatter(displayValue) : displayValue}
    </span>
  );
}
