"use client";

import { useEffect, useState, useRef } from "react";

interface TimerProps {
  startTime: number;
  durationSeconds: number;
  onTimeout?: () => void;
  size?: "sm" | "lg";
  className?: string;
}

export default function Timer({
  startTime,
  durationSeconds,
  onTimeout,
  size = "sm",
  className = "",
}: TimerProps) {
  const [remaining, setRemaining] = useState(0);
  const timeoutFiredRef = useRef(false);

  useEffect(() => {
    const updateRemaining = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remainingSeconds = Math.max(0, Math.ceil(durationSeconds - elapsed));
      setRemaining(remainingSeconds);

      if (remainingSeconds <= 0 && !timeoutFiredRef.current && onTimeout) {
        timeoutFiredRef.current = true;
        onTimeout();
      }
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 100);
    return () => clearInterval(interval);
  }, [startTime, durationSeconds, onTimeout]);

  const isExpired = remaining <= 0;
  const isUrgent = remaining <= 3 && remaining > 0;
  const sizeClass = size === "lg" ? "text-6xl" : "text-2xl";

  return (
    <div
      className={`font-mono font-bold tabular-nums ${sizeClass} ${className} ${
        isExpired ? "text-slate-400" : isUrgent ? "text-red-500 animate-pulse" : "text-slate-800"
      }`}
    >
      {remaining}
    </div>
  );
}
