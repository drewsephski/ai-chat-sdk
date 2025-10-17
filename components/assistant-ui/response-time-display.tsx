"use client";

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useTiming } from '@/lib/timing-context';

export function ResponseTimeDisplay({ modelId }: { modelId: string }) {
  const { timing } = useTiming();
  const [displayTime, setDisplayTime] = useState<number | null>(null);

  useEffect(() => {
    if (timing.lastResponseTime) {
      setDisplayTime(timing.lastResponseTime);
    }
  }, [timing.lastResponseTime]);

  const formatResponseTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  if (displayTime === null) {
    return (
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Clock className="h-3 w-3" />
        <span>--</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 text-xs text-muted-foreground">
      <Clock className="h-3 w-3" />
      <span>{formatResponseTime(displayTime)}</span>
    </div>
  );
}
