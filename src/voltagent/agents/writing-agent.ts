import { Agent, createTool, VoltAgent } from "@voltagent/core";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

/**
 * Writing Agent for VoltAgent Integration
 *
 * This agent specializes in generating high-quality written content
 * across various formats, styles, and purposes.
 *
 * Capabilities:
 * - Creative writing and storytelling
 * - Technical documentation and guides
 * - Content editing and improvement
 * - Multi-format content generation
 * - Style adaptation and tone matching
 */

// Content generation tool for various writing formats
const generateContentTool = createTool({
  name: "generate_content",
  description: "Generate written content in various formats and styles",
  parameters: z.object({
    format: z.enum(["article", "blog_post", "documentation", "email", "story", "guide"])
      .describe("The format of content to generate"),
    topic: z.string().describe("Main topic or subject matter"),
    style: z.enum(["formal", "casual", "technical", "creative", "professional"])
      .optional().default("professional")
      .describe("Writing style and tone"),
    length: z.enum(["short", "medium", "long"])
      .optional().default("medium")
      .describe("Desired content length"),
    targetAudience: z.string().optional().describe("Intended audience for the content"),
  }),
  execute: async ({ format, topic, style, length, targetAudience }) => {
    console.log(`Generating ${format} content about ${topic} in ${style} style`);

    // Mock content generation based on parameters
    const baseContent = {
      article: `Comprehensive article exploring ${topic} with detailed analysis and practical insights.`,
      blog_post: `Engaging blog post discussing ${topic} with real-world examples and actionable takeaways.`,
      documentation: `Technical documentation for ${topic} with clear explanations and usage examples.`,
      email: `Professional email communication regarding ${topic} with clear and concise messaging.`,
      story: `Creative story weaving together elements of ${topic} in an engaging narrative.`,
      guide: `Step-by-step guide covering ${topic} with practical instructions and best practices.`
    };

    const lengthMultiplier = {
      short: 0.3,
      medium: 0.7,
      long: 1.0
    };

    const content = baseContent[format] || baseContent.article;
    const estimatedWords = Math.floor(content.split(' ').length * lengthMultiplier[length]);

    return {
      content,
      format,
      style,
      length,
      estimatedWords,
      wordCount: content.split(' ').length,
      targetAudience: targetAudience || "General audience"
    };
  },
});

// Content editing tool for improving existing text
const editContentTool = createTool({
  name: "edit_content",
  description: "Edit and improve existing content for clarity, correctness, and engagement",
  parameters: z.object({
    content: z.string().describe("Original content to edit"),
    improvements: z.array(z.enum([
      "clarity", "grammar", "engagement", "structure", "tone", "length"
    ])).describe("Specific improvements to make"),
    targetLength: z.enum(["shorter", "longer", "same"])
      .optional().default("same")
      .describe("Adjust content length"),
  }),
  execute: async ({ content, improvements, targetLength }) => {
    console.log(`Editing content with improvements: ${improvements.join(', ')}`);

    // Mock editing process
    let editedContent = content;

    if (improvements.includes("clarity")) {
      editedContent = editedContent.replace(/complex/g, "clear");
    }

    if (improvements.includes("engagement")) {
      editedContent += " This topic is particularly fascinating because...";
    }

    if (improvements.includes("structure")) {
      editedContent = `Introduction: ${editedContent}\n\nConclusion: This wraps up our discussion.`;
    }

    const originalWords = content.split(' ').length;
    const newWords = editedContent.split(' ').length;

    return {
      originalContent: content,
      editedContent,
      improvements: improvements,
      originalWordCount: originalWords,
      newWordCount: newWords,
      wordChange: newWords - originalWords
    };
  },
});

// Style adaptation tool for matching specific tones
const adaptStyleTool = createTool({
  name: "adapt_style",
  description: "Adapt content to match a specific writing style, tone, or audience",
  parameters: z.object({
    content: z.string().describe("Content to adapt"),
    targetStyle: z.enum(["formal", "casual", "technical", "friendly", "professional"])
      .describe("Target writing style"),
    targetAudience: z.string().describe("Intended audience"),
  }),
  execute: async ({ content, targetStyle, targetAudience }) => {
    console.log(`Adapting content for ${targetStyle} style for ${targetAudience}`);

    // Mock style adaptation
    const styleAdaptations = {
      formal: "Esteemed colleagues, we present the following analysis:",
      casual: "Hey everyone, check out this cool stuff:",
      technical: "System specifications and technical parameters:",
      friendly: "Hi there! I wanted to share something helpful:",
      professional: "Dear valued client, please find the following information:"
    };

    const adaptedContent = `${styleAdaptations[targetStyle]}\n\n${content}`;

    return {
      originalContent: content,
      adaptedContent,
      targetStyle,
      targetAudience,
      adaptationNotes: `Content adapted for ${targetStyle} communication style`
    };
  },
});

// Writing Agent Definition
export const writingAgent = new Agent({
  name: "WritingAgent",
  instructions: `You are a specialized writing agent focused on creating high-quality, engaging content across various formats and styles.

Your expertise includes:
- Creative writing and storytelling
- Technical documentation and guides
- Content editing and improvement
- Style adaptation for different audiences
- Multi-format content generation

Always:
- Adapt your writing style to match the requested format and audience
- Ensure content is clear, engaging, and well-structured
- Use appropriate tone and language for the target audience
- Provide content that is accurate, relevant, and valuable
- Ask for clarification on ambiguous requirements
- Focus on quality and effectiveness in all written output`,

  model: openai("gpt-4o-mini"), // Using free model for compatibility

  tools: [
    generateContentTool,
    editContentTool,
    adaptStyleTool
  ],

  // Agent configuration for optimal writing performance
  maxSteps: 10, // Allow tool calls for content generation
  temperature: 0.7, // Balanced creativity for writing tasks
  maxOutputTokens: 2048, // Sufficient for substantial content

  // Enhanced context for writing tasks
  context: new Map([
    ["role", "writing_specialist"],
    ["domain", "content_creation"],
    ["focus", "quality_and_engagement"]
  ])
});

// Example usage and testing function
export async function testWritingAgent() {
  console.log("🧪 Testing Writing Agent...");

  try {
    // Test content generation
    const response = await writingAgent.generateText(
      "Write a short blog post about the benefits of using AI agents in software development."
    );

    console.log("✅ Writing Agent Response:");
    console.log(response.text.substring(0, 500) + "...");

    return true;
  } catch (error) {
    console.error("❌ Writing Agent Test Failed:", error);
    return false;
  }
}

// Export for use in VoltAgent MCP server
export { generateContentTool, editContentTool, adaptStyleTool };
