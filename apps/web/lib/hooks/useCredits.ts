'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Credits } from '@churchdox/database';

export function useCredits(userId: string | undefined) {
  const [credits, setCredits] = useState<Credits | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    loadCredits();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('credits-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'credits',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          loadCredits();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  async function loadCredits() {
    if (!userId) return;

    const { data } = await supabase
      .from('credits')
      .select('*')
      .eq('user_id', userId)
      .single();

    setCredits(data);
    setLoading(false);
  }

  return { credits, loading, refresh: loadCredits };
}
