# ChurchDox Architecture

## System Overview

ChurchDox is a full-stack scripture investigation platform with web and mobile apps.

```
┌─────────────────────────────────────────────────────┐
│                    CLIENTS                          │
├─────────────────────────────────────────────────────┤
│  Web App (Next.js)    │   Mobile (React Native)    │
│  - Responsive UI      │   - iOS App                 │
│  - Touch Guards       │   - Android App             │
│  - Auto-save          │   - Native UI               │
└──────────────┬──────────────────┬───────────────────┘
               │                  │
               ├──────────────────┤
               ↓                  ↓
┌─────────────────────────────────────────────────────┐
│                  SUPABASE                           │
├─────────────────────────────────────────────────────┤
│  Auth          │  PostgreSQL   │  Edge Functions   │
│  - Email/Pass  │  - RLS        │  - Investigation  │
│  - Magic Link  │  - Realtime   │    Generation     │
│                │  - Full-text  │                    │
│                │    Search     │                    │
└─────────────────────────────────────────────────────┘
               │                  │
               ↓                  ↓
┌──────────────────┐    ┌────────────────────┐
│   Stripe API     │    │   OpenAI API       │
│   - Checkout     │    │   - GPT-4 Turbo    │
│   - Webhooks     │    │   - JSON Mode      │
│   - Portal       │    │   - Structured     │
└──────────────────┘    └────────────────────┘
```

---

## Technology Stack

### Frontend
- **Web**: Next.js 14 (App Router), React 18, TypeScript
- **Mobile**: React Native + Expo
- **Styling**: Tailwind CSS
- **State**: Zustand + React Context
- **Forms**: Native HTML5 + validation

### Backend
- **Database**: Supabase PostgreSQL
- **Auth**: Supabase Auth (JWT)
- **API**: Next.js API Routes + Supabase Edge Functions
- **Storage**: Supabase Storage (future)
- **Realtime**: Supabase Realtime (credits updates)

### External Services
- **Payments**: Stripe (checkout, subscriptions, webhooks)
- **AI**: OpenAI GPT-4-turbo
- **Hosting**: Vercel (web), EAS (mobile)

---

## Data Model

### Core Entities

**Users** (Supabase Auth)
- Handles authentication
- Stores email, password hash
- JWT token generation

**Profiles**
```sql
profiles (
  id UUID PRIMARY KEY,
  display_name TEXT,
  avatar_url TEXT,
  is_public BOOLEAN,
  is_verified BOOLEAN,
  tier TEXT (free|pro)
)
```

**Credits**
```sql
credits (
  user_id UUID PRIMARY KEY,
  balance INTEGER,
  total_earned INTEGER,
  total_spent INTEGER
)
```

**Scripture**
```sql
books (
  id SERIAL PRIMARY KEY,
  name TEXT,
  testament TEXT (OT|NT),
  chapter_count INTEGER,
  slug TEXT
)

verses (
  id SERIAL PRIMARY KEY,
  book_id INTEGER,
  chapter INTEGER,
  verse_number INTEGER,
  text TEXT
)
```

**Investigations**
```sql
investigations (
  id UUID PRIMARY KEY,
  user_id UUID,
  question TEXT,
  format ENUM (document|timeline|pattern|teaching),
  answer JSONB,
  citations JSONB,
  is_saved BOOLEAN,
  credits_used INTEGER
)
```

**Published Posts**
```sql
published_posts (
  id UUID PRIMARY KEY,
  user_id UUID,
  title TEXT,
  excerpt TEXT,
  content JSONB,
  tags TEXT[],
  status ENUM (draft|published|archived),
  published_at TIMESTAMPTZ
)
```

---

## Investigation Flow

```
1. User enters question + selects format
   ↓
2. Client validates input (10-500 chars)
   ↓
3. Client checks credits balance
   ↓
4. POST /api/investigations/generate
   ↓
5. API verifies auth & credits
   ↓
6. API calls Edge Function
   ↓
7. Edge Function:
   - Searches verses with full-text search
   - Builds context (top 30 verses)
   - Calls OpenAI with format-specific prompt
   - Parses structured JSON response
   - Deducts credits
   - Returns answer + citations
   ↓
8. Client renders investigation with format-specific renderer
   ↓
9. User can save investigation to database
```

---

## Investigation Formats

Each format has strict rules enforced by system prompts:

### Document
- Headline = user's exact question
- 3-6 sections, each on-topic
- Key verses + citations
- Optional language notes

**Structure:**
```typescript
{
  headline: string,
  sections: [{
    heading: string,
    content: string,
    verses: Citation[],
    notes?: string
  }]
}
```

### Timeline
- Chronological events
- Scripture-anchored (history only if requested)
- Every entry ties to question

**Structure:**
```typescript
{
  headline: string,
  entries: [{
    event: string,
    context: string,
    verses: Citation[],
    date_note?: string
  }]
}
```

### Pattern
- Pattern resemblance only (no predictions)
- Trigger → Behavior → Consequence → Remnant
- Concrete examples from scripture

**Structure:**
```typescript
{
  headline: string,
  pattern_name: string,
  elements: [{
    stage: string,
    description: string,
    examples: [{
      context: string,
      verses: Citation[]
    }]
  }]
}
```

### Teaching
- Lesson plan style
- Objective, key texts, outline, application, discussion

**Structure:**
```typescript
{
  headline: string,
  objective: string,
  key_texts: Citation[],
  outline: [{
    point: string,
    explanation: string,
    verses: Citation[]
  }],
  application: string,
  discussion_questions: string[]
}
```

---

## Security Model

### Row Level Security (RLS)

All tables have RLS enabled with policies:

**Public Read:**
- `books`, `verses` (scripture is public)
- `published_posts` (where status='published')
- `profiles` (where is_public=true)

**User-Scoped:**
- `investigations`: Users can only see/modify their own
- `credits`: Users can only view their own (update via Edge Function only)
- `subscriptions`: Users can only view their own

**Service Role Only:**
- Stripe webhooks use service role for subscription updates
- Edge Functions use service role for credit deductions

### API Security

1. **Authentication**: All protected routes verify JWT token
2. **Authorization**: RLS policies enforce access control
3. **Rate Limiting**: Edge Functions implement per-user limits
4. **Input Validation**: Client + server validation
5. **XSS Prevention**: React escapes by default, sanitize user input
6. **SQL Injection Prevention**: Supabase client uses parameterized queries

---

## Performance Optimizations

### Database
- Full-text search indexes on verses
- Trigram indexes for fuzzy matching
- Composite indexes on common query patterns
- Materialized views for magazine desks (future)

### Web App
- Next.js App Router with streaming
- Image optimization via Next.js
- Route-based code splitting
- Tailwind CSS purging

### Mobile App
- Expo optimized builds
- Lazy loading for investigations
- Local draft caching
- Optimistic UI updates

### Caching Strategy
- Static scripture data: CDN cached
- User profiles: Client-side cache (5min)
- Investigations: Server-side cache (1min)
- Magazine: ISR (Incremental Static Regeneration)

---

## Mobile UX Safeguards

### 1. Touch Guard
Prevents iOS swipe-back navigation during investigation:
```typescript
// Detects horizontal swipe and prevents if > vertical swipe
if (deltaX > deltaY && deltaX > 10) {
  e.preventDefault();
}
```

### 2. Navigation Guard
Warns user before leaving with unsaved changes:
```typescript
window.addEventListener('beforeunload', (e) => {
  e.preventDefault();
  e.returnValue = message;
});
```

### 3. Auto-Save
Drafts saved to localStorage every 3 seconds:
```typescript
useEffect(() => {
  const timer = setTimeout(() => {
    saveDraft(question, format, answer);
  }, 3000);
  return () => clearTimeout(timer);
}, [question, format, answer]);
```

### 4. Draft Restoration
On mount, check for and restore draft:
```typescript
useEffect(() => {
  const draft = loadDraft();
  if (draft.question) {
    setQuestion(draft.question);
    setFormat(draft.format);
    setAnswer(draft.answer);
  }
}, []);
```

### 5. Hard Reset on Logout
Clear all storage on logout/account deletion:
```typescript
function handleLogout() {
  clearAllStorage(); // Removes all localStorage keys
  sessionStorage.clear();
  await supabase.auth.signOut();
}
```

---

## Deployment Architecture

### Production Environment

**Web App (Vercel):**
- Edge network (global CDN)
- Serverless functions (API routes)
- Automatic HTTPS
- Preview deployments for PRs

**Database (Supabase Cloud):**
- Managed PostgreSQL
- Automatic backups (daily)
- Connection pooling
- Read replicas (future)

**Mobile Apps:**
- iOS: App Store
- Android: Google Play
- OTA updates via Expo (for JS code)

### CI/CD Pipeline

```
Git Push → GitHub
   ↓
Vercel (Web)
   - Build Next.js
   - Run type check
   - Deploy to preview/production
   ↓
EAS (Mobile)
   - Build iOS/Android
   - Submit to stores
```

---

## Monitoring & Logging

### Application Monitoring
- Vercel Analytics (web performance)
- Sentry (error tracking)
- Custom analytics events

### Database Monitoring
- Supabase Dashboard (query performance)
- Slow query log
- Connection pool metrics

### Business Metrics
- Daily Active Users (DAU)
- Investigation completion rate
- Subscription conversion rate
- Credit usage patterns

---

## Scalability Considerations

### Current Capacity
- Web: Vercel scales automatically
- Database: Up to 10,000 concurrent connections
- Edge Functions: 500 requests/second per function

### Future Scale
- **Read Replicas**: For scripture queries
- **Caching Layer**: Redis for investigations
- **CDN**: CloudFlare for static assets
- **Queue System**: For investigation generation (prevent timeouts)
- **Microservices**: Separate investigation engine

---

## Cost Structure

### Monthly Costs (Estimated)

**Free Tier (<1000 users):**
- Supabase: Free
- Vercel: Free
- Stripe: $0 (pay per transaction)
- OpenAI: ~$50-100 (usage-based)
- **Total: ~$50-100/month**

**Growth Tier (1000-10,000 users):**
- Supabase: $25/month
- Vercel: $20/month
- Stripe: ~$50 (transaction fees)
- OpenAI: ~$500 (usage-based)
- **Total: ~$600/month**

**Scale Tier (10,000+ users):**
- Supabase: $100/month
- Vercel: $150/month (Pro)
- Stripe: ~$500
- OpenAI: ~$2000
- **Total: ~$2,750/month**
