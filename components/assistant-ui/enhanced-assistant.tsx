"use client";

import { useState, useEffect } from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { ComparisonThread } from "@/components/assistant-ui/comparison-thread";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Columns3, Columns, Zap, Brain, Trash2 } from "lucide-react";
import { ThreadListSidebar } from "@/components/assistant-ui/threadlist-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useModelSelection, type ModelId } from "@/components/assistant-ui/model-selector";
import { ThreadProvider } from "@/lib/thread-context";
import { ToastProvider } from "@/components/ui/toast-provider";
import { ResponseTimeDisplay } from "@/components/assistant-ui/response-time-display";
import { TimingProvider } from "@/lib/timing-context";

export const EnhancedAssistant = () => {
  const { selectedModel, setSelectedModel } = useModelSelection("meta-llama/llama-4-maverick:free");
  const [comparisonMode, setComparisonMode] = useState(false);
  const [enhancedMode, setEnhancedMode] = useState(false);
  const { selectedModel: secondSelectedModel, setSelectedModel: setSecondSelectedModel } = useModelSelection("google/gemini-2.5-pro-exp-03-25:free");

  // Create runtime for first model (enhanced or standard)
  const runtime1 = useChatRuntime({
    transport: new AssistantChatTransport({
      api: "/api/chat",
      headers: {
        'X-Selected-Model': selectedModel,
        'X-Enhanced-Mode': enhancedMode.toString(),
      },
    }),
  });

  // Create runtime for second model (only used in comparison mode)
  const runtime2 = useChatRuntime({
    transport: new AssistantChatTransport({
      api: "/api/chat",
      headers: {
        'X-Selected-Model': secondSelectedModel,
      },
    }),
  });

  const toggleEnhancedMode = () => {
    setEnhancedMode(!enhancedMode);
  };

  if (comparisonMode) {
    return (
      <TimingProvider>
        <ToastProvider>
          <SidebarProvider>
            <div className="flex h-dvh w-full pr-0.5">
              <AssistantRuntimeProvider runtime={runtime1}>
                <ThreadListSidebar />
              </AssistantRuntimeProvider>
              <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                  <SidebarTrigger />
                  <Separator orientation="vertical" className="mr-2 h-4" />
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem className="hidden md:block">
                      </BreadcrumbItem>
                      <BreadcrumbSeparator className="hidden md:block" />
                      <BreadcrumbItem>
                        <BreadcrumbPage>AI Assistant - Model Comparison</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>
                  <div className="ml-auto flex items-center gap-2">
                    <ResponseTimeDisplay modelId={selectedModel} />
                    {/* Enhanced Mode Toggle */}
                    <Button
                      variant={enhancedMode ? "default" : "outline"}
                      size="sm"
                      onClick={toggleEnhancedMode}
                      className="gap-2"
                    >
                      {enhancedMode ? <Brain className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                      {enhancedMode ? "Enhanced" : "Standard"}
                    </Button>
                    {/* Clear Chat Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Clear chat functionality - this will trigger a re-render
                        // In a full implementation, you'd call a method on the runtime
                        window.location.reload(); // Temporary solution - replace with proper clear method
                      }}
                      className="gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear Chat
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => setComparisonMode(false)}
                      className="gap-2"
                    >
                      <Columns3 className="h-4 w-4" />
                      Exit Compare
                    </Button>
                  </div>
                </header>
                <div className="flex-1 overflow-hidden">
                  <div className="flex h-full flex-col md:flex-row">
                    {/* Left Panel - Model 1 */}
                    <div className="flex-1 border-b md:border-b-0 md:border-r">
                      <AssistantRuntimeProvider runtime={runtime1}>
                        <Thread
                          selectedModel={selectedModel}
                          onModelChange={setSelectedModel}
                        />
                      </AssistantRuntimeProvider>
                    </div>

                    {/* Right Panel - Model 2 */}
                    <div className="flex-1">
                      <AssistantRuntimeProvider runtime={runtime2}>
                        <Thread
                          selectedModel={secondSelectedModel}
                          onModelChange={setSecondSelectedModel}
                        />
                      </AssistantRuntimeProvider>
                    </div>
                  </div>
                </div>
              </SidebarInset>
            </div>
          </SidebarProvider>
        </ToastProvider>
      </TimingProvider>
    );
  }

  return (
    <TimingProvider>
      <AssistantRuntimeProvider runtime={runtime1}>
        <ThreadProvider>
          <ToastProvider>
            <SidebarProvider>
              <div className="flex h-dvh w-full pr-0.5">
                <ThreadListSidebar />
                <SidebarInset>
                  <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                    <SidebarTrigger />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <Breadcrumb>
                      <BreadcrumbList>
                        <BreadcrumbItem className="hidden md:block">
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className="hidden md:block" />
                        <BreadcrumbItem>
                          <BreadcrumbPage>AI Assistant</BreadcrumbPage>
                        </BreadcrumbItem>
                      </BreadcrumbList>
                    </Breadcrumb>
                    <div className="ml-auto flex items-center gap-2">
                      <ResponseTimeDisplay modelId={selectedModel} />
                      {/* Enhanced Mode Toggle */}
                      <Button
                        variant={enhancedMode ? "default" : "outline"}
                        size="sm"
                        onClick={toggleEnhancedMode}
                        className="gap-2"
                      >
                        {enhancedMode ? <Brain className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                        {enhancedMode ? "Enhanced" : "Standard"}
                      </Button>
                      {/* Clear Chat Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Clear chat functionality - this will trigger a re-render
                          // In a full implementation, you'd call a method on the runtime
                          window.location.reload(); // Temporary solution - replace with proper clear method
                        }}
                        className="gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Clear Chat
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setComparisonMode(true)}
                        className="gap-2"
                      >
                        <Columns className="h-4 w-4" />
                        Compare Models
                      </Button>
                    </div>
                  </header>
                  <div className="flex-1 overflow-hidden">
                    <Thread
                      selectedModel={selectedModel}
                      onModelChange={setSelectedModel}
                    />
                  </div>
                </SidebarInset>
              </div>
            </SidebarProvider>
          </ToastProvider>
        </ThreadProvider>
      </AssistantRuntimeProvider>
    </TimingProvider>
  );
};
