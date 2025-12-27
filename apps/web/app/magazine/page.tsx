'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navigation } from '@/components/Navigation';
import { Container, Card, LoadingSpinner } from '@churchdox/ui';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@churchdox/utils';
import type { PublishedPostWithProfile } from '@churchdox/database';

const DESK_TAGS = {
  patterns: ['Pattern', 'Prophecy'],
  empires: ['Empires', 'Kingdoms'],
  covenant: ['Covenant', 'Promise'],
  justice: ['Justice', 'Law'],
  leadership: ['Leadership', 'Kings'],
  wisdom: ['Wisdom', 'Proverbs'],
  warfare: ['Warfare', 'Battle'],
  prophecy: ['Prophecy', 'Future'],
};

export default function MagazinePage() {
  const supabase = createClient();
  const [posts, setPosts] = useState<PublishedPostWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDesk, setSelectedDesk] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
  }, [selectedDesk]);

  const loadPosts = async () => {
    setLoading(true);

    let query = supabase
      .from('published_posts')
      .select(
        `
        *,
        profiles:user_id (display_name, avatar_url, is_verified)
      `
      )
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(20);

    if (selectedDesk) {
      const deskTags = DESK_TAGS[selectedDesk as keyof typeof DESK_TAGS] || [];
      query = query.overlaps('tags', deskTags);
    }

    const { data } = await query;

    if (data) {
      setPosts(data as any);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Container className="py-6">
          <h1 className="text-3xl font-bold mb-6">Magazine</h1>

          {/* Desk filters */}
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedDesk(null)}
              className={`px-4 py-2 rounded-lg ${
                !selectedDesk
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {Object.keys(DESK_TAGS).map((desk) => (
              <button
                key={desk}
                onClick={() => setSelectedDesk(desk)}
                className={`px-4 py-2 rounded-lg capitalize ${
                  selectedDesk === desk
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
                }`}
              >
                {desk}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                No posts published yet
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {posts.map((post) => (
                <Link key={post.id} href={`/magazine/${post.id}`}>
                  <Card hoverable className="h-full">
                    {post.cover_image_url && (
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="w-full h-48 object-cover rounded-lg mb-4"
                      />
                    )}
                    <h3 className="text-xl font-semibold mb-2">{post.title}</h3>
                    {post.excerpt && (
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {post.profiles && (
                        <>
                          <span>{post.profiles.display_name}</span>
                          {post.profiles.is_verified && (
                            <span className="text-blue-600">✓</span>
                          )}
                        </>
                      )}
                      <span>•</span>
                      <span>{formatDate(post.published_at!)}</span>
                    </div>
                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </main>
    </div>
  );
}
