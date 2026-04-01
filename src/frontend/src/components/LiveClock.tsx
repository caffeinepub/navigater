import { useEffect, useState } from "react";

interface Props {
  className?: string;
}

export function LiveClock({ className = "" }: Props) {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  const displayMinutes = String(minutes).padStart(2, "0");

  return (
    <div
      className={`flex items-center gap-1.5 text-primary font-bold text-lg tabular-nums ${className}`}
    >
      <span className="text-base">🕐</span>
      <span>
        {displayHours}:{displayMinutes}{" "}
        <span className="text-sm font-semibold text-muted-foreground">
          {ampm}
        </span>
      </span>
    </div>
  );
}
