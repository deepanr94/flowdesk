import type { Flow, Contact, Conversation, Message, Broadcast, Template, WorkspaceSettings, AnalyticsData } from '@/types'

// ─── Seed Data ────────────────────────────────────────────────
const seedContacts: Contact[] = [
  { id: 'c1', name: 'Priya Sharma', firstName: 'Priya', lastName: 'Sharma', phone: '919876543210', whatsappPhone: '919876543210', instagramId: 'priya_sharma_ig', channel: 'instagram', tags: ['lead', 'webinar'], customFields: { city: 'Mumbai', interest: 'Money Yoga' }, status: 'active', subscribed: true, lastSeen: Date.now() - 120000, createdAt: Date.now() - 86400000 * 5, flowHistory: [{ flowId: 'f1', flowName: 'Welcome Flow', completedAt: Date.now() - 86400000, status: 'completed' }], labels: ['hot-lead'], locale: 'en_IN', timezone: 'Asia/Kolkata' },
  { id: 'c2', name: 'Rajesh Kumar', firstName: 'Rajesh', lastName: 'Kumar', phone: '918876543210', whatsappPhone: '918876543210', channel: 'whatsapp', tags: ['customer', 'premium'], customFields: { city: 'Delhi', program: 'Lifewheel Pro' }, status: 'active', subscribed: true, lastSeen: Date.now() - 3600000, createdAt: Date.now() - 86400000 * 12, flowHistory: [], labels: ['customer'], locale: 'en_IN', timezone: 'Asia/Kolkata' },
  { id: 'c3', name: 'Anita Nair', firstName: 'Anita', lastName: 'Nair', email: 'anita@example.com', facebookId: 'fb_anita_003', channel: 'facebook', tags: ['lead'], customFields: { city: 'Bangalore', source: 'fb_ad' }, status: 'active', subscribed: true, lastSeen: Date.now() - 7200000, createdAt: Date.now() - 86400000 * 2, flowHistory: [], labels: [], locale: 'en_IN', timezone: 'Asia/Kolkata' },
  { id: 'c4', name: 'Deepa Krishnan', firstName: 'Deepa', lastName: 'Krishnan', instagramId: 'deepa_k_ig', channel: 'instagram', tags: ['lead', 'cold'], customFields: { interest: 'Meditation' }, status: 'active', subscribed: true, lastSeen: Date.now() - 86400000, createdAt: Date.now() - 86400000 * 20, flowHistory: [], labels: [], locale: 'en_IN', timezone: 'Asia/Kolkata' },
  { id: 'c5', name: 'Suresh Menon', firstName: 'Suresh', phone: '917766554433', whatsappPhone: '917766554433', channel: 'whatsapp', tags: ['prospect'], customFields: { city: 'Chennai' }, status: 'active', subscribed: true, lastSeen: Date.now() - 43200000, createdAt: Date.now() - 86400000 * 8, flowHistory: [], labels: [], locale: 'en_IN', timezone: 'Asia/Kolkata' },
  { id: 'c6', name: 'Kavya Reddy', firstName: 'Kavya', instagramId: 'kavya_r', channel: 'instagram', tags: ['lead', 'webinar'], customFields: { interest: 'Wealth Mindset' }, status: 'active', subscribed: false, lastSeen: Date.now() - 172800000, createdAt: Date.now() - 86400000 * 30, flowHistory: [], labels: ['cold'], locale: 'en_IN', timezone: 'Asia/Kolkata' },
]

const seedMessages: Message[] = [
  { id: 'm1', conversationId: 'conv1', direction: 'inbound', content: 'Hi! I saw your post about Money Yoga. What is this program about?', type: 'text', status: 'read', timestamp: Date.now() - 300000, sentBy: undefined },
  { id: 'm2', conversationId: 'conv1', direction: 'outbound', content: 'Hello Priya! 🙏 Thank you for reaching out about our Money Yoga program! It\'s a transformative 21-day journey that helps you heal your relationship with money and abundance. Would you like to know more?', type: 'text', status: 'delivered', timestamp: Date.now() - 290000, sentBy: 'bot', aiGenerated: true },
  { id: 'm3', conversationId: 'conv1', direction: 'inbound', content: 'Yes please! What are the fees?', type: 'text', status: 'read', timestamp: Date.now() - 280000 },
  { id: 'm4', conversationId: 'conv2', direction: 'inbound', content: 'When is your next live session on wealth mindset?', type: 'text', status: 'delivered', timestamp: Date.now() - 1800000 },
  { id: 'm5', conversationId: 'conv3', direction: 'inbound', content: 'Interested in the coaching. What are the fees and duration?', type: 'text', status: 'read', timestamp: Date.now() - 3600000 },
  { id: 'm6', conversationId: 'conv3', direction: 'outbound', content: 'Hi Anita! Our flagship program runs for 12 weeks with weekly live sessions, daily practices, and a private community. Investment starts at ₹15,000. Shall I send you the complete details?', type: 'text', status: 'read', timestamp: Date.now() - 3500000, sentBy: 'agent', agentName: 'Gopal' },
]

const seedConversations: Conversation[] = [
  { id: 'conv1', contactId: 'c1', contact: seedContacts[0], channel: 'instagram', status: 'open', messages: seedMessages.filter(m => m.conversationId === 'conv1'), lastMessage: seedMessages[2], unreadCount: 1, tags: ['lead'], createdAt: Date.now() - 300000, updatedAt: Date.now() - 280000, botActive: true, priority: 'high', assignedTo: 'Gopal' },
  { id: 'conv2', contactId: 'c2', contact: seedContacts[1], channel: 'whatsapp', status: 'open', messages: seedMessages.filter(m => m.conversationId === 'conv2'), lastMessage: seedMessages[3], unreadCount: 1, tags: [], createdAt: Date.now() - 1800000, updatedAt: Date.now() - 1800000, botActive: false, priority: 'normal' },
  { id: 'conv3', contactId: 'c3', contact: seedContacts[2], channel: 'facebook', status: 'resolved', messages: seedMessages.filter(m => m.conversationId === 'conv3'), lastMessage: seedMessages[5], unreadCount: 0, tags: ['qualified'], createdAt: Date.now() - 86400000, updatedAt: Date.now() - 3500000, botActive: false, priority: 'normal', assignedTo: 'Gopal' },
]

const seedFlows: Flow[] = [
  { id: 'f1', name: 'Welcome New DM', description: 'Greets anyone who DMs for the first time', channel: 'instagram', trigger: { type: 'dm_optin', matchType: 'any' }, nodes: [ { id: 'n1', type: 'trigger', position: { x: 100, y: 100 }, data: { label: 'New DM Received' }, connections: ['n2'] }, { id: 'n2', type: 'message', position: { x: 100, y: 220 }, data: { text: 'Hi {{first_name}}! 👋 Welcome to Lifewheel. How can we support your journey today?' }, connections: ['n3'] }, { id: 'n3', type: 'condition', position: { x: 100, y: 360 }, data: { condition: 'keyword_match', keywords: ['program', 'course', 'fee', 'price'] }, connections: ['n4', 'n5'] }, { id: 'n4', type: 'message', position: { x: 280, y: 480 }, data: { text: 'Our flagship program is a 12-week transformative journey. Investment starts at ₹15,000. Would you like to book a free discovery call? 📞' }, connections: ['n6'] }, { id: 'n5', type: 'ai_reply', position: { x: -80, y: 480 }, data: { prompt: 'Answer their question warmly in Lifewheel coaching voice' }, connections: ['n6'] }, { id: 'n6', type: 'tag', position: { x: 100, y: 620 }, data: { tags: ['engaged'] }, connections: [] } ], status: 'active', stats: { sent: 234, opened: 198, clicked: 89, converted: 32, optedOut: 4 }, createdAt: Date.now() - 86400000 * 30, updatedAt: Date.now() - 86400000 * 2, tags: ['welcome', 'instagram'] },
  { id: 'f2', name: 'Comment to DM — Money Yoga', description: 'When someone comments "interested" → sends DM', channel: 'instagram', trigger: { type: 'comment_keyword', keywords: ['interested', 'details', 'how', 'join'], matchType: 'contains' }, nodes: [ { id: 'n1', type: 'trigger', position: { x: 100, y: 100 }, data: { label: 'Comment Keyword Match' }, connections: ['n2'] }, { id: 'n2', type: 'message', position: { x: 100, y: 220 }, data: { text: 'Hey {{first_name}}! Thanks for your comment 😊 I\'ve sent you a DM with all the details about Money Yoga!' }, connections: ['n3'] }, { id: 'n3', type: 'message', position: { x: 100, y: 360 }, data: { text: 'Hi! Saw you\'re interested in Money Yoga 🌱\n\nIt\'s our 21-day program to transform your relationship with money and abundance.\n\nWant me to send you the full program details?' }, connections: ['n4'] }, { id: 'n4', type: 'collect_input', position: { x: 100, y: 500 }, data: { question: 'Reply YES to get details or NO to opt out', fieldName: 'money_yoga_interest', buttons: ['YES ✅', 'Not now'] }, connections: ['n5'] }, { id: 'n5', type: 'condition', position: { x: 100, y: 640 }, data: { condition: 'input_equals', value: 'YES ✅' }, connections: ['n6', 'n7'] }, { id: 'n6', type: 'message', position: { x: 250, y: 760 }, data: { text: '🎉 Amazing! Here\'s everything about Money Yoga:\n\n✅ 21 daily audio lessons\n✅ Live weekly group calls\n✅ Private community\n✅ Abundance journal\n\nInvestment: ₹4,999\nLink: lifewheel.in/money-yoga' }, connections: ['n8'] }, { id: 'n7', type: 'tag', position: { x: -50, y: 760 }, data: { tags: ['not-interested'] }, connections: [] }, { id: 'n8', type: 'tag', position: { x: 250, y: 880 }, data: { tags: ['money-yoga-lead', 'hot-lead'] }, connections: [] } ], status: 'active', stats: { sent: 567, opened: 489, clicked: 203, converted: 78, optedOut: 12 }, createdAt: Date.now() - 86400000 * 20, updatedAt: Date.now() - 86400000, tags: ['comment-to-dm', 'money-yoga'] },
  { id: 'f3', name: 'WhatsApp Opt-in Welcome', description: 'Welcome sequence for new WhatsApp subscribers', channel: 'whatsapp', trigger: { type: 'keyword', keywords: ['hi', 'hello', 'start', 'subscribe'], matchType: 'contains' }, nodes: [ { id: 'n1', type: 'trigger', position: { x: 100, y: 100 }, data: { label: 'Keyword Trigger' }, connections: ['n2'] }, { id: 'n2', type: 'message', position: { x: 100, y: 220 }, data: { text: 'Namaste {{first_name}}! 🙏\n\nWelcome to Lifewheel — your journey to a life of purpose, abundance & wellbeing starts here.\n\nWhat brings you to us today?' }, connections: ['n3'] }, { id: 'n3', type: 'collect_input', position: { x: 100, y: 360 }, data: { question: 'Choose what resonates:', fieldName: 'interest', buttons: ['💰 Money & Abundance', '🧘 Wellness & Peace', '🎯 Purpose & Career', '💑 Relationships'] }, connections: ['n4'] }, { id: 'n4', type: 'tag', position: { x: 100, y: 500 }, data: { tags: ['whatsapp-subscriber'] }, connections: ['n5'] }, { id: 'n5', type: 'delay', position: { x: 100, y: 620 }, data: { delay: 86400, unit: 'seconds', label: 'Wait 1 day' }, connections: ['n6'] }, { id: 'n6', type: 'message', position: { x: 100, y: 740 }, data: { text: 'Hi {{first_name}} 👋 Just checking in — did you get a chance to explore our programs? I\'d love to help you find the perfect fit! — Lifewheel Team' }, connections: [] } ], status: 'draft', stats: { sent: 0, opened: 0, clicked: 0, converted: 0, optedOut: 0 }, createdAt: Date.now() - 86400000 * 3, updatedAt: Date.now() - 3600000, tags: ['whatsapp', 'onboarding'] },
]

const seedBroadcasts: Broadcast[] = [
  { id: 'b1', name: 'Money Yoga Launch — Week 2', channel: 'whatsapp', message: '🌟 Week 2 of Money Yoga starts Monday!\n\nIf you\'ve been thinking about joining — this is your moment.\n\n✨ 21 days. One decision. A completely new relationship with money.\n\nSpots filling fast → lifewheel.in/money-yoga\n\n— Lifewheel Team', audience: { type: 'tag', tags: ['lead', 'webinar'], totalContacts: 342 }, status: 'sent', sentAt: Date.now() - 86400000 * 2, stats: { total: 342, sent: 342, delivered: 318, read: 287, clicked: 94, failed: 24, optedOut: 3 }, createdAt: Date.now() - 86400000 * 3, aiGenerated: true },
  { id: 'b2', name: 'Free Webinar — Wealth Mindset', channel: 'instagram', message: '🎯 FREE Live Webinar this Saturday!\n\n"The 3 Wealth Blocks Keeping You Stuck"\n\n📅 Saturday, 6 PM IST\n🎁 Free for first 100 registrations\n\nRegister: lifewheel.in/webinar\n\nSee you there! 🙏', audience: { type: 'all', totalContacts: 890 }, status: 'scheduled', scheduledAt: Date.now() + 86400000 * 2, stats: { total: 890, sent: 0, delivered: 0, read: 0, clicked: 0, failed: 0, optedOut: 0 }, createdAt: Date.now() - 86400000 },
]

const seedTemplates: Template[] = [
  { id: 't1', name: 'Welcome Message', channel: 'all', category: 'greeting', content: 'Namaste {{first_name}}! 🙏 Welcome to Lifewheel. We\'re so glad you\'re here. How can we support your journey today?', variables: ['first_name'], language: 'en', status: 'approved', usageCount: 234, createdAt: Date.now() - 86400000 * 60 },
  { id: 't2', name: 'Program Inquiry Reply', channel: 'all', category: 'follow_up', content: 'Thank you for your interest in our programs! 🌱 We have several transformative journeys designed for different goals. Could you share what you\'re looking to achieve? This helps us guide you to the perfect path. — Lifewheel Team', variables: [], language: 'en', status: 'approved', usageCount: 189, createdAt: Date.now() - 86400000 * 45 },
  { id: 't3', name: 'Money Yoga CTA', channel: 'whatsapp', category: 'promotion', content: '💰 Ready to transform your relationship with money?\n\nMoney Yoga Everyday is now open for enrollment!\n\n✅ 21-day program\n✅ Live sessions\n✅ Private community\n\nInvestment: ₹4,999\nJoin now: {{program_link}}\n\n— Lifewheel Team', variables: ['program_link'], language: 'en', status: 'approved', usageCount: 67, createdAt: Date.now() - 86400000 * 15 },
  { id: 't4', name: 'Human Handoff', channel: 'all', category: 'support', content: 'I\'m connecting you with our team right now! 🙏 A Lifewheel coach will be with you shortly. In the meantime, feel free to share more about what you\'re looking for.', variables: [], language: 'en', status: 'approved', usageCount: 45, createdAt: Date.now() - 86400000 * 30 },
  { id: 't5', name: 'Re-engagement', channel: 'whatsapp', category: 'follow_up', content: 'Hi {{first_name}} 👋\n\nWe miss you at Lifewheel! It\'s been a while since we last connected.\n\nWe\'ve been creating so much new content on {{topic}} — would love to share it with you.\n\nReply YES to stay connected or STOP to unsubscribe.', variables: ['first_name', 'topic'], language: 'en', status: 'approved', usageCount: 28, createdAt: Date.now() - 86400000 * 10 },
]

const seedSettings: WorkspaceSettings = {
  name: 'Lifewheel',
  timezone: 'Asia/Kolkata',
  businessHours: { start: '09:00', end: '21:00', days: [1, 2, 3, 4, 5, 6] },
  defaultChannel: 'whatsapp',
  autoReplyEnabled: true,
  humanHandoffEnabled: true,
  humanHandoffKeyword: 'human',
  aiEnabled: true,
  aiTone: 'warm, professional, coaching-oriented',
  brandVoice: 'Lifewheel is a wellness and personal development coaching platform. We speak with warmth, wisdom, and genuine care. We guide people toward abundance, purpose, and wellbeing.',
  integrations: {
    instagram: { connected: false },
    facebook: { connected: false },
    whatsapp: { connected: false },
    aisensy: { connected: false },
  },
}

// ─── In-Memory Store ──────────────────────────────────────────
const store = {
  contacts: new Map<string, Contact>(seedContacts.map(c => [c.id, c])),
  conversations: new Map<string, Conversation>(seedConversations.map(c => [c.id, c])),
  flows: new Map<string, Flow>(seedFlows.map(f => [f.id, f])),
  broadcasts: new Map<string, Broadcast>(seedBroadcasts.map(b => [b.id, b])),
  templates: new Map<string, Template>(seedTemplates.map(t => [t.id, t])),
  settings: { ...seedSettings },
}

export const db = {
  // Contacts
  getContacts: (filters?: { tag?: string; channel?: string; status?: string; search?: string }) => {
    let list = Array.from(store.contacts.values())
    if (filters?.tag) list = list.filter(c => c.tags.includes(filters.tag!))
    if (filters?.channel) list = list.filter(c => c.channel === filters.channel)
    if (filters?.status) list = list.filter(c => c.status === filters.status)
    if (filters?.search) {
      const q = filters.search.toLowerCase()
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.phone?.includes(q) || c.email?.toLowerCase().includes(q))
    }
    return list.sort((a, b) => b.lastSeen - a.lastSeen)
  },
  getContact: (id: string) => store.contacts.get(id),
  saveContact: (c: Contact) => { store.contacts.set(c.id, c); return c },
  deleteContact: (id: string) => store.contacts.delete(id),
  getContactStats: () => {
    const all = Array.from(store.contacts.values())
    return { total: all.length, active: all.filter(c => c.status === 'active').length, subscribed: all.filter(c => c.subscribed).length, new: all.filter(c => c.createdAt > Date.now() - 86400000 * 7).length }
  },

  // Conversations
  getConversations: (filters?: { status?: string; channel?: string; assignedTo?: string }) => {
    let list = Array.from(store.conversations.values())
    if (filters?.status) list = list.filter(c => c.status === filters.status)
    if (filters?.channel) list = list.filter(c => c.channel === filters.channel)
    if (filters?.assignedTo) list = list.filter(c => c.assignedTo === filters.assignedTo)
    return list.sort((a, b) => b.updatedAt - a.updatedAt)
  },
  getConversation: (id: string) => store.conversations.get(id),
  saveConversation: (c: Conversation) => { store.conversations.set(c.id, c); return c },
  addMessage: (convId: string, msg: Message) => {
    const conv = store.conversations.get(convId)
    if (conv) {
      conv.messages.push(msg)
      conv.lastMessage = msg
      conv.updatedAt = Date.now()
      if (msg.direction === 'inbound') conv.unreadCount++
      store.conversations.set(convId, conv)
    }
    return msg
  },

  // Flows
  getFlows: (filters?: { status?: string; channel?: string }) => {
    let list = Array.from(store.flows.values())
    if (filters?.status) list = list.filter(f => f.status === filters.status)
    if (filters?.channel) list = list.filter(f => f.channel === filters.channel)
    return list.sort((a, b) => b.updatedAt - a.updatedAt)
  },
  getFlow: (id: string) => store.flows.get(id),
  saveFlow: (f: Flow) => { store.flows.set(f.id, f); return f },
  deleteFlow: (id: string) => store.flows.delete(id),

  // Broadcasts
  getBroadcasts: () => Array.from(store.broadcasts.values()).sort((a, b) => b.createdAt - a.createdAt),
  getBroadcast: (id: string) => store.broadcasts.get(id),
  saveBroadcast: (b: Broadcast) => { store.broadcasts.set(b.id, b); return b },

  // Templates
  getTemplates: (channel?: string) => {
    let list = Array.from(store.templates.values())
    if (channel && channel !== 'all') list = list.filter(t => t.channel === 'all' || t.channel === channel)
    return list.sort((a, b) => b.usageCount - a.usageCount)
  },
  getTemplate: (id: string) => store.templates.get(id),
  saveTemplate: (t: Template) => { store.templates.set(t.id, t); return t },
  deleteTemplate: (id: string) => store.templates.delete(id),

  // Settings
  getSettings: () => store.settings,
  updateSettings: (updates: Partial<WorkspaceSettings>) => { store.settings = { ...store.settings, ...updates }; return store.settings },

  // Analytics
  getAnalytics: (): AnalyticsData => ({
    period: '7d',
    messages: { sent: 1847, received: 923, automated: 1456 },
    contacts: { total: store.contacts.size, new: 47, active: 189, unsubscribed: 12 },
    flows: { triggered: 567, completed: 489, dropoffRate: 13.8 },
    broadcasts: { sent: 4, openRate: 84.2, clickRate: 27.5, conversionRate: 9.4 },
    channels: { instagram: { messages: 634, contacts: 289 }, facebook: { messages: 245, contacts: 134 }, whatsapp: { messages: 968, contacts: 412 }, facebook_comment: { messages: 0, contacts: 0 }, email: { messages: 0, contacts: 0 }, sms: { messages: 0, contacts: 0 } },
    revenue: { attributed: 284500, currency: 'INR' },
  }),
}
