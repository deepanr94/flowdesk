/**
 * Meta Graph API v19 — sends messages back to Instagram & Facebook DMs
 */

const META_API_VERSION = 'v19.0'
const META_BASE = `https://graph.facebook.com/${META_API_VERSION}`

// ─── Send Instagram DM ─────────────────────────────────────
export async function sendInstagramDM(
  recipientId: string,
  message: string,
  pageAccessToken: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const res = await fetch(`${META_BASE}/me/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${pageAccessToken}`,
      },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text: message },
        messaging_type: 'RESPONSE',
      }),
    })

    const data = await res.json() as { message_id?: string; error?: { message: string } }

    if (!res.ok) {
      console.error('[Meta] Instagram DM error:', data.error?.message)
      return { success: false, error: data.error?.message }
    }

    return { success: true, messageId: data.message_id }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('[Meta] Instagram DM fetch error:', msg)
    return { success: false, error: msg }
  }
}

// ─── Send Facebook Messenger DM ───────────────────────────
export async function sendFacebookDM(
  recipientId: string,
  message: string,
  pageAccessToken: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const res = await fetch(`${META_BASE}/me/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${pageAccessToken}`,
      },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text: message },
        messaging_type: 'RESPONSE',
      }),
    })

    const data = await res.json() as { message_id?: string; error?: { message: string } }

    if (!res.ok) {
      console.error('[Meta] Facebook DM error:', data.error?.message)
      return { success: false, error: data.error?.message }
    }

    return { success: true, messageId: data.message_id }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('[Meta] Facebook DM fetch error:', msg)
    return { success: false, error: msg }
  }
}

// ─── Reply to Facebook Comment ────────────────────────────
export async function replyToFacebookComment(
  commentId: string,
  message: string,
  pageAccessToken: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${META_BASE}/${commentId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${pageAccessToken}`,
      },
      body: JSON.stringify({ message }),
    })

    const data = await res.json() as { id?: string; error?: { message: string } }

    if (!res.ok) {
      console.error('[Meta] Comment reply error:', data.error?.message)
      return { success: false, error: data.error?.message }
    }

    return { success: true }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return { success: false, error: msg }
  }
}

// ─── Get User Profile ─────────────────────────────────────
export async function getInstagramUserProfile(
  userId: string,
  pageAccessToken: string
): Promise<{ name?: string; username?: string; error?: string }> {
  try {
    const res = await fetch(
      `${META_BASE}/${userId}?fields=name,username&access_token=${pageAccessToken}`
    )
    const data = await res.json() as { name?: string; username?: string; error?: { message: string } }
    if (!res.ok) return { error: data.error?.message }
    return { name: data.name, username: data.username }
  } catch {
    return { error: 'Profile fetch failed' }
  }
}
