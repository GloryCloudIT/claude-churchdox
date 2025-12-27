'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Container, Card, LoadingSpinner } from '@churchdox/ui';
import { createClient } from '@/lib/supabase/client';
import type { Book, Verse } from '@churchdox/database';

export default function ReadPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const bookSlug = searchParams?.get('book');
  const chapter = searchParams?.get('chapter');

  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooks();
  }, []);

  useEffect(() => {
    if (bookSlug) {
      loadBook(bookSlug);
    }
  }, [bookSlug]);

  useEffect(() => {
    if (selectedBook && chapter) {
      loadVerses(selectedBook.id, parseInt(chapter));
    }
  }, [selectedBook, chapter]);

  const loadBooks = async () => {
    const { data } = await supabase
      .from('books')
      .select('*')
      .order('sort_order');

    if (data) {
      setBooks(data);
    }
    setLoading(false);
  };

  const loadBook = async (slug: string) => {
    const { data } = await supabase
      .from('books')
      .select('*')
      .eq('slug', slug)
      .single();

    if (data) {
      setSelectedBook(data);
    }
  };

  const loadVerses = async (bookId: number, chapterNum: number) => {
    setLoading(true);
    const { data } = await supabase
      .from('verses')
      .select('*')
      .eq('book_id', bookId)
      .eq('chapter', chapterNum)
      .order('verse_number');

    if (data) {
      setVerses(data);
    }
    setLoading(false);
  };

  const handleBookSelect = (book: Book) => {
    router.push(`/read?book=${book.slug}&chapter=1`);
  };

  const handleChapterSelect = (chapterNum: number) => {
    if (!selectedBook) return;
    router.push(`/read?book=${selectedBook.slug}&chapter=${chapterNum}`);
  };

  if (loading && books.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  // Book list view
  if (!bookSlug) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1">
          <Container className="py-6">
            <h1 className="text-3xl font-bold mb-6">Scripture Library</h1>

            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Old Testament</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {books
                  .filter((b) => b.testament === 'OT')
                  .map((book) => (
                    <Card
                      key={book.id}
                      onClick={() => handleBookSelect(book)}
                      hoverable
                      className="cursor-pointer"
                    >
                      <p className="font-medium">{book.name}</p>
                      <p className="text-sm text-gray-500">
                        {book.chapter_count} chapters
                      </p>
                    </Card>
                  ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4">New Testament</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {books
                  .filter((b) => b.testament === 'NT')
                  .map((book) => (
                    <Card
                      key={book.id}
                      onClick={() => handleBookSelect(book)}
                      hoverable
                      className="cursor-pointer"
                    >
                      <p className="font-medium">{book.name}</p>
                      <p className="text-sm text-gray-500">
                        {book.chapter_count} chapters
                      </p>
                    </Card>
                  ))}
              </div>
            </div>
          </Container>
        </main>
      </div>
    );
  }

  // Chapter/verse view
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Container className="py-6">
          {selectedBook && (
            <>
              <div className="mb-6">
                <button
                  onClick={() => router.push('/read')}
                  className="text-blue-600 hover:text-blue-700 mb-2"
                >
                  ← Back to books
                </button>
                <h1 className="text-3xl font-bold">{selectedBook.name}</h1>
              </div>

              {/* Chapter selector */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-3">Chapters</h2>
                <div className="flex flex-wrap gap-2">
                  {Array.from(
                    { length: selectedBook.chapter_count },
                    (_, i) => i + 1
                  ).map((chNum) => (
                    <button
                      key={chNum}
                      onClick={() => handleChapterSelect(chNum)}
                      className={`px-4 py-2 rounded-lg ${
                        parseInt(chapter || '1') === chNum
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      {chNum}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verses */}
              {loading ? (
                <LoadingSpinner />
              ) : (
                <div className="space-y-4">
                  {verses.map((verse) => (
                    <div key={verse.id} className="flex gap-3">
                      <span className="font-semibold text-blue-600 w-8 flex-shrink-0">
                        {verse.verse_number}
                      </span>
                      <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                        {verse.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </Container>
      </main>
    </div>
  );
}
