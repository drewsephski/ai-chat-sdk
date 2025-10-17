/**
 * Thread persistence utilities using localStorage
 */

import { UIMessage } from 'ai';

export interface ThreadData {
  id: string;
  title: string;
  messages: UIMessage[];
  createdAt: string;
  updatedAt: string;
  isArchived?: boolean;
}

const THREADS_STORAGE_KEY = 'assistant-ui-threads';
const ACTIVE_THREAD_KEY = 'assistant-ui-active-thread';

export class ThreadStorage {
  /**
   * Get all threads from storage
   */
  static getAllThreads(): ThreadData[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(THREADS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load threads from storage:', error);
      return [];
    }
  }

  /**
   * Save a thread to storage
   */
  static saveThread(thread: ThreadData): void {
    if (typeof window === 'undefined') return;

    try {
      const threads = this.getAllThreads();
      const existingIndex = threads.findIndex(t => t.id === thread.id);

      if (existingIndex >= 0) {
        threads[existingIndex] = { ...thread, updatedAt: new Date().toISOString() };
      } else {
        threads.push(thread);
      }

      localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
    } catch (error) {
      console.error('Failed to save thread to storage:', error);
    }
  }

  /**
   * Delete a thread from storage
   */
  static deleteThread(threadId: string): void {
    if (typeof window === 'undefined') return;

    try {
      const threads = this.getAllThreads().filter(t => t.id !== threadId);
      localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));

      // Clear active thread if it was deleted
      if (this.getActiveThreadId() === threadId) {
        this.clearActiveThread();
      }
    } catch (error) {
      console.error('Failed to delete thread from storage:', error);
    }
  }

  /**
   * Archive/unarchive a thread
   */
  static archiveThread(threadId: string, archived: boolean = true): void {
    if (typeof window === 'undefined') return;

    try {
      const threads = this.getAllThreads();
      const thread = threads.find(t => t.id === threadId);

      if (thread) {
        thread.isArchived = archived;
        thread.updatedAt = new Date().toISOString();
        localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
      }
    } catch (error) {
      console.error('Failed to archive thread:', error);
    }
  }

  /**
   * Get active thread ID
   */
  static getActiveThreadId(): string | null {
    if (typeof window === 'undefined') return null;

    try {
      return localStorage.getItem(ACTIVE_THREAD_KEY);
    } catch (error) {
      console.error('Failed to get active thread ID:', error);
      return null;
    }
  }

  /**
   * Set active thread ID
   */
  static setActiveThreadId(threadId: string): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(ACTIVE_THREAD_KEY, threadId);
    } catch (error) {
      console.error('Failed to set active thread ID:', error);
    }
  }

  /**
   * Clear active thread ID
   */
  static clearActiveThread(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.removeItem(ACTIVE_THREAD_KEY);
    } catch (error) {
      console.error('Failed to clear active thread:', error);
    }
  }

  /**
   * Generate a new thread ID
   */
  static generateThreadId(): string {
    return `thread-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a new thread with default values
   */
  static createNewThread(title?: string): ThreadData {
    return {
      id: this.generateThreadId(),
      title: title || 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isArchived: false,
    };
  }

  /**
   * Clear all threads (useful for testing/reset)
   */
  static clearAllThreads(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.removeItem(THREADS_STORAGE_KEY);
      localStorage.removeItem(ACTIVE_THREAD_KEY);
    } catch (error) {
      console.error('Failed to clear all threads:', error);
    }
  }
}
