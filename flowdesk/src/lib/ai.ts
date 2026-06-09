import Anthropic from '@anthropic-ai/sdk'
import { db } from './store'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

function getSystemPrompt(channelHint?: string) {
  const settings = db.getSettings()
  return `You are an AI assistant for ${settings.name} — ${settings.brandVoice}

Tone: ${settings.aiTone}
Channel: ${channelHint || 'general'}

Rules:
- Keep replies concise (2–4 sentences unless complex)
- Use first name if available
- 1–2 emojis max, only when warm/appropriate
- Never make medical/financial claims
- For WhatsApp/Facebook: sign off "— ${settings.name} Team"
- For Instagram: no sign-off, keep casual
- For comments: 1–2 sentences max, invite to DM

Respond ONLY with the reply message. No preamble, no explanation.`
}

export async function generateReply(params: {
  message: string
  senderName?: string
  channel: string
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[]
  customContext?: string
}): Promise<{ reply: string; confidence: 'high' | 'medium' | 'low' }> {
  const msgs: Anthropic.MessageParam[] = []
  if (params.conversationHistory?.length) {
    params.conversationHistory.slice(-6).forEach(m => msgs.push({ role: m.role, content: m.content }))
  }
  msgs.push({ role: 'user', content: `${params.senderName ? `From ${params.senderName}: ` : ''}${params.message}${params.customContext ? `\n\nContext: ${params.customContext}` : ''}` })

  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514', max_tokens: 350,
    system: getSystemPrompt(params.channel), messages: msgs,
  })
  const reply = res.content[0].type === 'text' ? res.content[0].text : ''
  const confidence = reply.length > 20 && !reply.includes("I'm not sure") ? 'high' : reply.length < 15 ? 'low' : 'medium'
  return { reply, confidence }
}

export async function generateBroadcast(params: {
  topic: string; audience: string; cta: string; tone?: string; channel?: string; maxWords?: number
}): Promise<string> {
  const settings = db.getSettings()
  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514', max_tokens: 400,
    messages: [{
      role: 'user',
      content: `Write a ${params.channel || 'WhatsApp'} broadcast for ${settings.name} coaching.

Topic: ${params.topic}
Audience: ${params.audience}
CTA: ${params.cta}
Tone: ${params.tone || 'warm, inspiring, action-oriented'}
Max: ${params.maxWords || 120} words

Rules: hook opener (not Hi/Hello), value-focused, single CTA, 1–2 emojis, sign "— ${settings.name} Team"
Output ONLY the message.`,
    }],
  })
  return res.content[0].type === 'text' ? res.content[0].text : ''
}

export async function generateFlowMessage(params: {
  purpose: string; channel: string; tone?: string
}): Promise<string> {
  const settings = db.getSettings()
  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514', max_tokens: 200,
    messages: [{
      role: 'user',
      content: `Write a single chat message for ${settings.name} automation flow.
Purpose: ${params.purpose}
Channel: ${params.channel}
Tone: ${params.tone || settings.aiTone}
Use {{first_name}} for personalization where natural.
Output ONLY the message text.`,
    }],
  })
  return res.content[0].type === 'text' ? res.content[0].text : ''
}

export async function suggestFlowNodes(params: {
  goal: string; channel: string
}): Promise<{ name: string; description: string; nodes: any[] }> {
  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514', max_tokens: 800,
    messages: [{
      role: 'user',
      content: `Suggest a chat automation flow for: "${params.goal}" on ${params.channel}.
Return ONLY valid JSON:
{"name":"Flow Name","description":"Brief description","nodes":[{"type":"trigger|message|condition|collect_input|tag|delay|end","data":{"label":"...","text":"...","keywords":[]}}]}
Node types: trigger, message, condition, collect_input, tag, delay, end`,
    }],
  })
  const text = res.content[0].type === 'text' ? res.content[0].text : '{}'
  try { return JSON.parse(text.replace(/```json|```/g, '').trim()) } catch { return { name: 'New Flow', description: '', nodes: [] } }
}

export async function analyzeContact(contact: any): Promise<string> {
  const res = await client.messages.create({
    model: 'claude-sonnet-4-20250514', max_tokens: 200,
    messages: [{
      role: 'user',
      content: `Analyze this lead for a coaching business and give a 2-sentence insight + recommended next action:
Name: ${contact.name}, Tags: ${contact.tags?.join(', ')}, Channel: ${contact.channel}, Interest: ${contact.customFields?.interest || 'unknown'}, Last seen: ${new Date(contact.lastSeen).toLocaleDateString()}`,
    }],
  })
  return res.content[0].type === 'text' ? res.content[0].text : ''
}
