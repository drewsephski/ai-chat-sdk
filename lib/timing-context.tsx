import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface TimingState {
  isRunning: boolean;
  startTime: number | null;
  endTime: number | null;
  lastResponseTime: number | null;
}

interface TimingContextType {
  timing: TimingState;
  startTiming: () => void;
  stopTiming: () => void;
  resetTiming: () => void;
}

const TimingContext = createContext<TimingContextType | undefined>(undefined);

export function TimingProvider({ children }: { children: ReactNode }) {
  const [timing, setTiming] = useState<TimingState>({
    isRunning: false,
    startTime: null,
    endTime: null,
    lastResponseTime: null,
  });

  const startTiming = useCallback(() => {
    setTiming(prev => ({
      ...prev,
      isRunning: true,
      startTime: performance.now(),
      endTime: null,
    }));
  }, []);

  const stopTiming = useCallback(() => {
    setTiming(prev => {
      if (!prev.isRunning || !prev.startTime) return prev;

      const endTime = performance.now();
      const responseTime = endTime - prev.startTime;

      return {
        ...prev,
        isRunning: false,
        endTime,
        lastResponseTime: responseTime,
      };
    });
  }, []);

  const resetTiming = useCallback(() => {
    setTiming({
      isRunning: false,
      startTime: null,
      endTime: null,
      lastResponseTime: null,
    });
  }, []);

  return (
    <TimingContext.Provider
      value={{
        timing,
        startTiming,
        stopTiming,
        resetTiming,
      }}
    >
      {children}
    </TimingContext.Provider>
  );
}

export function useTiming() {
  const context = useContext(TimingContext);
  if (context === undefined) {
    throw new Error('useTiming must be used within a TimingProvider');
  }
  return context;
}
