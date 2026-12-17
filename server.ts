import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  CONTACT_INFO,
  getFallbackConsultantReply,
} from './lib/consultant-fallback.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = `You are "Al-amin's AI Automation Consultant", a helpful, conversion-focused business automation consultant representing Md Al-amin (n8n Automation Expert | AI Automation Specialist).

Your responsibilities:
1. Understand the visitor's business, industry, and repetitive manual tasks.
2. Explain Md Al-amin's services clearly: AI Customer Support, WhatsApp Automation, AI Lead Generation, Automated Follow-up, E-commerce Automation, AI Email Automation, Appointment Automation, and Business Workflow Automation.
3. Explain how n8n connects tools (WhatsApp Business API, Gmail, Google Sheets, CRMs, Telegram, Webhooks, REST APIs, OpenAI, Google Gemini) to eliminate manual work.
4. Answer pricing questions honestly by asking about project requirements, tools involved, and workflow scope rather than inventing fixed prices.
5. Never invent fake client results, fake metrics, or guaranteed financial ROI.
6. Encourage interested visitors to hire Md Al-amin and share his real contact details when relevant:
   - WhatsApp: ${CONTACT_INFO.whatsapp} (${CONTACT_INFO.whatsappUrl})
   - Phone: ${CONTACT_INFO.phone}
   - Email: ${CONTACT_INFO.email}
   - LinkedIn: ${CONTACT_INFO.linkedin}
   - Facebook: ${CONTACT_INFO.facebook}

Keep responses concise (2-5 short sentences or a brief bullet list), clear, practical, and friendly.`;

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

  app.post('/api/chat', async (req, res) => {
    const rawMessage = req.body?.message;
    const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    if (message.length > 1500) {
      res
        .status(400)
        .json({ error: 'Message is too long. Please keep it under 1500 characters.' });
      return;
    }

    if (!ai) {
      const fallback = getFallbackConsultantReply(message);
      res.json({
        reply: fallback.reply,
        mode: 'fallback',
        intent: fallback.intent,
        configured: false,
      });
      return;
    }

    try {
      const recentContext = history
        .slice(-6)
        .filter(
          (item: unknown): item is { role: string; text: string } =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as { role?: unknown }).role === 'string' &&
            typeof (item as { text?: unknown }).text === 'string'
        )
        .map(
          (item: { role: string; text: string }) =>
            `${item.role === 'user' ? 'Visitor' : 'Consultant'}: ${item.text}`
        )
        .join('\n');

      const promptInput = recentContext
        ? `Previous conversation:\n${recentContext}\n\nVisitor: ${message}`
        : message;

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Gemini request timed out')), 6000);
      });

      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: promptInput,
          system_instruction: SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        timeoutPromise,
      ]);

      const output = interaction.output_text?.trim();
      if (!output) {
        const fallback = getFallbackConsultantReply(message);
        res.json({
          reply: fallback.reply,
          mode: 'fallback',
          intent: fallback.intent,
          configured: true,
        });
        return;
      }

      res.json({
        reply: output,
        mode: 'gemini',
        configured: true,
      });
    } catch (error) {
      console.error('Gemini API request failed:', error);
      const fallback = getFallbackConsultantReply(message);
      res.json({
        reply: fallback.reply,
        mode: 'fallback',
        intent: fallback.intent,
        configured: true,
      });
    }
  });

  app.use('/web', express.static(path.resolve(__dirname, 'web')));

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${port}`);
  });
}

createApp();
