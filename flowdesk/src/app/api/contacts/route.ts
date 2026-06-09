import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/store'
import { v4 as uuid } from 'uuid'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const filters = { tag: searchParams.get('tag') || undefined, channel: searchParams.get('channel') || undefined, status: searchParams.get('status') || undefined, search: searchParams.get('search') || undefined }
  const contacts = db.getContacts(filters)
  const stats = db.getContactStats()
  return NextResponse.json({ contacts, stats })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { action } = body
  if (action === 'create') {
    const contact = db.saveContact({ id: uuid(), tags: [], customFields: {}, labels: [], flowHistory: [], status: 'active', subscribed: true, createdAt: Date.now(), lastSeen: Date.now(), ...body.contact })
    return NextResponse.json(contact)
  }
  if (action === 'update') {
    const existing = db.getContact(body.id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const updated = db.saveContact({ ...existing, ...body.updates })
    return NextResponse.json(updated)
  }
  if (action === 'delete') {
    db.deleteContact(body.id)
    return NextResponse.json({ success: true })
  }
  if (action === 'tag') {
    const contact = db.getContact(body.id)
    if (!contact) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const tags = Array.from(new Set([...contact.tags, ...body.tags]))
    return NextResponse.json(db.saveContact({ ...contact, tags }))
  }
  if (action === 'bulk_tag') {
    const updated = body.contactIds.map((id: string) => {
      const c = db.getContact(id)
      if (!c) return null
      return db.saveContact({ ...c, tags: Array.from(new Set([...c.tags, ...body.tags])) })
    }).filter(Boolean)
    return NextResponse.json({ updated: updated.length })
  }
  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
