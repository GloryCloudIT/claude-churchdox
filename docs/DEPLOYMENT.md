# ChurchDox Deployment Guide

Complete deployment guide for web, mobile, and backend services.

---

## **Phase 1: Database & Backend Setup**

### 1.1 Supabase Project Setup

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create new project
   - Save credentials:
     - Project URL
     - Anon public key
     - Service role key (keep secret!)

2. **Run Database Migrations**

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

3. **Seed Scripture Data**

```bash
# Run books seed
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/seed/kjv_books.sql

# Run sample verses (or import full KJV)
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/seed/sample_verses.sql
```

**Note**: For production, you need the full KJV dataset (~31,000 verses). Options:
- Download from https://github.com/scrollmapper/bible_databases
- Use a public KJV API to populate
- Contact for pre-formatted SQL dump

4. **Deploy Edge Functions**

```bash
# Deploy investigation generation function
supabase functions deploy generate-investigation

# Set secrets
supabase secrets set OPENAI_API_KEY=sk-your-key
```

### 1.2 Environment Variables

Create `.env.local` in `apps/web/`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

OPENAI_API_KEY=sk-your-openai-key

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PRO_PRICE_ID=price_...

NEXT_PUBLIC_APP_URL=https://churchdox.com
```

---

## **Phase 2: Stripe Setup**

### 2.1 Create Stripe Products

1. Go to https://dashboard.stripe.com
2. Create Product: "ChurchDox Pro"
3. Add recurring price: $9.99/month
4. Copy Price ID to `NEXT_PUBLIC_STRIPE_PRO_PRICE_ID`

### 2.2 Configure Webhooks

1. In Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://churchdox.com/api/stripe/webhook`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

### 2.3 Enable Customer Portal

1. In Stripe Dashboard → Settings → Billing
2. Enable Customer Portal
3. Configure:
   - Allow subscription cancellation
   - Allow plan changes
   - Set return URL: `https://churchdox.com/account/settings`

---

## **Phase 3: Web App Deployment**

### 3.1 Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy from root directory
cd apps/web
vercel

# Follow prompts, select project settings

# Add environment variables in Vercel dashboard
# Project Settings → Environment Variables
# Add all variables from .env.local
```

### 3.2 Configure Domain

1. In Vercel Dashboard → Domains
2. Add custom domain: `churchdox.com`
3. Configure DNS records as instructed
4. Wait for SSL certificate provisioning

### 3.3 Verify Deployment

- ✅ Homepage loads
- ✅ Auth flow works
- ✅ Investigation generation works
- ✅ Stripe checkout works
- ✅ Webhook receives events

---

## **Phase 4: Mobile App Deployment**

### 4.1 Setup EAS (Expo Application Services)

```bash
cd apps/mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure
```

### 4.2 Configure App Credentials

Create `apps/mobile/.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4.3 Build iOS App

**Prerequisites:**
- Apple Developer account ($99/year)
- App Store Connect access

```bash
# Create iOS build
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios
```

**App Store Connect Setup:**
1. Create app in App Store Connect
2. Set app metadata:
   - Name: ChurchDox
   - Subtitle: Scripture Investigation
   - Keywords: bible, scripture, investigation, kjv
   - Category: Reference
3. Add screenshots (required sizes: 6.5", 5.5")
4. Submit for review

### 4.4 Build Android App

**Prerequisites:**
- Google Play Developer account ($25 one-time)

```bash
# Create Android build
eas build --platform android --profile production

# Submit to Google Play
eas submit --platform android
```

**Google Play Console Setup:**
1. Create app in Play Console
2. Set app details:
   - Name: ChurchDox
   - Short description: Scripture investigation app
   - Full description: (detailed, 4000 chars max)
   - Category: Books & Reference
3. Add screenshots and feature graphic
4. Submit for review

---

## **Phase 5: Post-Deployment Setup**

### 5.1 Configure Auth Providers

In Supabase Dashboard → Authentication → Providers:

1. **Email**: Enabled by default
2. **Email redirects**: Add `https://churchdox.com/auth/callback`

### 5.2 Database Indexes & Performance

```sql
-- Add indexes for common queries (if not already in migration)
CREATE INDEX IF NOT EXISTS idx_investigations_user_saved ON investigations(user_id, is_saved) WHERE is_saved = true;
CREATE INDEX IF NOT EXISTS idx_published_posts_published ON published_posts(published_at DESC) WHERE status = 'published';
```

### 5.3 Setup Monitoring

**Vercel:**
- Enable Analytics
- Enable Speed Insights
- Set up error tracking (Sentry recommended)

**Supabase:**
- Monitor edge function logs
- Set up database performance monitoring
- Configure backup schedule

### 5.4 Configure CDN/Caching

In Vercel:
- Cache static assets (already configured in Next.js)
- Enable image optimization

---

## **Phase 6: Launch Checklist**

### Pre-Launch Testing

- [ ] **Auth Flow**
  - [ ] Email/password signup
  - [ ] Email/password signin
  - [ ] Magic link signin
  - [ ] Logout
  - [ ] Account deletion

- [ ] **Investigation Generation**
  - [ ] Document format
  - [ ] Timeline format
  - [ ] Pattern format
  - [ ] Teaching format
  - [ ] Credit deduction works
  - [ ] Insufficient credits handled

- [ ] **Scripture Library**
  - [ ] Book list loads
  - [ ] Chapter navigation
  - [ ] Verse display
  - [ ] Search functionality

- [ ] **Magazine**
  - [ ] Published posts display
  - [ ] Desk filtering works
  - [ ] Post detail page

- [ ] **Payments**
  - [ ] Stripe checkout flow
  - [ ] Subscription activation
  - [ ] Credits added
  - [ ] Customer portal access
  - [ ] Subscription cancellation

- [ ] **Mobile UX Safeguards**
  - [ ] No horizontal scroll on mobile
  - [ ] Touch guard prevents swipe-back during investigation
  - [ ] Navigation guard on unsaved changes
  - [ ] Auto-save draft works
  - [ ] Draft restoration on reload
  - [ ] Hard reset on logout

- [ ] **Performance**
  - [ ] Lighthouse score > 90
  - [ ] Time to Interactive < 3s
  - [ ] Database queries optimized
  - [ ] Images optimized

### Security Checklist

- [ ] All RLS policies enabled
- [ ] Service role key not in client code
- [ ] Stripe webhook signature verification
- [ ] HTTPS everywhere
- [ ] CORS configured correctly
- [ ] Rate limiting in place
- [ ] Input validation on all forms

### Analytics Setup

```typescript
// Add to apps/web/lib/analytics.ts
export const track = (event: string, properties?: any) => {
  // Integrate with your analytics provider
  // Examples: Google Analytics, Mixpanel, Amplitude
};
```

**Events to track:**
- `ask_started`
- `ask_completed`
- `save_investigation`
- `publish_post`
- `subscribe_started`
- `subscribe_completed`

### Go-Live Steps

1. **DNS Cutover**
   - Point domain to Vercel
   - Verify SSL certificate

2. **Final Vercel Environment Check**
   - All env vars set to production values
   - OPENAI_API_KEY is valid
   - Stripe keys are live (not test)

3. **Final Database Check**
   - Full KJV loaded
   - RLS policies active
   - Backups configured

4. **Enable Monitoring**
   - Error tracking active
   - Performance monitoring active
   - Set up alerts for downtime

5. **Launch Mobile Apps**
   - iOS app approved and live
   - Android app approved and live
   - Deep links configured

6. **Announce Launch**
   - Social media
   - Email list
   - Landing page update

---

## **Ongoing Maintenance**

### Daily
- Monitor error logs
- Check Stripe webhook deliveries
- Review investigation quality

### Weekly
- Database backup verification
- Performance review
- User feedback review

### Monthly
- Dependency updates
- Security patches
- Feature roadmap review

---

## **Troubleshooting**

### Investigation Generation Fails

1. Check OpenAI API key validity
2. Check edge function logs: `supabase functions logs generate-investigation`
3. Verify user has sufficient credits
4. Check verse search is returning results

### Stripe Webhook Not Receiving Events

1. Verify webhook URL is correct
2. Check webhook secret matches
3. Test with Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
4. Check Vercel function logs

### Mobile App Build Fails

1. Check EAS build logs
2. Verify credentials are configured
3. Check for iOS/Android specific errors
4. Ensure all dependencies are compatible

### RLS Policy Blocking Legitimate Access

1. Review policy logic in Supabase dashboard
2. Test with service role to verify data exists
3. Check user ID matches expected value
4. Review audit logs

---

## **Rollback Plan**

If critical issues arise:

1. **Web App**: Revert to previous Vercel deployment
2. **Database**: Restore from Supabase backup
3. **Mobile Apps**: Submit hotfix build (24-48hr review)
4. **Edge Functions**: Redeploy previous version

---

## **Support Contacts**

- **Vercel Support**: https://vercel.com/support
- **Supabase Support**: https://supabase.com/support
- **Stripe Support**: https://support.stripe.com
- **Expo Support**: https://expo.dev/support
