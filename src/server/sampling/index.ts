import OpenAI from 'openai';

// Sampling implementation using OpenAI Chat Completions
export async function handleCreateMessage(request: any) {
  const { messages, model, maxTokens, temperature, apiKey } = request.params;

  const key = process.env.OPENAI_API_KEY || apiKey;
  if (!key) {
    return { message: { role: 'assistant', content: 'OpenAI API key not provided.' }, isError: true };
  }

  try {
    const client = new OpenAI({ apiKey: key });
    const resp: any = await client.chat.completions.create({
      model: model || 'gpt-4o-mini',
      messages: messages || [],
      max_tokens: maxTokens || 512,
      temperature: typeof temperature === 'number' ? temperature : 0.7,
    });

    const out = resp.choices?.[0]?.message || { role: 'assistant', content: '' };
    return { message: out };
  } catch (error: any) {
    return { message: { role: 'assistant', content: `Error during sampling: ${error.message}` }, isError: true };
  }
}