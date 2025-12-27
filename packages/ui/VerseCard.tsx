import React from 'react';
import { formatVerseRef } from '@churchdox/utils';
import type { Citation, VerseWithBook } from '@churchdox/database';
import { Card } from './Card';
import { Small } from './Typography';

interface VerseCardProps {
  verse: VerseWithBook | Citation;
  onClick?: () => void;
  showReference?: boolean;
}

export function VerseCard({ verse, onClick, showReference = true }: VerseCardProps) {
  const ref = 'book_name' in verse
    ? formatVerseRef(verse.book_name, verse.chapter, verse.verse_number)
    : formatVerseRef(verse.book, verse.chapter, verse.verse);

  return (
    <Card onClick={onClick} hoverable={!!onClick} className="mb-3">
      {showReference && (
        <Small className="font-semibold text-blue-600 dark:text-blue-400 block mb-2">
          {ref}
        </Small>
      )}
      <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
        {verse.text}
      </p>
    </Card>
  );
}

interface CitationListProps {
  citations: Citation[];
  title?: string;
}

export function CitationList({ citations, title = 'Key Verses' }: CitationListProps) {
  if (citations.length === 0) return null;

  return (
    <div className="mt-6">
      <h4 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">{title}</h4>
      {citations.map((citation, index) => (
        <VerseCard key={index} verse={citation} />
      ))}
    </div>
  );
}
