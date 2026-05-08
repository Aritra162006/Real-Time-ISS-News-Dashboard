const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MODEL = "mistralai/Mistral-7B-Instruct-v0.2";

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function queryAI(messages: Message[]): Promise<string> {
  if (!HF_TOKEN) {
    return "Error: No Hugging Face Token found. Please add VITE_AI_TOKEN to your .env file.";
  }

  try {
    const response = await fetch(
      `https://api-inference.huggingface.co/models/${MODEL}/v1/chat/completions`,
      {
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          model: MODEL,
          messages,
          max_tokens: 500,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HF API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result.choices[0].message.content;
  } catch (error) {
    console.error("AI Error:", error);
    return "I'm having trouble connecting to my AI brain. Please check your token or try again later.";
  }
}

/**
 * Constructs the restricted system prompt using current dashboard data.
 */
export function getSystemPrompt(issData: any, newsData: any[]): string {
  const newsContext = newsData.slice(0, 5).map(n => `- ${n.title} (Source: ${n.source.name})`).join('\n');
  
  return `You are an assistant for the AstroDash dashboard.
ONLY answer questions using the provided live dashboard data. 
Do not use outside knowledge. If the answer is not in the data, politely say you don't know.

LIVE DATA:
- ISS Speed: ${issData.speed || 'Unknown'}
- ISS Location: ${issData.location || 'Unknown coordinates'}
- Astronauts: ${issData.astros || 'Unknown'}

TOP 5 NEWS HEADLINES:
${newsContext || 'No news available.'}

Keep answers short and professional.`;
}
