# ChurchDox

**Scripture-first investigation platform** delivering structured, text-grounded answers with citations.

Built from scratch as a complete, production-ready MVP with web app, iOS app, Android app, backend, database, payments, and deployment infrastructure.

---

## 🎯 Core Product

ChurchDox helps users investigate scripture questions and receive **structured, citation-backed answers** in four formats:

1. **Document**: 3-6 sections with key verses and language notes
2. **Timeline**: Chronological events anchored in scripture
3. **Pattern**: Repeated scriptural patterns (trigger → behavior → consequence → remnant)
4. **Teaching**: Lesson plans for preachers, teachers, and students

**Key Differentiator**: Your question becomes the headline. No corny openers. Every section stays on-question.

---

## 🏗️ Architecture

### Monorepo Structure

```
churchdox/
├── apps/
│   ├── web/              # Next.js 14 web app
│   └── mobile/           # React Native (Expo) for iOS/Android
├── packages/
│   ├── ui/               # Shared React components
│   ├── database/         # TypeScript types & Supabase client
│   └── utils/            # Shared utilities
├── supabase/
│   ├── migrations/       # Database schema & RLS policies
│   ├── functions/        # Edge Functions (investigation engine)
│   └── seed/             # KJV scripture data
└── docs/
    ├── DEPLOYMENT.md     # Complete deployment guide
    ├── ARCHITECTURE.md   # System architecture
    └── LAUNCH_CHECKLIST.md  # Pre-launch QA checklist
```

### Tech Stack

**Frontend:**
- Web: Next.js 14, React 18, TypeScript, Tailwind CSS
- Mobile: React Native + Expo (iOS & Android)

**Backend:**
- Database: Supabase PostgreSQL with RLS
- Auth: Supabase Auth (email/password + magic link)
- Edge Functions: Deno-based serverless
- AI: OpenAI GPT-4-turbo

**Payments:**
- Stripe Checkout + Customer Portal
- Webhooks for subscription sync

**Deployment:**
- Web: Vercel (auto-scaling, global CDN)
- Mobile: EAS Build (App Store + Google Play)
- Database: Supabase Cloud (managed PostgreSQL)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm 9+
- Supabase CLI
- Vercel CLI (for web deployment)
- EAS CLI (for mobile builds)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

```bash
# Create project at https://supabase.com
# Copy .env.example to .env.local and add credentials

# Run migrations
supabase link --project-ref your-project-ref
supabase db push

# Seed scripture data
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/seed/kjv_books.sql
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/seed/sample_verses.sql
```

### 3. Deploy Edge Functions

```bash
supabase functions deploy generate-investigation
supabase secrets set OPENAI_API_KEY=sk-your-key
```

### 4. Run Web App

```bash
cd apps/web
cp .env.example .env.local
# Add your credentials
npm run dev
```

Open http://localhost:3000

### 5. Run Mobile App

```bash
cd apps/mobile
npm start
# Press 'i' for iOS simulator or 'a' for Android emulator
```

---

## 📱 Platforms

### Web App

**Routes:**
- `/` - Investigation form (case)
- `/read` - Scripture library (KJV)
- `/read?book=genesis&chapter=1` - Chapter view
- `/search` - Verse search
- `/saved` - Saved investigations
- `/magazine` - Published posts
- `/publish` - Post editor (Pro only)
- `/pricing` - Subscription plans
- `/account/settings` - Profile & billing

**Mobile Safeguards:**
- No horizontal scroll (overflow-x: hidden globally)
- Touch Guard prevents iOS swipe-back on investigation page
- Navigation Guard warns on unsaved changes
- Auto-save draft every 3 seconds
- Draft restoration on reload
- Hard reset on logout/account deletion

### Mobile Apps

**iOS & Android:**
- Native-feeling UI
- Tabs: Case, Read, Magazine, Account
- Same safeguards as web
- Deep links (future)
- Push notifications (future)

---

## 💳 Subscription Tiers

| Feature | Free | Pro ($9.99/mo) |
|---------|------|----------------|
| Scripture reading & search | ✅ | ✅ |
| Investigation credits | 10 to start | 100/month |
| All 4 formats | ✅ | ✅ |
| Save investigations | ✅ | ✅ |
| Publish to magazine | ❌ | ✅ |
| Verified badge | ❌ | ✅ |

---

## 🔐 Security

- **Row Level Security (RLS)**: All tables protected
- **JWT Authentication**: Supabase Auth
- **API Keys**: Environment variables only (never in client code)
- **Stripe Webhooks**: Signature verification
- **Input Validation**: Client + server
- **XSS Prevention**: React escaping + sanitization
- **HTTPS Everywhere**: Enforced by Vercel + Supabase

---

## 📊 Investigation Formats

### 1. Document

**Rules:**
- Headline = exact user question (no rewrites)
- 3-6 tight sections that stay on-question
- Key verses with citations
- Language notes only when directly relevant
- No filler, no motivational fluff

**Example Output:**
```json
{
  "headline": "What does scripture say about faith?",
  "sections": [
    {
      "heading": "Faith Defined",
      "content": "Hebrews 11:1 provides the foundational definition...",
      "verses": [
        { "book": "Hebrews", "chapter": 11, "verse": 1, "text": "..." }
      ],
      "notes": "The Greek word 'pistis' means..."
    }
  ]
}
```

### 2. Timeline

**Rules:**
- Chronological bullet timeline
- Every entry ties back to the question
- Anchored in scripture (history only if requested)
- Verse references required

### 3. Pattern

**Rules:**
- Pattern resemblance only (not predictions)
- Show trigger → behavior → consequence → remnant
- Concrete examples from scripture
- Avoid drifting into unrelated topics

### 4. Teaching

**Rules:**
- Lesson plan for preachers/teachers/students
- Includes: objective, key texts, outline, application, discussion questions
- Practical and grounded

---

## 🛠️ Development

### Run Tests (Future)

```bash
npm run test
```

### Type Check

```bash
npm run type-check
```

### Lint

```bash
npm run lint
```

### Build

```bash
# Web
npm run build:web

# Mobile
npm run build:mobile
```

---

## 📚 Documentation

- **[DEPLOYMENT.md](./docs/DEPLOYMENT.md)**: Complete deployment guide (Supabase, Vercel, EAS, Stripe)
- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)**: System architecture, data model, security
- **[LAUNCH_CHECKLIST.md](./docs/LAUNCH_CHECKLIST.md)**: Pre-launch QA checklist (4-week plan)

---

## 🎨 Design Principles

**Mobile-First:**
- Max width constraints (no horizontal scroll)
- Touch targets ≥ 44px
- Readable line lengths
- Chat-inspired centered layout

**Accessibility:**
- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader support

**Performance:**
- Lighthouse score > 90
- Time to Interactive < 3s
- Code splitting by route
- Image optimization

---

## 🗺️ Roadmap

**MVP (Current):**
- ✅ Investigation generation (4 formats)
- ✅ Scripture library (KJV)
- ✅ Magazine (publishing)
- ✅ Stripe payments
- ✅ Web + Mobile apps

**Phase 2:**
- [ ] KJVAA (Apocrypha) support
- [ ] Verse highlighting/bookmarking
- [ ] Daily mysteries (featured investigations)
- [ ] Social features (follow, like, comment)
- [ ] Deep links (mobile)
- [ ] Push notifications (mobile)

**Phase 3:**
- [ ] Multiple translations (NIV, ESV)
- [ ] Study notes
- [ ] Investigation sharing
- [ ] Teams/groups
- [ ] API for third-party integrations

---

## 🤝 Contributing

This is a production application. Contributions welcome via pull requests.

**Guidelines:**
1. Follow existing code style
2. Write tests for new features
3. Update documentation
4. Keep mobile safeguards intact

---

## 📄 License

Proprietary - All rights reserved.

---

## 🆘 Support

- **Documentation**: See `docs/` folder
- **Issues**: Create a GitHub issue
- **Email**: support@churchdox.com (configure this)

---

## 🙏 Credits

Built with:
- Next.js by Vercel
- React Native by Meta
- Supabase
- Stripe
- OpenAI
- Tailwind CSS

---

**ChurchDox** - Scripture-first investigation.
