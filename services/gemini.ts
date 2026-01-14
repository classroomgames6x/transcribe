
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { SpeakerTurn, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY;

// Chunk size in bytes (15 MB)
const CHUNK_SIZE = 15 * 1024 * 1024;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY! });
  }

  async transcribeAudio(file: File, onProgress?: (progress: number) => void): Promise<SpeakerTurn[]> {
    const fileSize = file.size;
    const numChunks = Math.ceil(fileSize / CHUNK_SIZE);
    let fullTranscript: SpeakerTurn[] = [];

    for (let i = 0; i < numChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, fileSize);
      const chunk = file.slice(start, end);
      
      const base64Data = await this.fileToBase64(chunk);
      const segmentTranscript = await this.transcribeSegment(base64Data, file.type, i, numChunks);
      
      fullTranscript = [...fullTranscript, ...segmentTranscript];
      
      if (onProgress) {
        onProgress(Math.round(((i + 1) / numChunks) * 100));
      }
    }

    return fullTranscript;
  }

  private async transcribeSegment(base64Data: string, mimeType: string, chunkIndex: number, totalChunks: number): Promise<SpeakerTurn[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            { text: `Transcribe this audio accurately. 
              SPECIAL INSTRUCTION: Use Roman Urdu (Urdu language written with Latin/English alphabet). 
              If the language is Urdu or Hindi, convert it to Roman Urdu text.
              
              RULES:
              1. Count the speakers. 
              2. If one person speaks, use ONLY "Speaker 1".
              3. If two people speak, use "Speaker 1" and "Speaker 2".
              4. Return JSON: { "transcript": [{ "speaker": "Speaker 1", "timestamp": "00:00", "text": "..." }] }.` 
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: { type: Type.STRING },
                    timestamp: { type: Type.STRING },
                    text: { type: Type.STRING }
                  },
                  required: ["speaker", "timestamp", "text"]
                }
              }
            },
            required: ["transcript"]
          }
        }
      });

      const data = JSON.parse(response.text || '{"transcript":[]}');
      return data.transcript;
    } catch (error) {
      console.error("Transcription segment error:", error);
      return [];
    }
  }

  async generateSummary(transcript: SpeakerTurn[]): Promise<string> {
    const text = transcript.map(t => `${t.speaker}: ${t.text}`).join("\n");
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Directly summarize the following content. Do NOT include any intro like "This transcript discusses". Start immediately with the key information. Use professional Markdown.
      
      Content:
      ${text}`
    });
    return response.text || "Summary unavailable.";
  }

  async translateToEnglish(transcript: SpeakerTurn[]): Promise<string> {
    const text = transcript.map(t => t.text).join(" ");
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following content into English.
      
      CRITICAL INSTRUCTIONS:
      1. Provide ONLY the translated text.
      2. Do NOT include speaker labels (like "Speaker 1:", "Speaker 2:").
      3. Do NOT include timestamps or any meta-commentary.
      4. Maintain the natural flow of the conversation in the translation.
      
      Content to translate:
      ${text}`
    });
    return response.text || "Translation unavailable.";
  }

  async extractKeyPoints(transcript: SpeakerTurn[]): Promise<string> {
    const text = transcript.map(t => `${t.speaker}: ${t.text}`).join("\n");
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Directly list key points and actions. Do NOT mention the transcript source. Use clean bullet points.
      
      Content:
      ${text}`
    });
    return response.text || "Key points unavailable.";
  }

  async chatWithTranscript(transcript: SpeakerTurn[], history: ChatMessage[], userMessage: string): Promise<string> {
    const transcriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join("\n");
    
    // Map history to Gemini format: 'user' or 'model'
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: `You are an AI Assistant specialized in analyzing the provided audio transcript. 
        Always answer based on this context:
        ---
        ${transcriptText}
        ---
        RULES:
        1. NEVER mention "the transcription" or "based on the transcript".
        2. NEVER use "the speaker says".
        3. Be helpful and maintain memory of the conversation.
        4. Provide the answer directly in Markdown.`
      }
    });

    return response.text || "Unable to process.";
  }

  private fileToBase64(file: Blob): Promise<string> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
    });
  }
}

export const gemini = new GeminiService();
