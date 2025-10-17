import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThreadStorage, ThreadData } from '@/lib/thread-storage';

interface ThreadContextType {
  threads: ThreadData[];
  activeThreadId: string | null;
  isLoading: boolean;
  createThread: (title?: string) => string;
  setActiveThread: (threadId: string) => void;
  updateThread: (threadId: string, updates: Partial<ThreadData>) => void;
  deleteThread: (threadId: string) => void;
  archiveThread: (threadId: string) => void;
  refreshThreads: () => void;
}

const ThreadContext = createContext<ThreadContextType | undefined>(undefined);

export function ThreadProvider({ children }: { children: ReactNode }) {
  const [threads, setThreads] = useState<ThreadData[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load threads from storage on mount
  useEffect(() => {
    const loadThreads = () => {
      try {
        const storedThreads = ThreadStorage.getAllThreads();
        setThreads(storedThreads.filter(t => !t.isArchived)); // Don't show archived by default
        setActiveThreadId(ThreadStorage.getActiveThreadId());
      } catch (error) {
        console.error('Failed to load threads:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadThreads();
  }, []);

  const createThread = (title?: string): string => {
    const newThread = ThreadStorage.createNewThread(title);
    ThreadStorage.saveThread(newThread);
    setThreads(prev => [newThread, ...prev]);
    return newThread.id;
  };

  const setActiveThread = (threadId: string) => {
    ThreadStorage.setActiveThreadId(threadId);
    setActiveThreadId(threadId);
  };

  const updateThread = (threadId: string, updates: Partial<ThreadData>) => {
    const updatedThread = threads.find(t => t.id === threadId);
    if (updatedThread) {
      const newThread = { ...updatedThread, ...updates };
      ThreadStorage.saveThread(newThread);
      setThreads(prev => prev.map(t => t.id === threadId ? newThread : t));
    }
  };

  const deleteThread = (threadId: string) => {
    ThreadStorage.deleteThread(threadId);
    setThreads(prev => prev.filter(t => t.id !== threadId));

    // Clear active thread if it was deleted
    if (activeThreadId === threadId) {
      ThreadStorage.clearActiveThread();
      setActiveThreadId(null);
    }
  };

  const archiveThread = (threadId: string) => {
    ThreadStorage.archiveThread(threadId, true);
    setThreads(prev => prev.filter(t => t.id !== threadId));

    // Clear active thread if it was archived
    if (activeThreadId === threadId) {
      ThreadStorage.clearActiveThread();
      setActiveThreadId(null);
    }
  };

  const refreshThreads = () => {
    const storedThreads = ThreadStorage.getAllThreads();
    setThreads(storedThreads.filter(t => !t.isArchived));
    setActiveThreadId(ThreadStorage.getActiveThreadId());
  };

  return (
    <ThreadContext.Provider
      value={{
        threads,
        activeThreadId,
        isLoading,
        createThread,
        setActiveThread,
        updateThread,
        deleteThread,
        archiveThread,
        refreshThreads,
      }}
    >
      {children}
    </ThreadContext.Provider>
  );
}

export function useThreads() {
  const context = useContext(ThreadContext);
  if (context === undefined) {
    throw new Error('useThreads must be used within a ThreadProvider');
  }
  return context;
}
