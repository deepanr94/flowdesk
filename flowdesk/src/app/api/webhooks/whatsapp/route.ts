import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  if (searchParams.get('hub.mode') === 'subscribe' && searchParams.get('hub.verify_token') === process.env.WABA_VERIFY_TOKEN) {
    return new NextResponse(searchParams.get('hub.challenge'), { status: 200 })
  }
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const msgs = body?.entry?.[0]?.changes?.[0]?.value?.messages || []
    for (const msg of msgs) {
      console.log(`[WhatsApp] From ${msg.from}: ${msg.text?.body}`)
    }
    return NextResponse.json({ status: 'ok' })
  } catch (e) { return NextResponse.json({ error: 'Error' }, { status: 500 }) }
}
