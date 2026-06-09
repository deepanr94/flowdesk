import { NextRequest, NextResponse } from 'next/server'
import { generateReply } from '@/lib/ai'
import { sendInstagramDM, sendFacebookDM, getInstagramUserProfile } from '@/lib/meta-api'

// Webhook verification
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  if (
    searchParams.get('hub.mode') === 'subscribe' &&
    searchParams.get('hub.verify_token') === process.env.META_VERIFY_TOKEN
  ) {
    console.log('[Webhook] Verified ✅')
    return new NextResponse(searchParams.get('hub.challenge'), { status: 200 })
  }
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

// Receive and auto-reply to DMs
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const pageToken = process.env.META_PAGE_ACCESS_TOKEN!
    const isInstagram = body.object === 'instagram'
    const channel = isInstagram ? 'instagram' : 'facebook'

    for (const entry of body.entry || []) {
      // Instagram & Facebook DMs
      for (const event of entry.messaging || []) {
        if (!event.message || event.message.is_echo) continue

        const senderId = event.sender.id as string
        const text = (event.message.text || '') as string
        if (!text.trim()) continue

        console.log(`[${channel}] New DM from ${senderId}: "${text.slice(0, 60)}"`)

        // Get sender name for personalisation
        let senderName: string | undefined
        try {
          const profile = await getInstagramUserProfile(senderId, pageToken)
          senderName = profile.name || profile.username
        } catch { /* ignore */ }

        // Generate AI reply
        const { reply } = await generateReply({
          message: text,
          senderName,
          channel,
        })

        console.log(`[${channel}] Sending reply: "${reply.slice(0, 60)}"`)

        // Send the reply back to the user
        if (isInstagram) {
          const result = await sendInstagramDM(senderId, reply, pageToken)
          if (!result.success) console.error('[Instagram] Send failed:', result.error)
          else console.log('[Instagram] ✅ Sent, message_id:', result.messageId)
        } else {
          const result = await sendFacebookDM(senderId, reply, pageToken)
          if (!result.success) console.error('[Facebook] Send failed:', result.error)
          else console.log('[Facebook] ✅ Sent, message_id:', result.messageId)
        }
      }

      // Facebook page feed comments
      for (const change of entry.changes || []) {
        if (change.field !== 'feed') continue
        const val = change.value
        if (val?.item === 'comment' && val?.verb === 'add' && !val?.from?.id?.includes('page')) {
          console.log('[Facebook Comment]', val.message?.slice(0, 60))
        }
      }
    }

    return NextResponse.json({ status: 'ok' })
  } catch (err) {
    console.error('[Webhook] Error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
