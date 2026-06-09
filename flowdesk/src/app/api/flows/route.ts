import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/store'
import { suggestFlowNodes, generateFlowMessage } from '@/lib/ai'
import { v4 as uuid } from 'uuid'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const flows = db.getFlows({ status: searchParams.get('status') || undefined, channel: searchParams.get('channel') || undefined })
  return NextResponse.json(flows)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { action } = body

  if (action === 'create') {
    const flow = db.saveFlow({
      id: uuid(), stats: { sent: 0, opened: 0, clicked: 0, converted: 0, optedOut: 0 },
      createdAt: Date.now(), updatedAt: Date.now(), tags: [], nodes: [],
      trigger: { type: 'keyword', keywords: [], matchType: 'contains' },
      status: 'draft', ...body.flow,
    })
    return NextResponse.json(flow)
  }

  if (action === 'update') {
    const existing = db.getFlow(body.id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const updated = db.saveFlow({ ...existing, ...body.updates, updatedAt: Date.now() })
    return NextResponse.json(updated)
  }

  if (action === 'duplicate') {
    const existing = db.getFlow(body.id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const copy = db.saveFlow({ ...existing, id: uuid(), name: `${existing.name} (Copy)`, status: 'draft', stats: { sent: 0, opened: 0, clicked: 0, converted: 0, optedOut: 0 }, createdAt: Date.now(), updatedAt: Date.now() })
    return NextResponse.json(copy)
  }

  if (action === 'delete') { db.deleteFlow(body.id); return NextResponse.json({ success: true }) }

  if (action === 'toggle_status') {
    const flow = db.getFlow(body.id)
    if (!flow) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const newStatus = flow.status === 'active' ? 'paused' : 'active'
    return NextResponse.json(db.saveFlow({ ...flow, status: newStatus, updatedAt: Date.now() }))
  }

  if (action === 'ai_suggest') {
    const suggestion = await suggestFlowNodes({ goal: body.goal, channel: body.channel })
    return NextResponse.json(suggestion)
  }

  if (action === 'ai_message') {
    const message = await generateFlowMessage({ purpose: body.purpose, channel: body.channel })
    return NextResponse.json({ message })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
