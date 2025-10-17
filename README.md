# AI Model Comparison Platform

This is a completely free AI model comparison platform built with [assistant-ui](https://github.com/Yonom/assistant-ui) that allows users to compare responses from different AI models side-by-side using the same prompt.

## Features

- **Free Model Comparison**: Compare responses from multiple free AI models simultaneously
- **Side-by-Side Interface**: Toggle between single model and dual model comparison modes
- **Comprehensive Model Support**: 14+ free models from various providers including Meta, Google, DeepSeek, Mistral AI, and more
- **No API Keys Required**: All models are completely free to use through OpenRouter
- **Responsive Design**: Works on both desktop and mobile devices

## Supported Free Models

- **Meta Llama 4 Maverick**: Mixture-of-Experts with 400B total, 17B active parameters
- **Meta Llama 4 Scout**: Optimized MoE with 109B total, 17B active parameters
- **Moonshot AI Kimi VL A3B**: Lightweight MoE for visual reasoning
- **NVIDIA Nemotron Nano 8B**: Optimized transformer with NVIDIA enhancements
- **Google Gemini 2.5 Pro**: Advanced reasoning with 1M token context
- **Mistral Small 3.1**: 24B parameter model with multimodal support
- **OpenRouter Optimus Alpha**: In-house model optimized for API interactions
- **OpenRouter Quasar Alpha**: Knowledge-enhanced attention mechanisms
- **DeepSeek V3 Base**: Technical domain optimization
- **Qwen2.5 VL 3B**: Efficient multimodal with 3B parameters
- **DeepSeek Chat V3**: Dialogue-optimized for conversations
- **DeepSeek R1 Zero**: Specialized for scientific reasoning
- **Nous Research DeepHermes 3 8B**: Llama 3 based with specialized tuning
- **Z-AI GLM-4.5 Air**: Fast Chinese model

## Getting Started

No API keys required! The platform uses OpenRouter's free models.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## How to Use

1. **Single Model Mode**: Use any of the available free models for regular chat
2. **Comparison Mode**: Click "Compare Models" in the header to enable side-by-side comparison
3. **Select Models**: Choose different models for each side of the comparison
4. **Same Prompt**: Both models receive the same user input for fair comparison
5. **Responsive Layout**: On mobile, models stack vertically for better usability

## Technical Stack

- **Framework**: Next.js 15
- **UI Library**: assistant-ui with React components
- **Styling**: Tailwind CSS with shadcn/ui
- **AI Provider**: OpenRouter (unified API for multiple AI models)
- **State Management**: Zustand
- **TypeScript**: Full type safety

## Architecture

The platform uses a dual runtime architecture in comparison mode:
- Two separate assistant-ui runtimes handle different models
- Each runtime maintains its own chat state and history
- Side-by-side layout provides clear visual separation
- Responsive design ensures usability across all devices

This is a completely free platform requiring no payments or API keys for full functionality.
