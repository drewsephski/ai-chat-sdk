import { promises as fs } from 'fs';
import { join } from 'path';

interface ResponseTimeEntry {
  modelId: string;
  timestamp: number;
  responseTime: number; // in milliseconds
  messageLength: number;
  success: boolean;
  error?: string;
}

interface ModelStats {
  modelId: string;
  totalRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  successRate: number;
  totalTokens?: number; // if available from the response
}

class ResponseTimeTracker {
  private entries: ResponseTimeEntry[] = [];
  private readonly maxEntries = 10000; // Keep only last 10k entries in memory
  private readonly persistPath: string | null;

  constructor(persistToFile = false) {
    this.persistPath = persistToFile ? join(process.cwd(), 'response-times.json') : null;
    this.loadFromFile();
  }

  private async loadFromFile() {
    if (!this.persistPath) return;

    try {
      const data = await fs.readFile(this.persistPath, 'utf-8');
      const persistedEntries = JSON.parse(data) as ResponseTimeEntry[];
      this.entries = persistedEntries.slice(-this.maxEntries); // Keep only recent entries
    } catch (error) {
      // File doesn't exist or is invalid, start fresh
      console.log('No existing response time data found, starting fresh');
    }
  }

  private async saveToFile() {
    if (!this.persistPath) return;

    try {
      const dataToSave = this.entries.slice(-this.maxEntries);
      await fs.writeFile(this.persistPath, JSON.stringify(dataToSave, null, 2));
    } catch (error) {
      console.error('Failed to save response times to file:', error);
    }
  }

  recordEntry(entry: Omit<ResponseTimeEntry, 'timestamp'>) {
    const fullEntry: ResponseTimeEntry = {
      ...entry,
      timestamp: Date.now(),
    };

    this.entries.push(fullEntry);

    // Trim to max entries if needed
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }

    // Optionally save to file (debounced in a real app)
    this.saveToFile();
  }

  getStats(timeRangeMinutes = 60): ModelStats[] {
    const cutoffTime = Date.now() - (timeRangeMinutes * 60 * 1000);
    const recentEntries = this.entries.filter(entry => entry.timestamp >= cutoffTime);

    const modelGroups = new Map<string, ResponseTimeEntry[]>();

    // Group entries by model
    for (const entry of recentEntries) {
      if (!modelGroups.has(entry.modelId)) {
        modelGroups.set(entry.modelId, []);
      }
      modelGroups.get(entry.modelId)!.push(entry);
    }

    const stats: ModelStats[] = [];

    for (const [modelId, entries] of modelGroups) {
      const responseTimes = entries
        .filter(e => e.success)
        .map(e => e.responseTime);

      const successfulEntries = entries.filter(e => e.success);
      const failedEntries = entries.filter(e => !e.success);

      if (responseTimes.length > 0) {
        const avgTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
        const minTime = Math.min(...responseTimes);
        const maxTime = Math.max(...responseTimes);

        stats.push({
          modelId,
          totalRequests: entries.length,
          averageResponseTime: Math.round(avgTime),
          minResponseTime: minTime,
          maxResponseTime: maxTime,
          successRate: (successfulEntries.length / entries.length) * 100,
        });
      }
    }

    return stats.sort((a, b) => a.averageResponseTime - b.averageResponseTime);
  }

  getRecentEntries(limit = 50): ResponseTimeEntry[] {
    return this.entries.slice(-limit);
  }

  clear() {
    this.entries = [];
    if (this.persistPath) {
      this.saveToFile();
    }
  }
}

// Singleton instance
export const responseTimeTracker = new ResponseTimeTracker(true); // Enable file persistence

export type { ResponseTimeEntry, ModelStats };
