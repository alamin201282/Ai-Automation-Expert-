export interface WorkflowStepMeta {
  id: string;
  label: string;
  detail: string;
}

export interface WorkflowProgress {
  stepIndex: number;
  totalSteps: number;
  percent: number;
  completed: boolean;
}

export interface ConsultantReply {
  reply: string;
  mode: 'gemini' | 'fallback';
  intent: string;
}

export const CONTACT_INFO = {
  name: 'Md Al-amin',
  title: 'n8n Automation Expert | AI Automation Specialist',
  phone: '+8801743048259',
  whatsapp: '+8801743048258',
  whatsappUrl: 'https://wa.me/8801743048258',
  email: 'alamin201282@gmail.com',
  linkedin: 'https://www.linkedin.com/in/md-alamin-871702416',
  facebook: 'https://www.facebook.com/profile.php?id=61592012600102',
};

export function computeWorkflowProgress(
  currentStepIndex: number,
  totalSteps: number,
  isFinished: boolean
): WorkflowProgress {
  if (totalSteps <= 0) {
    return { stepIndex: 0, totalSteps: 0, percent: 0, completed: false };
  }
  const clamped = Math.max(0, Math.min(currentStepIndex, totalSteps));
  const percent = isFinished
    ? 100
    : Math.round((clamped / totalSteps) * 100);
  return {
    stepIndex: clamped,
    totalSteps,
    percent,
    completed: isFinished && clamped >= totalSteps,
  };
}

export function classifyConsultantIntent(message: string): string {
  const q = message.toLowerCase();
  if (/(price|pricing|cost|quote|budget|rate|charge|fee|how much)/.test(q)) {
    return 'pricing';
  }
  if (/(hire|book|start|contact|call|email|reach|work with|project)/.test(q)) {
    return 'hire';
  }
  if (/(whatsapp|wa\b|chat app|messaging)/.test(q)) {
    return 'whatsapp';
  }
  if (/(n8n|workflow|trigger|node|webhook|api)/.test(q)) {
    return 'n8n';
  }
  if (/(customer support|reply|faq|agent|chatbot|support|respond)/.test(q)) {
    return 'support';
  }
  if (/(lead|crm|sheet|sales|follow-up|followup|qualif)/.test(q)) {
    return 'leads';
  }
  if (/(ecommerce|e-commerce|order|inventory|store|shop)/.test(q)) {
    return 'ecommerce';
  }
  if (/(email|gmail|inbox|appointment|booking|calendar)/.test(q)) {
    return 'operations';
  }
  return 'general';
}

export function getFallbackConsultantReply(message: string): ConsultantReply {
  const intent = classifyConsultantIntent(message);
  const contactSummary = `You can reach Md Al-amin directly on WhatsApp (${CONTACT_INFO.whatsapp}), Phone (${CONTACT_INFO.phone}), or Email (${CONTACT_INFO.email}).`;

  const responses: Record<string, string> = {
    pricing:
      `Automation pricing depends on the apps you want to connect, workflow complexity, and whether AI agents or custom API integrations are needed. Tell me which repetitive task you want to automate (for example: WhatsApp replies, lead capture to CRM, or order processing) and how your team handles it today, and Md Al-amin can scope it accurately. ${contactSummary}`,
    hire:
      `Md Al-amin is available for automation projects! Share a brief overview of your business workflow or bottleneck, or connect directly to discuss your goals:\n- WhatsApp: ${CONTACT_INFO.whatsapp}\n- Phone: ${CONTACT_INFO.phone}\n- Email: ${CONTACT_INFO.email}\n- LinkedIn: linkedin.com/in/md-alamin-871702416`,
    whatsapp:
      `Yes—WhatsApp Business API automation is one of Md Al-amin's core specialties. Using n8n and AI models like OpenAI or Google Gemini, incoming customer messages can trigger instant FAQ replies, capture lead details into Google Sheets or your CRM, and route complex inquiries to your team. ${contactSummary}`,
    n8n:
      `n8n is a visual workflow automation platform that connects your business apps—like WhatsApp, Gmail, Google Sheets, CRMs, Telegram, and AI models—through triggers, webhooks, and APIs. When an event happens (such as a new message, form submission, or order), n8n automatically executes each step without manual copy-pasting. Want to explore a workflow for your business? ${contactSummary}`,
    support:
      `Yes! An AI Customer Support workflow uses an n8n AI Agent connected to OpenAI or Google Gemini to understand customer intent, answer FAQs accurately using your business context, collect contact details, and escalate edge cases to a human teammate. ${contactSummary}`,
    leads:
      `For lead generation and follow-ups, n8n can capture website forms or WhatsApp inquiries, qualify prospects with AI, save structured records to Google Sheets and your CRM, alert your sales team on Telegram or Gmail, and schedule timely follow-ups automatically. ${contactSummary}`,
    ecommerce:
      `E-commerce automation connects your store orders with verification steps, instant customer confirmation messages, inventory spreadsheet or database updates, and admin notifications—reducing manual delays and order errors. ${contactSummary}`,
    operations:
      `Md Al-amin builds custom n8n workflows for inbox triage (classifying and drafting Gmail replies), appointment confirmations and reminders, and cross-tool synchronization so your data stays organized. ${contactSummary}`,
    general:
      `I can help you identify tasks in your business that are ideal for n8n and AI automation—such as slow customer replies, missed off-hours leads, repetitive spreadsheet or CRM entry, follow-ups, email sorting, and order updates. What type of business do you run, and which manual task takes up the most time? ${contactSummary}`,
  };

  return {
    intent,
    mode: 'fallback',
    reply: responses[intent] || responses.general,
  };
}
