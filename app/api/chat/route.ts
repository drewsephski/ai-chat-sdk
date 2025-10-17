import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { streamText, UIMessage, convertToModelMessages } from 'ai';
import { responseTimeTracker } from '@/lib/response-time-tracker'; // Correctly import the singleton instance

// Model mapping for different AI providers - All FREE models
const MODEL_CONFIG = {
  'meta-llama/llama-4-maverick:free': 'meta-llama/llama-4-maverick:free',
  'meta-llama/llama-4-scout:free': 'meta-llama/llama-4-scout:free',
  'moonshotai/kimi-vl-a3b-thinking:free': 'moonshotai/kimi-vl-a3b-thinking:free',
  'nvidia/llama-3.1-nemotron-nano-8b-v1:free': 'nvidia/llama-3.1-nemotron-nano-8b-v1:free',
  'google/gemini-2.5-pro-exp-03-25:free': 'google/gemini-2.5-pro-exp-03-25:free',
  'mistralai/mistral-small-3.1-24b-instruct:free': 'mistralai/mistral-small-3.1-24b-instruct:free',
  'openrouter/optimus-alpha': 'openrouter/optimus-alpha',
  'openrouter/quasar-alpha': 'openrouter/quasar-alpha',
  'deepseek/deepseek-v3-base:free': 'deepseek/deepseek-v3-base:free',
  'qwen/qwen2.5-vl-3b-instruct:free': 'qwen/qwen2.5-vl-3b-instruct:free',
  'deepseek/deepseek-chat-v3-0324:free': 'deepseek/deepseek-chat-v3-0324:free',
  'deepseek/deepseek-r1-zero:free': 'deepseek/deepseek-r1-zero:free',
  'nousresearch/deephermes-3-llama-3-8b-preview:free': 'nousresearch/deephermes-3-llama-3-8b-preview:free',
  'z-ai/glm-4.5-air:free': 'z-ai/glm-4.5-air:free',
} as const;

type ModelId = keyof typeof MODEL_CONFIG;

export async function POST(req: Request) {
  const initialStartTime = performance.now(); // Capture time immediately upon request receipt
  const { messages }: { messages: UIMessage[] } = await req.json();

  // Get model from headers (set by the transport)
  const modelHeader = req.headers.get('X-Selected-Model');
  const selectedModelId = (modelHeader && MODEL_CONFIG[modelHeader as ModelId])
    ? modelHeader as ModelId
    : 'z-ai/glm-4.5-air:free';

  const selectedModel = MODEL_CONFIG[selectedModelId];

  const openrouter = createOpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY,
  });

  try {
    const result = await streamText({
      model: openrouter(selectedModel),
      messages: convertToModelMessages(messages),
    });

    const responseStream = result.toUIMessageStreamResponse().body;

    const timingTransformStream = new TransformStream({
      flush(controller) {
        const endTime = performance.now();
        const responseTime = endTime - initialStartTime; // Use initialStartTime

        const messageLength = messages.reduce((total, msg) => {
          let messageContentLength = 0;
          const content = (msg as { content?: string | Array<{ type: string; text?: string }> }).content;
          if (typeof content === 'string') {
            messageContentLength = content.length;
          } else if (Array.isArray(content)) {
            messageContentLength = content.reduce((len: number, part: { type: string; text?: string }) => {
              if (part.type === 'text' && part.text) {
                return len + part.text.length;
              }
              return len;
            }, 0);
          }
          return total + messageContentLength;
        }, 0);

        responseTimeTracker.recordEntry({
          modelId: selectedModelId,
          responseTime,
          messageLength,
          success: true,
        });
        controller.terminate();
      },
    });

    if (!responseStream) {
      throw new Error("Response stream is null or undefined.");
    }

    return new Response(responseStream.pipeThrough(timingTransformStream), {
      headers: {
        'Content-Type': 'text/x-response-stream',
      },
    });

  } catch (error) {
    const finalEndTime = performance.now();
    const responseTime = finalEndTime - initialStartTime; // Use initialStartTime
    const messageLength = messages.reduce((total, msg) => {
      let messageContentLength = 0;
      const content = (msg as { content?: string | Array<{ type: string; text?: string }> }).content;
      if (typeof content === 'string') {
        messageContentLength = content.length;
      } else if (Array.isArray(content)) {
        messageContentLength = content.reduce((len: number, part: { type: string; text?: string }) => {
          if (part.type === 'text' && part.text) {
            return len + part.text.length;
          }
          return len;
        }, 0);
      }
      return total + messageContentLength;
    }, 0);

    responseTimeTracker.recordEntry({
      modelId: selectedModelId,
      responseTime,
      messageLength,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}
