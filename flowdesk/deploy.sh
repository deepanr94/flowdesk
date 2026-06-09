#!/bin/bash
set -e

echo "🚀 FlowDesk Deploy Script"
echo "=========================="

# Check for required tools
command -v git >/dev/null 2>&1 || { echo "❌ git not found. Install git first."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "❌ npm not found. Install Node.js first."; exit 1; }

echo ""
echo "Step 1: Installing dependencies..."
npm install

echo ""
echo "Step 2: TypeScript check..."
npx tsc --noEmit && echo "✅ TypeScript OK"

echo ""
echo "Step 3: Production build..."
npm run build && echo "✅ Build OK"

echo ""
echo "Step 4: Git setup..."
if [ ! -d ".git" ]; then
  git init
  git branch -M main
fi
git add .
git commit -m "FlowDesk production build $(date '+%Y-%m-%d %H:%M')" || echo "(nothing new to commit)"

echo ""
echo "Step 5: Deploy to Vercel..."
if ! command -v vercel &>/dev/null; then
  echo "Installing Vercel CLI..."
  npm i -g vercel
fi

vercel --prod

echo ""
echo "✅ FlowDesk deployed!"
echo ""
echo "Next steps:"
echo "  1. Add env vars in Vercel dashboard (Settings → Environment Variables)"
echo "  2. Set webhook URLs in Meta Developer Console"
echo "  3. Test with a DM on Instagram/WhatsApp"
