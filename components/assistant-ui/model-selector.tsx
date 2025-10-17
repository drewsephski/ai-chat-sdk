"use client";

import { useState, type FC } from "react";
import { ChevronDownIcon, CheckIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TooltipIconButton } from "@/components/assistant-ui/tooltip-icon-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Available models configuration - All FREE models from OpenRouter
export const AVAILABLE_MODELS = [
  {
    id: "meta-llama/llama-4-maverick:free",
    name: "Llama 4 Maverick",
    provider: "Meta",
    description: "Mixture-of-Experts with 400B total, 17B active parameters",
    cost: "Free",
    badge: "Latest",
  },
  {
    id: "meta-llama/llama-4-scout:free",
    name: "Llama 4 Scout",
    provider: "Meta",
    description: "Optimized MoE with 109B total, 17B active parameters",
    cost: "Free",
    badge: "Efficient",
  },
  {
    id: "moonshotai/kimi-vl-a3b-thinking:free",
    name: "Kimi VL A3B",
    provider: "Moonshot AI",
    description: "Lightweight MoE for visual reasoning",
    cost: "Free",
    badge: "Vision",
  },
  {
    id: "nvidia/llama-3.1-nemotron-nano-8b-v1:free",
    name: "Nemotron Nano 8B",
    provider: "NVIDIA",
    description: "Optimized transformer with NVIDIA enhancements",
    cost: "Free",
    badge: "NVIDIA",
  },
  {
    id: "google/gemini-2.5-pro-exp-03-25:free",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    description: "Advanced reasoning with 1M token context",
    cost: "Free",
    badge: "Reasoning",
  },
  {
    id: "mistralai/mistral-small-3.1-24b-instruct:free",
    name: "Mistral Small 3.1",
    provider: "Mistral AI",
    description: "24B parameter model with multimodal support",
    cost: "Free",
    badge: "Balanced",
  },
  {
    id: "openrouter/optimus-alpha",
    name: "Optimus Alpha",
    provider: "OpenRouter",
    description: "In-house model optimized for API interactions",
    cost: "Free",
    badge: "API",
  },
  {
    id: "openrouter/quasar-alpha",
    name: "Quasar Alpha",
    provider: "OpenRouter",
    description: "Knowledge-enhanced attention mechanisms",
    cost: "Free",
    badge: "Knowledge",
  },
  {
    id: "deepseek/deepseek-v3-base:free",
    name: "DeepSeek V3 Base",
    provider: "DeepSeek",
    description: "Technical domain optimization",
    cost: "Free",
    badge: "Technical",
  },
  {
    id: "qwen/qwen2.5-vl-3b-instruct:free",
    name: "Qwen2.5 VL 3B",
    provider: "Qwen",
    description: "Efficient multimodal with 3B parameters",
    cost: "Free",
    badge: "Lightweight",
  },
  {
    id: "deepseek/deepseek-chat-v3-0324:free",
    name: "DeepSeek Chat V3",
    provider: "DeepSeek",
    description: "Dialogue-optimized for conversations",
    cost: "Free",
    badge: "Chat",
  },
  {
    id: "deepseek/deepseek-r1-zero:free",
    name: "DeepSeek R1 Zero",
    provider: "DeepSeek",
    description: "Specialized for scientific reasoning",
    cost: "Free",
    badge: "Research",
  },
  {
    id: "nousresearch/deephermes-3-llama-3-8b-preview:free",
    name: "DeepHermes 3 8B",
    provider: "Nous Research",
    description: "Llama 3 based with specialized tuning",
    cost: "Free",
    badge: "Versatile",
  },
  {
    id: "z-ai/glm-4.5-air:free",
    name: "GLM-4.5 Air",
    provider: "Z-AI",
    description: "Free, fast Chinese model (existing)",
    cost: "Free",
    badge: "Fast",
  },
] as const;

export type ModelId = typeof AVAILABLE_MODELS[number]["id"];

interface ModelSelectorProps {
  selectedModel: ModelId;
  onModelChange: (model: ModelId) => void;
  disabled?: boolean;
}

export const ModelSelector: FC<ModelSelectorProps> = ({
  selectedModel,
  onModelChange,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const currentModel = AVAILABLE_MODELS.find(model => model.id === selectedModel);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="default"
          size="sm"
          disabled={disabled}
          className="h-9 px-3 gap-2 bg-gradient-to-r from-primary/80 to-primary/60 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200 font-medium"
        >
          <SparklesIcon className="h-4 w-4" />
          <div className="flex flex-col items-start leading-tight">
            <span className="text-xs font-medium text-primary-foreground">
              {currentModel?.name || "Select Model"}
            </span>
          </div>
        </Button>
      </DialogTrigger>
      <DialogContent
        className="w-full max-w-none p-0 gap-0 sm:w-[95vw] sm:max-w-none"
        style={{
          width: '95vw',
          maxWidth: 'none',
          maxHeight: '90vh',
          height: 'auto'
        }}
      >
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            Select AI Model
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Choose from our collection of free, high-performance models
          </p>
        </DialogHeader>
        
        <div className="px-4 py-3 sm:px-6 sm:py-4 max-h-[calc(90vh-120px)] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {AVAILABLE_MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  onModelChange(model.id);
                  setIsOpen(false);
                }}
                className={`group relative p-3 sm:p-4 border rounded-lg cursor-pointer transition-all duration-200 text-left flex items-center gap-3 hover:shadow-sm max-w-sm w-full ${
                  selectedModel === model.id
                    ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                    : "border-border hover:border-primary/30 hover:bg-accent/30"
                }`}
              >
                {/* Selection indicator */}
                <div className="flex-shrink-0">
                  {selectedModel === model.id ? (
                    <div className="rounded-full bg-primary p-1.5">
                      <CheckIcon className="h-3.5 w-3.5 text-primary-foreground" />
                    </div>
                  ) : (
                    <div className="rounded-full border-2 border-border w-6 h-6" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1.5 overflow-hidden">
                    <h3 className="font-semibold text-sm leading-tight flex-shrink-0">
                      {model.name}
                    </h3>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <Badge 
                        variant="outline" 
                        className="text-xs font-medium px-2 py-0 h-5 rounded-md border-border/60 whitespace-nowrap"
                      >
                        {model.provider}
                      </Badge>
                      {model.badge && (
                        <Badge 
                          variant="secondary" 
                          className="text-xs font-medium px-2 py-0 h-5 rounded-md whitespace-nowrap"
                        >
                          {model.badge}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {model.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Hook for managing model state
export const useModelSelection = (initialModel: ModelId = "meta-llama/llama-4-maverick:free") => {
  const [selectedModel, setSelectedModel] = useState<ModelId>(initialModel);

  return {
    selectedModel,
    setSelectedModel,
    currentModel: AVAILABLE_MODELS.find(model => model.id === selectedModel),
  };
};