'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { TouchGuard } from '@/components/TouchGuard';
import { NavigationGuard } from '@/components/NavigationGuard';
import { Button, TextArea, Select, Container } from '@churchdox/ui';
import { InvestigationRenderer } from '@churchdox/ui';
import { useAuth } from '@/lib/hooks/useAuth';
import { useCredits } from '@/lib/hooks/useCredits';
import {
  saveDraft,
  loadDraft,
  clearDraft,
  hasUnsavedChanges,
} from '@churchdox/utils';
import type { InvestigationFormat, InvestigationAnswer } from '@churchdox/database';

const FORMAT_OPTIONS = [
  { value: 'document', label: 'Document' },
  { value: 'timeline', label: 'Timeline' },
  { value: 'pattern', label: 'Pattern' },
  { value: 'teaching', label: 'Teaching' },
];

export default function HomePage() {
  const { user } = useAuth();
  const { credits } = useCredits(user?.id);
  const router = useRouter();

  const [question, setQuestion] = useState('');
  const [format, setFormat] = useState<InvestigationFormat>('document');
  const [answer, setAnswer] = useState<InvestigationAnswer | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  // Load draft on mount
  useEffect(() => {
    const draft = loadDraft();
    if (draft.question) {
      setQuestion(draft.question);
      setFormat(draft.format as InvestigationFormat);
      if (draft.answer) {
        setAnswer(draft.answer);
      }
    }
  }, []);

  // Auto-save draft every 3 seconds
  useEffect(() => {
    if (!question && !answer) return;

    const timer = setTimeout(() => {
      saveDraft(question, format, answer);
    }, 3000);

    return () => clearTimeout(timer);
  }, [question, format, answer]);

  const handleGenerate = async () => {
    if (!question.trim() || question.trim().length < 10) {
      setError('Question must be at least 10 characters');
      return;
    }

    if (!user) {
      router.push('/auth');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const response = await fetch('/api/investigations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, format }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate investigation');
      }

      const data = await response.json();
      setAnswer(data.answer);
      saveDraft(question, format, data.answer);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!answer || !user) return;

    try {
      const response = await fetch('/api/investigations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          format,
          answer,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save investigation');
      }

      clearDraft();
      router.push('/saved');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleReset = () => {
    if (
      hasUnsavedChanges() &&
      !confirm('Clear current investigation? This cannot be undone.')
    ) {
      return;
    }

    setQuestion('');
    setFormat('document');
    setAnswer(null);
    setError('');
    clearDraft();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <NavigationGuard when={hasUnsavedChanges() && !answer} />

      <TouchGuard enabled={isGenerating || !!answer}>
        <main className="flex-1 pb-32">
          <Container className="py-6">
            {!answer ? (
              <div className="chat-container">
                <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center">
                  What would you like to investigate?
                </h1>

                <div className="space-y-4">
                  <TextArea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a question about scripture..."
                    rows={4}
                    className="text-lg"
                  />

                  <Select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as InvestigationFormat)}
                    options={FORMAT_OPTIONS}
                    label="Investigation Format"
                  />

                  {error && (
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    </div>
                  )}

                  {credits && credits.balance === 0 && (
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <p className="text-sm text-amber-900 dark:text-amber-200">
                        You're out of credits.{' '}
                        <a href="/pricing" className="underline font-medium">
                          Upgrade to Pro
                        </a>{' '}
                        to continue.
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={handleGenerate}
                    isLoading={isGenerating}
                    fullWidth
                    size="lg"
                    disabled={!question.trim() || (credits?.balance ?? 0) === 0}
                  >
                    {isGenerating ? 'Generating...' : 'Investigate'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="investigation-content">
                <InvestigationRenderer answer={answer} format={format} />

                <div className="mt-8 space-y-3">
                  <Button onClick={handleSave} fullWidth>
                    Save Investigation
                  </Button>
                  <Button onClick={handleReset} variant="outline" fullWidth>
                    New Investigation
                  </Button>
                </div>
              </div>
            )}
          </Container>
        </main>
      </TouchGuard>
    </div>
  );
}
