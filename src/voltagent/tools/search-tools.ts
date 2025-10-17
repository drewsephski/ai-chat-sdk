import { createTool } from "@voltagent/core";
import { z } from "zod";

/**
 * Search Tools for VoltAgent Integration
 *
 * Provides web search and document search capabilities
 * for gathering external information and finding content within the project.
 */

// Web search tool (mock implementation for demo)
// In production, this would integrate with real search APIs like Tavily, SerpAPI, etc.
export const webSearchTool = createTool({
  name: "web_search",
  description: "Search the web for current information, news, and resources",
  parameters: z.object({
    query: z.string().describe("Search query for web information"),
    maxResults: z.number().min(1).max(20).optional().default(5).describe("Maximum number of results to return"),
    includeSnippets: z.boolean().optional().default(true).describe("Whether to include result snippets"),
    searchType: z.enum(["general", "news", "scholarly", "technical"])
      .optional().default("general")
      .describe("Type of search to perform"),
  }),
  execute: async ({ query, maxResults = 5, includeSnippets = true, searchType = "general" }) => {
    console.log(`Web searching for: "${query}" (${searchType})`);

    try {
      // Mock search results for demonstration
      // In production, this would make actual API calls to search services
      const mockResults = [
        {
          title: `Latest Developments in ${query}`,
          url: `https://example.com/search/${encodeURIComponent(query)}`,
          snippet: `Recent information and updates about ${query}. This covers the most current developments and insights.`,
          publishedDate: new Date().toISOString().split('T')[0],
          relevance: 0.95,
          source: searchType === "news" ? "News API" : "Web Search"
        },
        {
          title: `${query} - Comprehensive Guide`,
          url: `https://example.com/guide/${encodeURIComponent(query)}`,
          snippet: `A detailed guide covering all aspects of ${query}, including best practices and implementation details.`,
          publishedDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
          relevance: 0.87,
          source: "Documentation"
        },
        {
          title: `Research on ${query}`,
          url: `https://example.com/research/${encodeURIComponent(query)}`,
          snippet: `Academic and technical research findings related to ${query}, with detailed analysis and conclusions.`,
          publishedDate: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
          relevance: 0.82,
          source: searchType === "scholarly" ? "Academic Database" : "Research"
        }
      ];

      // Filter and limit results based on parameters
      const filteredResults = mockResults
        .filter(result => {
          // Apply search type filtering (simplified)
          if (searchType === "news" && !result.source.includes("News")) return false;
          if (searchType === "scholarly" && !result.source.includes("Academic")) return false;
          return true;
        })
        .slice(0, maxResults);

      return {
        query,
        searchType,
        results: filteredResults,
        totalResults: filteredResults.length,
        searchTime: "0.34s",
        success: true,
        note: "This is a demonstration implementation. In production, this would integrate with real search APIs."
      };
    } catch (error) {
      return {
        error: `Web search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        query,
        success: false
      };
    }
  },
});

// Document search tool for finding content within project files
export const documentSearchTool = createTool({
  name: "document_search",
  description: "Search for text patterns within project documents and files",
  parameters: z.object({
    query: z.string().describe("Text pattern or keywords to search for"),
    fileTypes: z.array(z.string()).optional().describe("File extensions to search in (e.g., ['.md', '.ts', '.json'])"),
    caseSensitive: z.boolean().optional().default(false).describe("Whether search should be case-sensitive"),
    maxResults: z.number().min(1).max(50).optional().default(20).describe("Maximum number of results to return"),
  }),
  execute: async ({ query, fileTypes, caseSensitive = false, maxResults = 20 }) => {
    console.log(`Searching documents for: "${query}"`);

    try {
      // This is a simplified implementation
      // In production, you might use a more sophisticated search library

      // Define search scope based on file types
      const searchScope = fileTypes || ['.md', '.ts', '.tsx', '.js', '.jsx', '.json'];

      // Mock search results for demonstration
      const mockResults = [
        {
          file: "openspec/project.md",
          line: 5,
          content: "AI Model Comparison Platform for comparing AI models",
          match: query,
          relevance: 0.95
        },
        {
          file: "README.md",
          line: 3,
          content: "completely free AI model comparison platform",
          match: query,
          relevance: 0.87
        },
        {
          file: "src/voltagent/mcp-server.ts",
          line: 12,
          content: "Enhanced chat capabilities for Assistant UI platform",
          match: query,
          relevance: 0.82
        }
      ];

      // Filter results based on search scope and parameters
      const filteredResults = mockResults
        .filter(result => {
          if (fileTypes) {
            return fileTypes.some(type => result.file.endsWith(type));
          }
          return true;
        })
        .filter(result => {
          const content = caseSensitive ? result.content : result.content.toLowerCase();
          const searchQuery = caseSensitive ? query : query.toLowerCase();
          return content.includes(searchQuery);
        })
        .slice(0, maxResults);

      return {
        query,
        searchScope,
        results: filteredResults,
        totalMatches: filteredResults.length,
        searchTime: "0.12s",
        caseSensitive,
        success: true,
        note: "This is a demonstration implementation. In production, this would perform actual file system searches."
      };
    } catch (error) {
      return {
        error: `Document search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        query,
        success: false
      };
    }
  },
});

// Knowledge base search tool for project-specific information
export const knowledgeBaseSearchTool = createTool({
  name: "knowledge_base_search",
  description: "Search the project's knowledge base for specific information and documentation",
  parameters: z.object({
    topic: z.string().describe("Topic or concept to search for in the knowledge base"),
    category: z.enum(["documentation", "examples", "best_practices", "troubleshooting", "concepts"])
      .optional()
      .describe("Category of information to search"),
    maxResults: z.number().min(1).max(10).optional().default(5).describe("Maximum number of results"),
  }),
  execute: async ({ topic, category, maxResults = 5 }) => {
    console.log(`Searching knowledge base for: "${topic}" in category: ${category || 'all'}`);

    try {
      // Mock knowledge base search results
      const knowledgeBase = {
        documentation: [
          {
            title: "OpenSpec Integration Guide",
            content: "Complete guide for integrating OpenSpec into development workflow",
            relevance: 0.92,
            lastUpdated: "2024-10-15"
          },
          {
            title: "VoltAgent MCP Server Setup",
            content: "Step-by-step instructions for configuring VoltAgent MCP server",
            relevance: 0.88,
            lastUpdated: "2024-10-14"
          }
        ],
        examples: [
          {
            title: "VoltAgent Agent Examples",
            content: "Sample implementations of different VoltAgent agent types",
            relevance: 0.85,
            lastUpdated: "2024-10-13"
          }
        ],
        best_practices: [
          {
            title: "Agent Development Best Practices",
            content: "Guidelines for creating effective and maintainable AI agents",
            relevance: 0.90,
            lastUpdated: "2024-10-12"
          }
        ]
      };

      const categoryData = category ? knowledgeBase[category as keyof typeof knowledgeBase] : [
        ...knowledgeBase.documentation,
        ...knowledgeBase.examples,
        ...knowledgeBase.best_practices
      ];

      // Filter and rank results by relevance to topic
      const filteredResults = categoryData
        .filter(item => item.content.toLowerCase().includes(topic.toLowerCase()))
        .sort((a, b) => b.relevance - a.relevance)
        .slice(0, maxResults);

      return {
        topic,
        category: category || "all",
        results: filteredResults,
        totalResults: filteredResults.length,
        searchTime: "0.08s",
        success: true
      };
    } catch (error) {
      return {
        error: `Knowledge base search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        topic,
        success: false
      };
    }
  },
});

// Export all search tools for use in agents
export const searchTools = [
  webSearchTool,
  documentSearchTool,
  knowledgeBaseSearchTool
];
