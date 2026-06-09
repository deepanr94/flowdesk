// ─── Channels ────────────────────────────────────────────────
export type Channel = 'instagram' | 'facebook' | 'facebook_comment' | 'whatsapp' | 'email' | 'sms'

// ─── Flow Builder ─────────────────────────────────────────────
export type NodeType =
  | 'trigger' | 'message' | 'condition' | 'action'
  | 'delay' | 'ai_reply' | 'collect_input' | 'tag'
  | 'notify_team' | 'webhook' | 'jump' | 'end'

export interface FlowNode {
  id: string
  type: NodeType
  position: { x: number; y: number }
  data: Record<string, any>
  connections: string[] // next node IDs
}

export interface FlowTrigger {
  type: 'keyword' | 'comment_keyword' | 'story_reply' | 'dm_optin' | 'post_comment' | 'ad_click' | 'manual' | 'api' | 'schedule'
  keywords?: string[]
  matchType?: 'exact' | 'contains' | 'starts_with' | 'any'
  postId?: string
  schedule?: string
}

export interface Flow {
  id: string
  name: string
  description?: string
  channel: Channel
  trigger: FlowTrigger
  nodes: FlowNode[]
  status: 'active' | 'draft' | 'paused' | 'archived'
  stats: { sent: number; opened: number; clicked: number; converted: number; optedOut: number }
  createdAt: number
  updatedAt: number
  tags: string[]
}

// ─── Contacts ─────────────────────────────────────────────────
export type ContactStatus = 'active' | 'unsubscribed' | 'blocked'

export interface Contact {
  id: string
  name: string
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  instagramId?: string
  facebookId?: string
  whatsappPhone?: string
  channel: Channel
  tags: string[]
  customFields: Record<string, string>
  status: ContactStatus
  subscribed: boolean
  lastSeen: number
  createdAt: number
  flowHistory: { flowId: string; flowName: string; completedAt: number; status: string }[]
  notes?: string
  assignedTo?: string
  labels: string[]
  locale?: string
  timezone?: string
}

// ─── Conversations / Inbox ────────────────────────────────────
export type MessageDirection = 'inbound' | 'outbound'
export type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed' | 'pending'
export type ConversationStatus = 'open' | 'resolved' | 'snoozed' | 'bot'

export interface Message {
  id: string
  conversationId: string
  direction: MessageDirection
  content: string
  type: 'text' | 'image' | 'video' | 'audio' | 'document' | 'template' | 'interactive'
  status: MessageStatus
  timestamp: number
  sentBy?: 'bot' | 'agent' | 'system'
  agentName?: string
  aiGenerated?: boolean
  metadata?: Record<string, any>
}

export interface Conversation {
  id: string
  contactId: string
  contact: Contact
  channel: Channel
  status: ConversationStatus
  assignedTo?: string
  messages: Message[]
  lastMessage?: Message
  unreadCount: number
  tags: string[]
  createdAt: number
  updatedAt: number
  botActive: boolean
  priority: 'low' | 'normal' | 'high' | 'urgent'
}

// ─── Broadcasts ───────────────────────────────────────────────
export type BroadcastStatus = 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed' | 'paused'

export interface Broadcast {
  id: string
  name: string
  channel: Channel
  message: string
  templateName?: string
  mediaUrl?: string
  audience: {
    type: 'all' | 'segment' | 'tag' | 'custom'
    tags?: string[]
    filters?: Record<string, any>
    contactIds?: string[]
    totalContacts: number
  }
  status: BroadcastStatus
  scheduledAt?: number
  sentAt?: number
  stats: { total: number; sent: number; delivered: number; read: number; clicked: number; failed: number; optedOut: number }
  createdAt: number
  aiGenerated?: boolean
  abTest?: { variantA: string; variantB: string; splitPercent: number }
}

// ─── Templates ────────────────────────────────────────────────
export interface Template {
  id: string
  name: string
  channel: Channel | 'all'
  category: 'greeting' | 'follow_up' | 'promotion' | 'support' | 'notification' | 'custom'
  content: string
  variables: string[]
  buttons?: { type: 'url' | 'phone' | 'reply'; label: string; value: string }[]
  language: string
  status: 'approved' | 'pending' | 'rejected' | 'draft'
  usageCount: number
  createdAt: number
}

// ─── Analytics ────────────────────────────────────────────────
export interface AnalyticsData {
  period: string
  messages: { sent: number; received: number; automated: number }
  contacts: { total: number; new: number; active: number; unsubscribed: number }
  flows: { triggered: number; completed: number; dropoffRate: number }
  broadcasts: { sent: number; openRate: number; clickRate: number; conversionRate: number }
  channels: Record<Channel, { messages: number; contacts: number }>
  revenue?: { attributed: number; currency: string }
}

// ─── Settings / Workspace ─────────────────────────────────────
export interface WorkspaceSettings {
  name: string
  logo?: string
  timezone: string
  businessHours: { start: string; end: string; days: number[] }
  defaultChannel: Channel
  autoReplyEnabled: boolean
  humanHandoffEnabled: boolean
  humanHandoffKeyword: string
  aiEnabled: boolean
  aiTone: string
  brandVoice: string
  integrations: {
    instagram: { connected: boolean; accountId?: string; pageAccessToken?: string }
    facebook: { connected: boolean; pageId?: string; pageAccessToken?: string }
    whatsapp: { connected: boolean; phoneNumberId?: string; accessToken?: string }
    aisensy: { connected: boolean; apiKey?: string; username?: string }
  }
}

// ─── Billing ──────────────────────────────────────────────────
export interface Plan {
  id: string
  name: string
  price: number
  currency: string
  interval: 'monthly' | 'yearly'
  limits: {
    contacts: number
    broadcasts: number
    flows: number
    messages: number
    teamMembers: number
    channels: number
  }
  features: string[]
}
