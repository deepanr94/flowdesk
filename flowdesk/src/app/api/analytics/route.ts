import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/store'
import { generateReply, analyzeContact } from '@/lib/ai'
import { v4 as uuid } from 'uuid'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')

  if (type === 'analytics') return NextResponse.json(db.getAnalytics())
  if (type === 'settings') return NextResponse.json(db.getSettings())
  if (type === 'templates') return NextResponse.json(db.getTemplates(searchParams.get('channel') || undefined))
  if (type === 'conversations') {
    const convs = db.getConversations({ status: searchParams.get('status') || undefined, channel: searchParams.get('channel') || undefined })
    return NextResponse.json(convs)
  }
  return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { action } = body

  if (action === 'ai_reply') {
    const result = await generateReply({ message: body.message, senderName: body.senderName, channel: body.channel, conversationHistory: body.history })
    return NextResponse.json(result)
  }

  if (action === 'ai_analyze_contact') {
    const insight = await analyzeContact(body.contact)
    return NextResponse.json({ insight })
  }

  if (action === 'send_message') {
    const { conversationId, content, sentBy, agentName } = body
    const msg = { id: uuid(), conversationId, direction: 'outbound' as const, content, type: 'text' as const, status: 'sent' as const, timestamp: Date.now(), sentBy, agentName }
    db.addMessage(conversationId, msg)
    const conv = db.getConversation(conversationId)
    if (conv) { db.saveConversation({ ...conv, status: 'open', unreadCount: 0 }) }
    return NextResponse.json(msg)
  }

  if (action === 'update_conversation') {
    const conv = db.getConversation(body.id)
    if (!conv) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(db.saveConversation({ ...conv, ...body.updates }))
  }

  if (action === 'update_settings') {
    return NextResponse.json(db.updateSettings(body.settings))
  }

  if (action === 'save_template') {
    const template = db.saveTemplate({ id: body.template.id || uuid(), usageCount: 0, createdAt: Date.now(), ...body.template })
    return NextResponse.json(template)
  }

  if (action === 'delete_template') {
    db.deleteTemplate(body.id)
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
