'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navigation } from '@/components/Navigation';
import { Container, Card, LoadingSpinner } from '@churchdox/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { formatRelativeTime } from '@churchdox/utils';
import type { Investigation } from '@churchdox/database';

export default function SavedPage() {
  const { user } = useAuth();
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadInvestigations();
    }
  }, [user]);

  const loadInvestigations = async () => {
    try {
      const response = await fetch('/api/investigations');
      const data = await response.json();
      setInvestigations(data);
    } catch (error) {
      console.error('Failed to load investigations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 flex items-center justify-center">
          <Container>
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Sign in to view your saved investigations
              </p>
              <Link
                href="/auth"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign In
              </Link>
            </div>
          </Container>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Container className="py-6">
          <h1 className="text-3xl font-bold mb-6">Saved Investigations</h1>

          {loading ? (
            <LoadingSpinner />
          ) : investigations.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                No saved investigations yet
              </p>
              <Link
                href="/"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first investigation
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {investigations.map((inv) => (
                <Card key={inv.id} hoverable>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold flex-1">{inv.question}</h3>
                    <span className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded capitalize">
                      {inv.format}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {formatRelativeTime(inv.created_at)}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </main>
    </div>
  );
}
