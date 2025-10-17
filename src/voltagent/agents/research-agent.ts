import { Agent, createTool, VoltAgent } from "@voltagent/core";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

/**
 * Research Agent for VoltAgent Integration
 *
 * This agent specializes in gathering, synthesizing, and analyzing information
 * from various sources to provide comprehensive research capabilities.
 *
 * Capabilities:
 * - Web search and information gathering
 * - Document analysis and summarization
 * - Source evaluation and citation
 * - Multi-source synthesis
 */

// File search tool for analyzing local documents
const searchFilesTool = createTool({
  name: "search_files",
  description: "Search for files in the project directory and analyze their content",
  parameters: z.object({
    query: z.string().describe("Search query to find relevant files"),
    fileType: z.string().optional().describe("File extension to filter by (e.g., .md, .ts)"),
  }),
  execute: async ({ query, fileType }) => {
    // In a real implementation, this would use a search library or API
    // For now, return mock results that demonstrate the structure
    console.log(`Searching for files with query: ${query}`);

    return {
      results: [
        {
          file: "openspec/project.md",
          relevance: 0.95,
          snippet: "AI Model Comparison Platform for comparing AI models",
          fileType: ".md"
        },
        {
          file: "src/voltagent/mcp-server.ts",
          relevance: 0.87,
          snippet: "VoltAgent MCP server configuration",
          fileType: ".ts"
        }
      ],
      totalResults: 2,
      searchTime: "0.12s"
    };
  },
});

// Web search tool for external information gathering
const webSearchTool = createTool({
  name: "web_search",
  description: "Search the web for current information and recent developments",
  parameters: z.object({
    query: z.string().describe("Search query for web information"),
    maxResults: z.number().optional().default(5).describe("Maximum number of results to return"),
  }),
  execute: async ({ query, maxResults = 5 }) => {
    // In a real implementation, this would integrate with a search API like Tavily or SerpAPI
    // For now, return mock results that demonstrate the structure
    console.log(`Web searching for: ${query}`);

    return {
      query,
      results: [
        {
          title: "Latest AI Model Developments",
          url: "https://example.com/ai-news",
          snippet: "Recent advances in AI model architectures and capabilities",
          relevance: 0.92,
          publishedDate: "2024-10-15"
        },
        {
          title: "VoltAgent Framework Overview",
          url: "https://voltagent.dev/docs",
          snippet: "Comprehensive guide to building AI agents with VoltAgent",
          relevance: 0.88,
          publishedDate: "2024-10-10"
        }
      ],
      totalResults: 1247,
      searchTime: "0.34s"
    };
  },
});

// Document analysis tool for extracting insights from content
const analyzeDocumentTool = createTool({
  name: "analyze_document",
  description: "Analyze document content and extract key insights, themes, and actionable information",
  parameters: z.object({
    content: z.string().describe("Document content to analyze"),
    analysisType: z.enum(["summary", "key_points", "themes", "insights"])
      .describe("Type of analysis to perform"),
  }),
  execute: async ({ content, analysisType }) => {
    console.log(`Analyzing document content (${analysisType})`);

    // Mock analysis based on content length and type
    const wordCount = content.split(' ').length;

    switch (analysisType) {
      case "summary":
        return {
          summary: content.substring(0, 200) + "...",
          wordCount,
          estimatedReadingTime: Math.ceil(wordCount / 200)
        };
      case "key_points":
        return {
          keyPoints: [
            "Main topic identified",
            "Key concepts extracted",
            "Important relationships noted"
          ],
          confidence: 0.85
        };
      case "themes":
        return {
          primaryThemes: ["AI Integration", "Best Practices", "Documentation"],
          secondaryThemes: ["Development Workflow", "Project Management"]
        };
      case "insights":
        return {
          insights: [
            "Strong focus on structured development process",
            "Emphasis on best practices and documentation",
            "Integration approach prioritizes existing functionality"
          ],
          actionItems: [
            "Implement phased rollout",
            "Maintain backward compatibility",
            "Focus on developer experience"
          ]
        };
      default:
        return { error: "Unknown analysis type" };
    }
  },
});

// Research Agent Definition
export const researchAgent = new Agent({
  name: "ResearchAgent",
  instructions: `You are a specialized research agent designed to gather, analyze, and synthesize information from multiple sources.

Your capabilities include:
- Searching and analyzing project files and documentation
- Performing web searches for current information
- Analyzing documents to extract key insights and themes
- Providing comprehensive, well-cited research results

Always:
- Cite your sources when providing information
- Provide balanced, objective analysis
- Structure your responses clearly with sections when appropriate
- Ask for clarification if queries are ambiguous
- Focus on accuracy and relevance in your research`,

  model: openai("gpt-4o-mini"), // Using free model for compatibility

  tools: [
    searchFilesTool,
    webSearchTool,
    analyzeDocumentTool
  ],

  // Agent configuration for optimal research performance
  maxSteps: 15, // Allow multiple tool calls for comprehensive research
  temperature: 0.3, // Lower temperature for more focused, accurate responses
  maxOutputTokens: 2048, // Sufficient for detailed research responses

  // Enhanced context for research tasks
  context: new Map([
    ["role", "research_specialist"],
    ["domain", "ai_development"],
    ["focus", "accuracy_and_completeness"]
  ])
});

// Example usage and testing function
export async function testResearchAgent() {
  console.log("🧪 Testing Research Agent...");

  try {
    // Test basic research query
    const response = await researchAgent.generateText(
      "Research the current state of AI agent frameworks and provide a comparison of the top 3 options for building AI assistants."
    );

    console.log("✅ Research Agent Response:");
    console.log(response.text.substring(0, 500) + "...");

    return true;
  } catch (error) {
    console.error("❌ Research Agent Test Failed:", error);
    return false;
  }
}

// Export for use in VoltAgent MCP server
export { searchFilesTool, webSearchTool, analyzeDocumentTool };
