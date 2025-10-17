import { createTool } from "@voltagent/core";
import { z } from "zod";
import * as fs from "fs/promises";
import * as path from "path";

/**
 * File System Tools for VoltAgent Integration
 *
 * Provides safe file system operations for document handling,
 * directory management, and content processing within the project.
 *
 * Security Considerations:
 * - Operations limited to project directory
 * - No access to sensitive system files
 * - Proper error handling for file operations
 */

// File reading tool with content analysis
export const readFileTool = createTool({
  name: "read_file",
  description: "Read and analyze the contents of a file within the project directory",
  parameters: z.object({
    filePath: z.string().describe("Relative path to the file from project root"),
    analyze: z.boolean().optional().default(false).describe("Whether to perform content analysis"),
  }),
  execute: async ({ filePath, analyze = false }) => {
    try {
      // Security: Ensure path is within project directory
      const fullPath = path.resolve(process.cwd(), filePath);

      // Prevent access to files outside project directory
      if (!fullPath.startsWith(process.cwd())) {
        return {
          error: "Access denied: File path outside project directory",
          success: false
        };
      }

      // Check if file exists
      try {
        await fs.access(fullPath);
      } catch {
        return {
          error: `File not found: ${filePath}`,
          success: false
        };
      }

      const content = await fs.readFile(fullPath, 'utf-8');
      const stats = await fs.stat(fullPath);

      const result: {
        filePath: string;
        content: string;
        size: number;
        lastModified: Date;
        success: boolean;
        analysis?: {
          lineCount: number;
          wordCount: number;
          characterCount: number;
          isEmpty: boolean;
          hasCode: boolean;
          hasMarkdown: boolean;
        };
      } = {
        filePath,
        content,
        size: stats.size,
        lastModified: stats.mtime,
        success: true
      };

      // Optional content analysis
      if (analyze) {
        const lines = content.split('\n').length;
        const words = content.split(/\s+/).length;
        const characters = content.length;

        result.analysis = {
          lineCount: lines,
          wordCount: words,
          characterCount: characters,
          isEmpty: content.trim().length === 0,
          hasCode: /\b(function|class|import|export)\b/.test(content),
          hasMarkdown: /#{1,6}\s|\*\*|\[.*\]\(.*\)/.test(content)
        };
      }

      return result;
    } catch (error) {
      return {
        error: `Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        success: false
      };
    }
  },
});

// File writing tool with safety checks
export const writeFileTool = createTool({
  name: "write_file",
  description: "Create or update a file within the project directory",
  parameters: z.object({
    filePath: z.string().describe("Relative path where to create/update the file"),
    content: z.string().describe("Content to write to the file"),
    overwrite: z.boolean().optional().default(false).describe("Whether to overwrite existing files"),
  }),
  execute: async ({ filePath, content, overwrite = false }) => {
    try {
      // Security: Ensure path is within project directory
      const fullPath = path.resolve(process.cwd(), filePath);

      if (!fullPath.startsWith(process.cwd())) {
        return {
          error: "Access denied: File path outside project directory",
          success: false
        };
      }

      // Check if file exists and overwrite is not allowed
      if (!overwrite) {
        try {
          await fs.access(fullPath);
          return {
            error: `File already exists: ${filePath}. Set overwrite=true to replace.`,
            success: false
          };
        } catch {
          // File doesn't exist, proceed with creation
        }
      }

      // Ensure directory exists
      const dir = path.dirname(fullPath);
      await fs.mkdir(dir, { recursive: true });

      // Write the file
      await fs.writeFile(fullPath, content, 'utf-8');

      return {
        filePath,
        bytesWritten: content.length,
        success: true,
        created: !overwrite
      };
    } catch (error) {
      return {
        error: `Failed to write file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        success: false
      };
    }
  },
});

// Directory listing tool
export const listDirectoryTool = createTool({
  name: "list_directory",
  description: "List contents of a directory within the project",
  parameters: z.object({
    dirPath: z.string().optional().default(".").describe("Relative path to the directory"),
    recursive: z.boolean().optional().default(false).describe("Whether to list subdirectories recursively"),
    fileTypes: z.array(z.string()).optional().describe("Filter by file extensions (e.g., ['.ts', '.md'])"),
  }),
  execute: async ({ dirPath = ".", recursive = false, fileTypes }) => {
    try {
      // Security: Ensure path is within project directory
      const fullPath = path.resolve(process.cwd(), dirPath);

      if (!fullPath.startsWith(process.cwd())) {
        return {
          error: "Access denied: Directory path outside project directory",
          success: false
        };
      }

      if (recursive) {
        // For recursive listing, we'll implement a simple version
        // In production, you might want to use a library like 'klaw' or 'fs-extra'
        const entries = await listRecursive(fullPath, fileTypes);
        return {
          directory: dirPath,
          entries,
          recursive: true,
          success: true
        };
      } else {
        const entries = await fs.readdir(fullPath, { withFileTypes: true });

        let filteredEntries = entries.map(entry => ({
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file',
          size: entry.isFile() ? 'unknown' : null // We'd need stat for actual size
        }));

        // Apply file type filter if specified
        if (fileTypes && fileTypes.length > 0) {
          filteredEntries = filteredEntries.filter(entry =>
            entry.type === 'directory' ||
            fileTypes.some(type => entry.name.endsWith(type))
          );
        }

        return {
          directory: dirPath,
          entries: filteredEntries,
          count: filteredEntries.length,
          success: true
        };
      }
    } catch (error) {
      return {
        error: `Failed to list directory: ${error instanceof Error ? error.message : 'Unknown error'}`,
        success: false
      };
    }
  },
});

// Helper function for recursive directory listing
async function listRecursive(dirPath: string, fileTypes?: string[]): Promise<{
  name: string;
  path: string;
  type: string;
}[]> {
  const entries: {
    name: string;
    path: string;
    type: string;
  }[] = [];

  try {
    const items = await fs.readdir(dirPath, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(dirPath, item.name);
      const relativePath = path.relative(process.cwd(), fullPath);

      if (item.isDirectory()) {
        entries.push({
          name: item.name,
          path: relativePath,
          type: 'directory'
        });

        // Recursively list subdirectory contents
        const subEntries = await listRecursive(fullPath, fileTypes);
        entries.push(...subEntries.map(entry => ({
          ...entry,
          path: path.join(relativePath, entry.path)
        })));
      } else {
        // Apply file type filter if specified
        if (!fileTypes || fileTypes.some(type => item.name.endsWith(type))) {
          entries.push({
            name: item.name,
            path: relativePath,
            type: 'file'
          });
        }
      }
    }
  } catch (error) {
    console.error(`Error listing directory ${dirPath}:`, error);
  }

  return entries;
}

// File search tool for finding content within files
export const searchInFilesTool = createTool({
  name: "search_in_files",
  description: "Search for text patterns within files in the project",
  parameters: z.object({
    query: z.string().describe("Text pattern to search for (supports regex)"),
    caseSensitive: z.boolean().optional().default(false).describe("Whether search should be case-sensitive"),
  }),
  execute: async ({ query, caseSensitive = false }) => {
    try {
      console.log(`Searching for "${query}" in project files`);

      // This is a simplified implementation
      // In production, you might use a library like 'ripgrep' or implement a more sophisticated search

      // For demo purposes, we'll search some common files
      const searchFiles = [
        "openspec/project.md",
        "package.json",
        "README.md"
      ];

      const results: {
        file: string;
        line: number;
        content: string;
        match: string;
      }[] = [];

      for (const file of searchFiles) {
        try {
          const content = await fs.readFile(path.resolve(process.cwd(), file), 'utf-8');
          const lines = content.split('\n');

          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const searchLine = caseSensitive ? line : line.toLowerCase();
            const searchQuery = caseSensitive ? query : query.toLowerCase();

            if (searchLine.includes(searchQuery)) {
              results.push({
                file,
                line: i + 1,
                content: line.trim(),
                match: query
              });
            }
          }
        } catch (error) {
          // Skip files that can't be read
          continue;
        }
      }

      return {
        query,
        results,
        totalMatches: results.length,
        filesSearched: searchFiles.length,
        success: true
      };
    } catch (error) {
      return {
        error: `Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        success: false
      };
    }
  },
});

// Export all file tools for use in agents
export const fileSystemTools = [
  readFileTool,
  writeFileTool,
  listDirectoryTool,
  searchInFilesTool
];
