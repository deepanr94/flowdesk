# FlowDesk — ManyChat-Inspired Chat Automation SaaS

A full-stack Next.js SaaS platform for Instagram, Facebook & WhatsApp automation — powered by Claude AI.

## Features

| Module | What it does |
|---|---|
| **Flow Builder** | Visual node-based automation editor — triggers, messages, conditions, AI replies, delays, tags |
| **Unified Inbox** | All Instagram + Facebook + WhatsApp conversations in one place with AI-powered replies |
| **Broadcasts** | Send bulk messages to all contacts or segments, AI message generator |
| **Contacts** | Full CRM — tags, custom fields, bulk ops, AI contact insights |
| **Templates** | Reusable message templates with AI content generation |
| **Analytics** | Full metrics — messages, flows, broadcasts, channel breakdown, revenue attribution |
| **Settings** | Workspace config, channel integrations, AI brand voice, billing, webhook endpoints |

## Quick Start (Local)

```bash
# 1. Clone / enter directory
cd flowdesk

# 2. Install dependencies
npm install

# 3. Copy env file and fill in values
cp .env.example .env.local

# 4. Add your Anthropic API key (minimum required)
# ANTHROPIC_API_KEY=sk-ant-...

# 5. Run dev server
npm run dev

# Open http://localhost:3000
```

## Deploy to Vercel (Production)

### Option A — Vercel CLI (fastest, ~3 minutes)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy from project folder
cd flowdesk
vercel

# Follow prompts:
# - Set up and deploy? Y
# - Which scope? (your account)
# - Link to existing project? N
# - Project name: flowdesk (or your name)
# - Directory: ./
# - Override settings? N

# Add environment variables
vercel env add ANTHROPIC_API_KEY
vercel env add META_VERIFY_TOKEN
vercel env add WABA_VERIFY_TOKEN
vercel env add NEXT_PUBLIC_APP_URL

# Deploy to production
vercel --prod
```

### Option B — GitHub + Vercel (auto-deploy on push)

```bash
# 1. Create GitHub repo
git init
git add .
git commit -m "Initial FlowDesk commit"
gh repo create flowdesk --private --push --source=.

# 2. Go to vercel.com → New Project → Import from GitHub
# 3. Select your flowdesk repo
# 4. Add all env vars from .env.example in Vercel dashboard
# 5. Deploy → every git push to main auto-deploys
```

### Add Custom Domain

```bash
# In Vercel dashboard:
# Project → Settings → Domains → Add flowdesk.yourdomain.com
# Then in your domain registrar:
# Add CNAME: flowdesk → cname.vercel-dns.com
```

## Webhook Setup (Meta + WhatsApp)

After deploying, set these webhook URLs in Meta Developer Console:

| Platform | Webhook URL |
|---|---|
| Instagram + Facebook | `https://your-domain.com/api/webhooks/meta` |
| WhatsApp Business | `https://your-domain.com/api/webhooks/whatsapp` |

### Step-by-step:

1. Go to **developers.facebook.com** → Your App → Webhooks
2. Click **Subscribe to this object** → Page
3. Callback URL: `https://your-domain.com/api/webhooks/meta`
4. Verify Token: (same as `META_VERIFY_TOKEN` in env)
5. Subscribe to: `messages`, `feed`, `messaging_postbacks`
6. For WhatsApp: App → WhatsApp → Configuration → use whatsapp webhook URL

## Environment Variables

| Variable | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | console.anthropic.com |
| `META_APP_ID` | developers.facebook.com → App → Settings → Basic |
| `META_APP_SECRET` | Same as above |
| `META_VERIFY_TOKEN` | Any string you choose |
| `META_PAGE_ACCESS_TOKEN` | Meta App → Messenger → Settings → Generate Token |
| `META_PAGE_ID` | Facebook Page → About → Page ID |
| `META_INSTAGRAM_ACCOUNT_ID` | Meta App → Instagram → Instagram Account ID |
| `WABA_PHONE_NUMBER_ID` | Meta App → WhatsApp → Getting Started |
| `WABA_ACCESS_TOKEN` | Same page |
| `WABA_VERIFY_TOKEN` | Any string you choose |
| `AISENSY_API_KEY` | AiSensy Dashboard → Settings → API |
| `AISENSY_USERNAME` | Your AiSensy username |

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI**: Anthropic Claude claude-sonnet-4-20250514
- **Styling**: Tailwind CSS + custom CSS
- **Fonts**: Syne (display) + Instrument Sans (body)
- **APIs**: Meta Graph API v19, WABA, AiSensy
- **Deploy**: Vercel (bom1 region — Mumbai)
- **Language**: TypeScript (strict)

## Project Structure

```
flowdesk/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analytics/     # AI replies, settings, templates, conversations
│   │   │   ├── broadcasts/    # Broadcast CRUD + AI generator + send
│   │   │   ├── contacts/      # Contact CRUD + bulk tag
│   │   │   ├── flows/         # Flow CRUD + AI suggest + toggle
│   │   │   └── webhooks/      # Meta + WhatsApp webhook handlers
│   │   ├── analytics/         # Analytics dashboard page
│   │   ├── broadcasts/        # Broadcasts list + create modal
│   │   ├── contacts/          # CRM table + edit modal
│   │   ├── dashboard/         # Stats overview
│   │   ├── flows/             # Visual flow builder
│   │   ├── inbox/             # Unified inbox + AI reply
│   │   ├── settings/          # Workspace, integrations, billing
│   │   └── templates/         # Template library
│   ├── lib/
│   │   ├── ai.ts              # Claude AI engine (reply, broadcast, flow, insight)
│   │   └── store.ts           # In-memory data store + seed data
│   └── types/
│       └── index.ts           # All TypeScript types
├── .env.example
├── .github/workflows/deploy.yml
├── vercel.json
└── README.md
```

## Upgrading to a Real Database

The app uses in-memory storage by default. To persist data across deploys:

```bash
# Option 1: Vercel KV (Redis)
npm install @vercel/kv
# Replace Map operations in store.ts with kv.get/set

# Option 2: PlanetScale (MySQL)
npm install @planetscale/database
# Add DATABASE_URL to env

# Option 3: Supabase (Postgres)
npm install @supabase/supabase-js
# Add SUPABASE_URL + SUPABASE_ANON_KEY to env
```

## License

MIT — built for Lifewheel by Gopal Krishnan
