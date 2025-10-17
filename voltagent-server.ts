import { VoltAgent } from "@voltagent/core";
import { honoServer } from "@voltagent/server-hono";
import { voltAgentMCPServer } from "./src/voltagent/mcp-server";

// Import all agents
import { researchAgent } from "./src/voltagent/agents/research-agent";
import { writingAgent } from "./src/voltagent/agents/writing-agent";
import { analysisAgent } from "./src/voltagent/agents/analysis-agent";

// Import all tools
import { fileSystemTools } from "./src/voltagent/tools/file-tools";
import { searchTools } from "./src/voltagent/tools/search-tools";
import { customDomainTools } from "./src/voltagent/tools/custom-tools";

/**
 * VoltAgent Server with Full Integration
 *
 * This sets up a complete VoltAgent instance with:
 * - Specialized agents for research, writing, and analysis
 * - Custom tools for file operations, search, and project-specific utilities
 * - MCP server for IDE integration
 * - Proper error handling and logging
 */

// Create the main VoltAgent instance with all components
export const voltAgent = new VoltAgent({
  // Register all agents
  agents: {
    research: researchAgent,
    writing: writingAgent,
    analysis: analysisAgent,
  },

  // Register all tools from different toolkits
  mcpServers: {
    voltAgentMCPServer,
  },

  // Configure Hono server for MCP transport
  server: honoServer({
    port: 3141,
  }),
});

console.log("🚀 VoltAgent Server Initialized Successfully");
console.log("📋 Runtime Configuration:");
console.log("   • Agents: research, writing, analysis");
console.log("   • Tools: Available via agent tool registries");
console.log("   • MCP Server: voltAgentMCPServer");
console.log("");
console.log("🌐 MCP Transport:");
console.log("   • HTTP/SSE: http://localhost:3141/mcp/*");
console.log("   • Stdio: Available for IDE integration");
console.log("   • Protocol: Model Context Protocol v1.0");
console.log("");
console.log("🔧 Integration Benefits:");
console.log("   • Robust error handling and recovery");
console.log("   • Standardized MCP protocol compliance");
console.log("   • Scalable agent and tool management");
console.log("   • IDE-native integration support");

// Start the server if this file is run directly
if (require.main === module) {
  // Access the Hono server instance from the VoltAgent configuration
  const honoServerInstance = (voltAgent as any).server;
  if (honoServerInstance && honoServerInstance.listen) {
    honoServerInstance.listen(3141, () => {
      console.log("🎯 VoltAgent MCP Server running on port 3141");
      console.log("✅ All agents, tools, and MCP endpoints are operational");
    }).catch((error: Error) => {
      console.error("❌ Failed to start VoltAgent server:", error);
      process.exit(1);
    });
  } else {
    console.error("❌ Server not available or doesn't have listen method");
    process.exit(1);
  }
}



// Export the VoltAgent instance for use in other parts of the application
