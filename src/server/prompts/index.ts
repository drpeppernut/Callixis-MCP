import { Prompt } from '@modelcontextprotocol/sdk/types.js';

// Prompt definitions
export const PROMPTS: Prompt[] = [
  {
    name: 'code_review',
    description: 'Review code for best practices and potential issues',
    arguments: [
      {
        name: 'code',
        description: 'The code to review',
        required: true,
      },
      {
        name: 'language',
        description: 'Programming language',
        required: false,
      },
    ],
  },
  {
    name: 'debug_assistant',
    description: 'Help debug code issues',
    arguments: [
      {
        name: 'error',
        description: 'Error message or description',
        required: true,
      },
      {
        name: 'code',
        description: 'Relevant code snippet',
        required: false,
      },
    ],
  },
  {
    name: 'documentation_writer',
    description: 'Generate documentation for code',
    arguments: [
      {
        name: 'code',
        description: 'Code to document',
        required: true,
      },
      {
        name: 'type',
        description: 'Type of documentation (README, API, inline)',
        required: false,
      },
    ],
  },
];

// Handler functions
export async function handleListPrompts() {
  return { prompts: PROMPTS };
}

export async function handleGetPrompt(request: any) {
  const { name, arguments: args } = request.params;

  const prompt = PROMPTS.find(p => p.name === name);
  if (!prompt) {
    throw new Error(`Unknown prompt: ${name}`);
  }

  let messages = [];

  switch (name) {
    case 'code_review':
      messages = [
        {
          role: 'user',
          content: `Please review the following ${args.language || 'code'} for best practices, potential bugs, and improvements:\n\n${args.code}`,
        },
      ];
      break;
    case 'debug_assistant':
      messages = [
        {
          role: 'user',
          content: `I'm encountering this error: ${args.error}\n\n${args.code ? `Here's the relevant code:\n\n${args.code}` : ''}\n\nPlease help me debug this issue.`,
        },
      ];
      break;
    case 'documentation_writer':
      messages = [
        {
          role: 'user',
          content: `Please generate ${args.type || 'comprehensive'} documentation for the following code:\n\n${args.code}`,
        },
      ];
      break;
  }

  return { messages };
}