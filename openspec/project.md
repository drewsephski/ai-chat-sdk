# Project Context

## Purpose
This project is an AI Model Comparison Platform that enables users to compare responses from multiple AI models side-by-side using the same prompt. The platform focuses exclusively on free AI models accessible through OpenRouter, requiring no API keys or payments from users. The goal is to help users evaluate and compare different AI models' performance, response quality, and capabilities in real-time conversations.

Key objectives:
- Provide fair, side-by-side comparison of AI model responses
- Support 14+ free models from various providers (Meta, Google, DeepSeek, Mistral, etc.)
- Enable both single-model and dual-model comparison modes
- Track response times and performance metrics
- Maintain responsive design for desktop and mobile use

## Tech Stack
- **Frontend Framework**: Next.js 15 with React 19 and TypeScript
- **UI Components**: assistant-ui (chat interface), shadcn/ui (design system), Radix UI (accessible components)
- **Styling**: Tailwind CSS v4 with custom theme configuration
- **State Management**: Zustand for global state (model selection, UI preferences)
- **AI Integration**: OpenRouter SDK for unified access to multiple AI providers
- **Animation**: Framer Motion for smooth transitions and interactions
- **Code Quality**: ESLint (Next.js config), Prettier with Tailwind plugin
- **Development**: Turbopack for fast development builds

## Project Conventions

### Code Style
- **TypeScript**: Strict mode enabled with comprehensive type definitions
- **Imports**: Use absolute imports with `@/*` path mapping
- **Components**: Functional components with hooks, props destructuring, and proper TypeScript interfaces
- **Styling**: Tailwind classes with `clsx` for conditional styling and `class-variance-authority` for component variants
- **File Naming**: `kebab-case` for files, `PascalCase` for components, `camelCase` for utilities
- **Formatting**: Prettier with Tailwind CSS plugin for consistent formatting

### Architecture Patterns
- **Component Architecture**: Feature-based organization with shared UI components in `/components/ui/`
- **State Management**: Zustand stores for global state, React Context for component-specific state
- **API Routes**: Next.js API routes for server-side AI integration (`/api/chat`, `/api/timing`)
- **Runtime Architecture**: Dual runtime pattern in comparison mode - separate assistant-ui runtimes for each model
- **Responsive Design**: Mobile-first approach with breakpoint-specific layouts
- **Error Handling**: Try-catch blocks in API routes with proper error responses and logging

### Testing Strategy
- **Unit Testing**: No formal unit testing setup currently implemented
- **Integration Testing**: Manual testing through development server and browser testing
- **Performance Testing**: Response time tracking and monitoring in production
- **Browser Testing**: Cross-browser compatibility testing (Chrome, Firefox, Safari, Edge)
- **Mobile Testing**: Responsive design testing across different screen sizes

### Git Workflow
- **Branch Strategy**: Feature branches for new development, main branch for production
- **Commit Conventions**: Conventional commits (feat:, fix:, docs:, etc.)
- **Pull Requests**: Required for merging to main with review requirements
- **Version Control**: Git with GitHub repository for collaboration
- **Deployment**: Manual deployments through build process

## Domain Context
This platform operates in the AI/ML space, specifically focusing on:
- **Model Comparison**: Enabling users to evaluate different AI models' responses, reasoning capabilities, and performance
- **Chat Interfaces**: Building conversational UIs that feel natural and responsive
- **Performance Metrics**: Tracking response times, success rates, and user experience metrics
- **Free AI Access**: Leveraging OpenRouter's free model offerings to democratize AI model comparison
- **Real-time Interaction**: Managing streaming responses and real-time UI updates

Key domain knowledge:
- Understanding of different AI model architectures (transformers, MoE, multimodal)
- Chat UI/UX best practices for conversational interfaces
- Performance optimization for real-time streaming responses
- Cross-provider API integration and standardization

## Important Constraints
- **Free Models Only**: All supported models must be available through OpenRouter's free tier
- **No User API Keys**: Users should not need to provide any API keys or payment information
- **Performance Requirements**: Response times should be tracked and optimized for good UX
- **Browser Compatibility**: Must work across modern browsers (Chrome, Firefox, Safari, Edge)
- **Mobile Responsiveness**: Interface must work well on mobile devices and tablets
- **Accessibility**: Follow WCAG guidelines for screen readers and keyboard navigation

## External Dependencies
- **OpenRouter API**: Primary AI provider offering unified access to multiple models
- **AI Model Providers**: Meta (Llama), Google (Gemini), DeepSeek, Mistral AI, Qwen, Nous Research, Z-AI, NVIDIA
- **CDN Services**: Potential for static asset delivery and performance optimization
- **Browser APIs**: Web APIs for real-time communication and performance monitoring
- **Development Tools**: npm ecosystem for package management and build processes
