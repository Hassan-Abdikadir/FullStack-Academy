import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../config/config.js';
import fs from 'fs';
import path from 'path';

class AIService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');
    this.modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  }

  async generateResponse(prompt) {
    try {
      const model = this.genAI.getGenerativeModel({ model: this.modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.warn('AI Service Primary Model Error:', error.message);
      try {
        const fallbackModel = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
        const result = await fallbackModel.generateContent(prompt);
        const response = await result.response;
        return response.text();
      } catch (fallbackErr) {
        console.warn('AI Service Fallback Error:', fallbackErr.message);
        throw new Error('Failed to generate AI response');
      }
    }
  }

  getFAQKnowledge() {
    try {
      const faqPath = path.resolve(process.cwd(), 'chatbot', 'knowledge', 'faq.json');
      const data = fs.readFileSync(faqPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.warn('FAQ knowledge not found');
      return [];
    }
  }
}

export default new AIService();
