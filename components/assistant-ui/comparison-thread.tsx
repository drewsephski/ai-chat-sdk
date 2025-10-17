"use client";

import { useState, useRef, useEffect } from "react";
import { Thread } from "@/components/assistant-ui/thread";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Send, Eye, EyeOff } from "lucide-react";

interface ComparisonThreadProps {
  selectedModel: string;
  secondModel: string;
  runtime1: any;
  runtime2: any;
}

export const ComparisonThread = ({
  selectedModel,
  secondModel,
  runtime1,
  runtime2,
}: ComparisonThreadProps) => {
  const [sharedMessage, setSharedMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showModel1, setShowModel1] = useState(true);
  const [showModel2, setShowModel2] = useState(true);

  const handleSendSharedMessage = async () => {
    if (!sharedMessage.trim()) return;

    setIsLoading(true);

    try {
      // Send the same message to both runtimes
      await Promise.all([
        sendMessageToRuntime(runtime1, sharedMessage, selectedModel),
        sendMessageToRuntime(runtime2, sharedMessage, secondModel),
      ]);
    } catch (error) {
      console.error("Error sending shared message:", error);
    } finally {
      setIsLoading(false);
      setSharedMessage("");
    }
  };

  const sendMessageToRuntime = async (runtime: any, message: string, model: string) => {
    try {
      // This would need to be implemented based on how the runtime accepts messages
      // For now, we'll simulate it
      console.log(`Sending "${message}" to ${model}`);
      // In a real implementation, you'd call runtime.sendMessage or similar
    } catch (error) {
      console.error(`Error sending to ${model}:`, error);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Model Selection Controls */}
      <div className="flex items-center justify-center gap-4 border-b p-4">
        <Badge variant="outline" className="gap-1">
          {selectedModel}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowModel1(!showModel1)}
            className="h-4 w-4 p-0"
          >
            {showModel1 ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </Button>
        </Badge>
        <span className="text-muted-foreground">vs</span>
        <Badge variant="outline" className="gap-1">
          {secondModel}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowModel2(!showModel2)}
            className="h-4 w-4 p-0"
          >
            {showModel2 ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </Button>
        </Badge>
      </div>

      {/* Two Chat Interfaces */}
      <div className="flex flex-1">
        {/* Left Chat - Model 1 */}
        {showModel1 && (
          <div className="flex-1 border-r">
            <Thread
              selectedModel={selectedModel as any}
              onModelChange={() => {}}
            />
          </div>
        )}

        {/* Right Chat - Model 2 */}
        {showModel2 && (
          <div className="flex-1">
            <Thread
              selectedModel={secondModel as any}
              onModelChange={() => {}}
            />
          </div>
        )}
      </div>

      {/* Shared Prompt Box at Bottom */}
      <div className="border-t bg-background p-4">
        <div className="flex gap-2">
          <Input
            value={sharedMessage}
            onChange={(e) => setSharedMessage(e.target.value)}
            placeholder={`Ask both ${selectedModel} and ${secondModel}...`}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendSharedMessage();
              }
            }}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSendSharedMessage}
            disabled={!sharedMessage.trim() || isLoading}
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground text-center">
          Message will be sent to both models simultaneously
        </div>
      </div>
    </div>
  );
};
