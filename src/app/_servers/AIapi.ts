import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_AI_API_KEY;

export async function askAi(question: string): Promise<string> {
  if (!apiKey) throw new Error("GOOGLE_AI_API_KEY is not defined");

  const genAI = new GoogleGenerativeAI(apiKey);
  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash"];

  let lastError: unknown;
  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(question);
      return result.response.text();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export async function generateAiImage(prompt: string): Promise<Buffer> {
  if (!process.env.CLOUDFLARE_ID || !process.env.CLOUDFLARE_WORKER_KEY) {
    throw new Error("Cloudflare Workers AI credentials not configured");
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ID}/ai/run/@cf/stabilityai/stable-diffusion-xl-base-1.0`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CLOUDFLARE_WORKER_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    throw new Error(`Cloudflare AI image error! status: ${response.status}`);
  }

  const imageBuffer = await response.arrayBuffer();
  return Buffer.from(imageBuffer);
}
