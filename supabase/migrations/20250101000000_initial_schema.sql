-- ChurchDox Database Schema
-- Clean build with RLS policies

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- ============================================================================
-- PROFILES
-- ============================================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Anonymous',
  avatar_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SCRIPTURE LIBRARY
-- ============================================================================
CREATE TABLE books (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  testament TEXT NOT NULL CHECK (testament IN ('OT', 'NT')),
  chapter_count INTEGER NOT NULL,
  sort_order INTEGER NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);

CREATE INDEX idx_books_testament ON books(testament);
CREATE INDEX idx_books_slug ON books(slug);

CREATE TABLE verses (
  id SERIAL PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  chapter INTEGER NOT NULL CHECK (chapter > 0),
  verse_number INTEGER NOT NULL CHECK (verse_number > 0),
  text TEXT NOT NULL,
  UNIQUE(book_id, chapter, verse_number)
);

CREATE INDEX idx_verses_book_chapter ON verses(book_id, chapter);
CREATE INDEX idx_verses_text_search ON verses USING gin(to_tsvector('english', text));
CREATE INDEX idx_verses_text_trgm ON verses USING gin(text gin_trgm_ops);

-- Public read access to scripture
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE verses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Books are publicly readable"
  ON books FOR SELECT
  USING (true);

CREATE POLICY "Verses are publicly readable"
  ON verses FOR SELECT
  USING (true);

-- ============================================================================
-- CREDITS & USAGE
-- ============================================================================
CREATE TABLE credits (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 10, -- Free tier starts with 10
  total_earned INTEGER NOT NULL DEFAULT 10,
  total_spent INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own credits"
  ON credits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own credits"
  ON credits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Only service role can update credits (via edge functions)
CREATE POLICY "Only service can update credits"
  ON credits FOR UPDATE
  USING (false); -- No direct updates from client

CREATE TRIGGER update_credits_updated_at
  BEFORE UPDATE ON credits
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- INVESTIGATIONS
-- ============================================================================
CREATE TYPE investigation_format AS ENUM ('document', 'timeline', 'pattern', 'teaching');

CREATE TABLE investigations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  format investigation_format NOT NULL,
  answer JSONB NOT NULL, -- Structured output with sections, citations, etc.
  citations JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_saved BOOLEAN NOT NULL DEFAULT false,
  credits_used INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_investigations_user_id ON investigations(user_id);
CREATE INDEX idx_investigations_created_at ON investigations(created_at DESC);
CREATE INDEX idx_investigations_is_saved ON investigations(is_saved) WHERE is_saved = true;

ALTER TABLE investigations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own investigations"
  ON investigations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own investigations"
  ON investigations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own investigations"
  ON investigations FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own investigations"
  ON investigations FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_investigations_updated_at
  BEFORE UPDATE ON investigations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- PUBLISHED POSTS (Magazine)
-- ============================================================================
CREATE TYPE post_status AS ENUM ('draft', 'published', 'archived');

CREATE TABLE published_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content JSONB NOT NULL, -- Structured content from investigation
  tags TEXT[] NOT NULL DEFAULT '{}',
  cover_image_url TEXT,
  status post_status NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_published_posts_user_id ON published_posts(user_id);
CREATE INDEX idx_published_posts_status ON published_posts(status);
CREATE INDEX idx_published_posts_published_at ON published_posts(published_at DESC) WHERE status = 'published';
CREATE INDEX idx_published_posts_tags ON published_posts USING gin(tags);

ALTER TABLE published_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published posts are publicly readable"
  ON published_posts FOR SELECT
  USING (status = 'published');

CREATE POLICY "Users can view own posts"
  ON published_posts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own posts"
  ON published_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON published_posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
  ON published_posts FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_published_posts_updated_at
  BEFORE UPDATE ON published_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- DAILY MYSTERIES
-- ============================================================================
CREATE TABLE daily_mysteries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  teaser TEXT NOT NULL,
  format investigation_format NOT NULL,
  generated_at DATE NOT NULL UNIQUE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_daily_mysteries_generated_at ON daily_mysteries(generated_at DESC);

ALTER TABLE daily_mysteries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Daily mysteries are publicly readable"
  ON daily_mysteries FOR SELECT
  USING (true);

-- ============================================================================
-- RATE LIMITING
-- ============================================================================
CREATE TABLE rate_limits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address INET,
  endpoint TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT check_user_or_ip CHECK (
    (user_id IS NOT NULL AND ip_address IS NULL) OR
    (user_id IS NULL AND ip_address IS NOT NULL)
  )
);

CREATE INDEX idx_rate_limits_user_id ON rate_limits(user_id);
CREATE INDEX idx_rate_limits_ip_address ON rate_limits(ip_address);
CREATE INDEX idx_rate_limits_window_start ON rate_limits(window_start);

-- No RLS needed - only accessed by edge functions

-- ============================================================================
-- STRIPE INTEGRATION
-- ============================================================================
CREATE TABLE stripe_customers (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own stripe data"
  ON stripe_customers FOR SELECT
  USING (auth.uid() = user_id);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT NOT NULL UNIQUE,
  stripe_customer_id TEXT NOT NULL,
  status TEXT NOT NULL,
  price_id TEXT NOT NULL,
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to initialize user on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'Anonymous'));

  INSERT INTO credits (user_id, balance, total_earned)
  VALUES (NEW.id, 10, 10);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Function to search verses
CREATE OR REPLACE FUNCTION search_verses(search_query TEXT, max_results INTEGER DEFAULT 50)
RETURNS TABLE (
  id INTEGER,
  book_id INTEGER,
  book_name TEXT,
  chapter INTEGER,
  verse_number INTEGER,
  text TEXT,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    v.id,
    v.book_id,
    b.name as book_name,
    v.chapter,
    v.verse_number,
    v.text,
    ts_rank(to_tsvector('english', v.text), plainto_tsquery('english', search_query)) as rank
  FROM verses v
  JOIN books b ON v.book_id = b.id
  WHERE to_tsvector('english', v.text) @@ plainto_tsquery('english', search_query)
  ORDER BY rank DESC, b.sort_order, v.chapter, v.verse_number
  LIMIT max_results;
END;
$$ LANGUAGE plpgsql;
