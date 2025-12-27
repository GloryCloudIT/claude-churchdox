// Database types matching our schema

export type InvestigationFormat = 'document' | 'timeline' | 'pattern' | 'teaching';
export type PostStatus = 'draft' | 'published' | 'archived';
export type Tier = 'free' | 'pro';

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  is_public: boolean;
  is_verified: boolean;
  tier: Tier;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: number;
  name: string;
  testament: 'OT' | 'NT';
  chapter_count: number;
  sort_order: number;
  slug: string;
}

export interface Verse {
  id: number;
  book_id: number;
  chapter: number;
  verse_number: number;
  text: string;
}

export interface VerseWithBook extends Verse {
  book_name: string;
}

export interface Credits {
  user_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
  updated_at: string;
}

export interface Citation {
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

// Investigation answer structures by format
export interface DocumentSection {
  heading: string;
  content: string;
  verses: Citation[];
  notes?: string;
}

export interface DocumentAnswer {
  headline: string;
  sections: DocumentSection[];
}

export interface TimelineEntry {
  event: string;
  context: string;
  verses: Citation[];
  date_note?: string;
}

export interface TimelineAnswer {
  headline: string;
  entries: TimelineEntry[];
}

export interface PatternElement {
  stage: string; // e.g., "Trigger", "Behavior", "Consequence", "Remnant"
  description: string;
  examples: Array<{
    context: string;
    verses: Citation[];
  }>;
}

export interface PatternAnswer {
  headline: string;
  pattern_name: string;
  elements: PatternElement[];
}

export interface TeachingAnswer {
  headline: string;
  objective: string;
  key_texts: Citation[];
  outline: Array<{
    point: string;
    explanation: string;
    verses: Citation[];
  }>;
  application: string;
  discussion_questions: string[];
}

export type InvestigationAnswer =
  | DocumentAnswer
  | TimelineAnswer
  | PatternAnswer
  | TeachingAnswer;

export interface Investigation {
  id: string;
  user_id: string;
  question: string;
  format: InvestigationFormat;
  answer: InvestigationAnswer;
  citations: Citation[];
  is_saved: boolean;
  credits_used: number;
  created_at: string;
  updated_at: string;
}

export interface PublishedPost {
  id: string;
  user_id: string;
  title: string;
  excerpt: string | null;
  content: InvestigationAnswer;
  tags: string[];
  cover_image_url: string | null;
  status: PostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublishedPostWithProfile extends PublishedPost {
  profiles: Pick<Profile, 'display_name' | 'avatar_url' | 'is_verified'>;
}

export interface DailyMystery {
  id: string;
  question: string;
  teaser: string;
  format: InvestigationFormat;
  generated_at: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  status: string;
  price_id: string;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

// API response types
export interface SearchVersesResult {
  id: number;
  book_id: number;
  book_name: string;
  chapter: number;
  verse_number: number;
  text: string;
  rank: number;
}

// Rate limiting
export interface RateLimit {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

// Credits cost by format
export const CREDITS_COST: Record<InvestigationFormat, number> = {
  document: 3,
  timeline: 2,
  pattern: 4,
  teaching: 3,
};

// Free tier limits
export const FREE_TIER_CREDITS = 10;
export const PRO_TIER_MONTHLY_CREDITS = 100;
