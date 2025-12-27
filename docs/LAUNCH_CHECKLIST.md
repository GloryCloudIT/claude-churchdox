# ChurchDox Launch Checklist

Complete pre-launch checklist organized by week.

---

## **WEEK 1: Foundation Setup**

### Day 1-2: Infrastructure
- [ ] Create Supabase project
- [ ] Run all database migrations
- [ ] Seed books table (66 books)
- [ ] Import full KJV verses (~31,000 verses)
- [ ] Verify full-text search works
- [ ] Test RLS policies manually

### Day 3-4: External Services
- [ ] Create Stripe account
- [ ] Create "ChurchDox Pro" product
- [ ] Set price to $9.99/month
- [ ] Enable Stripe Customer Portal
- [ ] Create OpenAI account
- [ ] Generate API key with sufficient credits
- [ ] Test OpenAI API integration

### Day 5-7: Deploy Infrastructure
- [ ] Deploy Edge Function to Supabase
- [ ] Set OPENAI_API_KEY secret
- [ ] Test Edge Function with test data
- [ ] Deploy web app to Vercel (preview)
- [ ] Add all environment variables
- [ ] Verify preview deployment works

---

## **WEEK 2: Feature Testing**

### Authentication & Accounts
- [ ] Test email/password signup
- [ ] Test email/password signin
- [ ] Test magic link signin
- [ ] Test password reset flow
- [ ] Test email verification
- [ ] Test logout flow
- [ ] Test account deletion
  - [ ] Verify data deletion
  - [ ] Verify storage clear
  - [ ] Verify no phantom state

### Investigation Generation
- [ ] Test Document format
  - [ ] Headline matches question
  - [ ] Sections are on-topic
  - [ ] Citations included
  - [ ] No "Let's talk about it"
- [ ] Test Timeline format
  - [ ] Chronological order
  - [ ] Verse references included
  - [ ] Date notes where appropriate
- [ ] Test Pattern format
  - [ ] Pattern structure clear
  - [ ] Examples from scripture
  - [ ] No predictions
- [ ] Test Teaching format
  - [ ] Objective clear
  - [ ] Outline structured
  - [ ] Discussion questions included

### Credit System
- [ ] New user gets 10 credits
- [ ] Credits deducted correctly by format
- [ ] Insufficient credits blocks generation
- [ ] Stripe subscription adds 100 credits
- [ ] Monthly renewal adds 100 credits
- [ ] Credits display updates in realtime

### Scripture Library
- [ ] Book list displays (OT/NT separated)
- [ ] Chapter navigation works
- [ ] Verse display formatted correctly
- [ ] Search returns relevant results
- [ ] Search highlights matches

### Magazine
- [ ] Published posts display
- [ ] Desk filtering works
- [ ] Post detail pages load
- [ ] Author info displays
- [ ] Verified badges show

---

## **WEEK 3: Mobile & UX**

### Mobile Safeguards (Critical!)
- [ ] **No Horizontal Scroll**
  - [ ] Test on iPhone Safari
  - [ ] Test on Android Chrome
  - [ ] Test all pages
  - [ ] Test investigation content
  - [ ] Verify max-width constraints

- [ ] **iOS Swipe-Back Protection**
  - [ ] Touch guard active on investigation page
  - [ ] Horizontal swipe blocked during generation
  - [ ] Can still scroll vertically
  - [ ] Works on iPhone 12, 13, 14, 15

- [ ] **Navigation Guard**
  - [ ] Warn before leaving unsaved investigation
  - [ ] Confirm dialog shows on browser back
  - [ ] Confirm dialog shows on tab close

- [ ] **Auto-Save Draft**
  - [ ] Draft saves every 3 seconds
  - [ ] Draft persists in localStorage
  - [ ] Draft restores on page reload
  - [ ] Draft cleared on save
  - [ ] Draft cleared on logout

- [ ] **Hard Reset on Logout**
  - [ ] All localStorage cleared
  - [ ] All sessionStorage cleared
  - [ ] No phantom questions
  - [ ] No phantom answers
  - [ ] Navigation state reset

### Mobile App Testing
- [ ] iOS app builds successfully
- [ ] Android app builds successfully
- [ ] App launches without crash
- [ ] Auth flow works on mobile
- [ ] Investigation creation works
- [ ] Scripture reading works
- [ ] Magazine browsing works

---

## **WEEK 4: Payments & Production**

### Stripe Integration
- [ ] Checkout flow completes
- [ ] User redirected back correctly
- [ ] Subscription created in Stripe
- [ ] Subscription synced to database
- [ ] User tier upgraded to "pro"
- [ ] 100 credits added
- [ ] Webhook receives events
- [ ] Customer portal accessible
- [ ] User can cancel subscription
- [ ] Cancellation downgrades tier

### Performance Testing
- [ ] Run Lighthouse audit
  - [ ] Performance score > 90
  - [ ] Accessibility score > 90
  - [ ] Best Practices score > 90
  - [ ] SEO score > 90
- [ ] Check Time to Interactive < 3s
- [ ] Verify First Contentful Paint < 1.5s
- [ ] Test with slow 3G throttling
- [ ] Check bundle size < 300KB

### Security Audit
- [ ] All RLS policies enabled
- [ ] Service role key not in client code
- [ ] API keys in environment only
- [ ] HTTPS enforced everywhere
- [ ] CORS configured correctly
- [ ] Input validation on all forms
- [ ] XSS prevention verified
- [ ] SQL injection prevention verified
- [ ] Stripe webhook signature verified

### Cross-Browser Testing
- [ ] Chrome (desktop & mobile)
- [ ] Safari (desktop & mobile)
- [ ] Firefox (desktop)
- [ ] Edge (desktop)
- [ ] Test on iPhone 12+
- [ ] Test on Samsung Galaxy S21+
- [ ] Test on iPad Pro

---

## **LAUNCH WEEK: Final Prep**

### Monday: Final Checks
- [ ] Production environment variables set
- [ ] Stripe keys switched to live mode
- [ ] OpenAI API key has sufficient credits
- [ ] Full KJV data loaded
- [ ] Database backups configured
- [ ] Monitoring tools configured

### Tuesday: Soft Launch
- [ ] Deploy to production
- [ ] Invite 10-20 beta testers
- [ ] Monitor error logs closely
- [ ] Verify webhooks receiving events
- [ ] Check investigation quality
- [ ] Gather feedback

### Wednesday: Bug Fixes
- [ ] Address critical bugs
- [ ] Fix any payment issues
- [ ] Resolve mobile UX issues
- [ ] Update documentation

### Thursday: App Store Submission
- [ ] Submit iOS app for review
  - [ ] App metadata complete
  - [ ] Screenshots uploaded (all sizes)
  - [ ] Privacy policy linked
  - [ ] Terms of service linked
  - [ ] Age rating set
- [ ] Submit Android app for review
  - [ ] Store listing complete
  - [ ] Screenshots uploaded
  - [ ] Content rating set
  - [ ] Privacy policy linked

### Friday: Public Launch Prep
- [ ] Final smoke test
- [ ] Support email configured
- [ ] Social media posts drafted
- [ ] Press release ready (if applicable)
- [ ] FAQ page published
- [ ] Community guidelines published

---

## **LAUNCH DAY**

### Morning (8 AM)
- [ ] Final deployment verification
- [ ] All systems green
- [ ] Monitor dashboards open
- [ ] Support team ready

### Noon (12 PM)
- [ ] Post announcement to social media
- [ ] Send email to mailing list
- [ ] Update website with "Now Live" banner
- [ ] Enable public registration

### Evening (6 PM)
- [ ] Check error rates
- [ ] Review first-day metrics
- [ ] Address any issues
- [ ] Celebrate! 🎉

---

## **POST-LAUNCH (First 7 Days)**

### Daily Monitoring
- [ ] Check error logs
- [ ] Review user feedback
- [ ] Monitor payment success rate
- [ ] Check investigation quality
- [ ] Review performance metrics

### Metrics to Track
- [ ] Daily Active Users (DAU)
- [ ] Signups
- [ ] Investigations created
- [ ] Investigations saved
- [ ] Posts published
- [ ] Subscription conversions
- [ ] Average session duration
- [ ] Error rate
- [ ] API response times

### Common Issues Checklist
- [ ] Investigation generation timeout → Increase function timeout
- [ ] Credits not deducting → Check Edge Function logs
- [ ] Webhook not receiving → Verify URL and secret
- [ ] iOS swipe-back still happening → Verify Touch Guard active
- [ ] Horizontal scroll on mobile → Check overflow-x: hidden
- [ ] Phantom question after logout → Verify clearAllStorage() called

---

## **SUCCESS CRITERIA**

**Technical:**
- ✅ 99.9% uptime
- ✅ < 3s page load time
- ✅ < 5s investigation generation time
- ✅ Zero critical security issues
- ✅ < 1% error rate

**Business:**
- ✅ 100+ signups in first week
- ✅ 50+ investigations created
- ✅ 10+ Pro subscriptions
- ✅ 4.0+ app store rating
- ✅ Positive user feedback

**User Experience:**
- ✅ Zero data loss incidents
- ✅ Zero payment failures
- ✅ Clear, helpful investigations
- ✅ Mobile experience smooth
- ✅ No accidental navigation losses

---

## **ROLLBACK PLAN**

If critical issues arise:

1. **Pause Signups** (if needed)
   - Add maintenance banner
   - Disable registration temporarily

2. **Revert Deployment**
   - Vercel: Roll back to previous deployment
   - Database: Restore from backup
   - Edge Functions: Redeploy previous version

3. **Communication**
   - Post status update
   - Email affected users
   - Provide ETA for fix

4. **Post-Mortem**
   - Document what went wrong
   - Identify prevention measures
   - Update checklist

---

## **EMERGENCY CONTACTS**

- **Vercel Support**: https://vercel.com/support
- **Supabase Support**: support@supabase.io
- **Stripe Support**: https://support.stripe.com
- **OpenAI Support**: https://help.openai.com
- **Team Lead**: [Your contact]

---

## **FINAL NOTES**

Remember:
- 🎯 Focus on core experience first
- 🐛 Bugs will happen - respond quickly
- 📊 Data drives decisions
- 👥 Listen to users
- 🚀 Ship iteratively

**You've got this!**
