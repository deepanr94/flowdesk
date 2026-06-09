import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/store'
import { generateBroadcast } from '@/lib/ai'
import { v4 as uuid } from 'uuid'

export async function GET() {
  return NextResponse.json(db.getBroadcasts())
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { action } = body

  if (action === 'create') {
    const broadcast = db.saveBroadcast({
      id: uuid(), status: 'draft',
      stats: { total: 0, sent: 0, delivered: 0, read: 0, clicked: 0, failed: 0, optedOut: 0 },
      createdAt: Date.now(), ...body.broadcast,
    })
    return NextResponse.json(broadcast)
  }

  if (action === 'update') {
    const existing = db.getBroadcast(body.id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(db.saveBroadcast({ ...existing, ...body.updates }))
  }

  if (action === 'send') {
    const broadcast = db.getBroadcast(body.id)
    if (!broadcast) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    // Simulate send
    const contacts = db.getContacts()
    const total = broadcast.audience.type === 'all' ? contacts.length : broadcast.audience.totalContacts
    const updated = db.saveBroadcast({
      ...broadcast, status: 'sent', sentAt: Date.now(),
      stats: { total, sent: total, delivered: Math.floor(total * 0.94), read: Math.floor(total * 0.83), clicked: Math.floor(total * 0.28), failed: Math.floor(total * 0.06), optedOut: Math.floor(total * 0.01) },
    })
    return NextResponse.json(updated)
  }

  if (action === 'schedule') {
    const broadcast = db.getBroadcast(body.id)
    if (!broadcast) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(db.saveBroadcast({ ...broadcast, status: 'scheduled', scheduledAt: body.scheduledAt }))
  }

  if (action === 'ai_generate') {
    const message = await generateBroadcast({ topic: body.topic, audience: body.audience, cta: body.cta, tone: body.tone, channel: body.channel })
    return NextResponse.json({ message })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
