import React from 'react';
import type {
  InvestigationAnswer,
  DocumentAnswer,
  TimelineAnswer,
  PatternAnswer,
  TeachingAnswer,
} from '@churchdox/database';
import { H1, H2, H3, Body } from './Typography';
import { Section } from './Card';
import { CitationList, VerseCard } from './VerseCard';

interface InvestigationRendererProps {
  answer: InvestigationAnswer;
  format: 'document' | 'timeline' | 'pattern' | 'teaching';
}

export function InvestigationRenderer({ answer, format }: InvestigationRendererProps) {
  switch (format) {
    case 'document':
      return <DocumentRenderer answer={answer as DocumentAnswer} />;
    case 'timeline':
      return <TimelineRenderer answer={answer as TimelineAnswer} />;
    case 'pattern':
      return <PatternRenderer answer={answer as PatternAnswer} />;
    case 'teaching':
      return <TeachingRenderer answer={answer as TeachingAnswer} />;
    default:
      return null;
  }
}

function DocumentRenderer({ answer }: { answer: DocumentAnswer }) {
  return (
    <div className="space-y-6">
      <H1>{answer.headline}</H1>
      {answer.sections.map((section, index) => (
        <Section key={index}>
          <H3 className="mb-3">{section.heading}</H3>
          <Body className="mb-4">{section.content}</Body>
          {section.verses.length > 0 && (
            <div className="space-y-2">
              {section.verses.map((verse, vIndex) => (
                <VerseCard key={vIndex} verse={verse} />
              ))}
            </div>
          )}
          {section.notes && (
            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-blue-900 dark:text-blue-200">
                <strong>Note:</strong> {section.notes}
              </p>
            </div>
          )}
        </Section>
      ))}
    </div>
  );
}

function TimelineRenderer({ answer }: { answer: TimelineAnswer }) {
  return (
    <div className="space-y-6">
      <H1>{answer.headline}</H1>
      <div className="relative pl-8 border-l-2 border-blue-500">
        {answer.entries.map((entry, index) => (
          <div key={index} className="mb-8 relative">
            <div className="absolute -left-10 w-4 h-4 bg-blue-500 rounded-full border-4 border-white dark:border-gray-900" />
            <H3 className="mb-2">{entry.event}</H3>
            {entry.date_note && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{entry.date_note}</p>
            )}
            <Body className="mb-3">{entry.context}</Body>
            <div className="space-y-2">
              {entry.verses.map((verse, vIndex) => (
                <VerseCard key={vIndex} verse={verse} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PatternRenderer({ answer }: { answer: PatternAnswer }) {
  return (
    <div className="space-y-6">
      <H1>{answer.headline}</H1>
      <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
        <H2 className="text-amber-900 dark:text-amber-200">Pattern: {answer.pattern_name}</H2>
      </div>
      {answer.elements.map((element, index) => (
        <Section key={index}>
          <H3 className="mb-3">{element.stage}</H3>
          <Body className="mb-4">{element.description}</Body>
          {element.examples.map((example, exIndex) => (
            <div key={exIndex} className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300 mb-3">{example.context}</p>
              <div className="space-y-2">
                {example.verses.map((verse, vIndex) => (
                  <VerseCard key={vIndex} verse={verse} />
                ))}
              </div>
            </div>
          ))}
        </Section>
      ))}
    </div>
  );
}

function TeachingRenderer({ answer }: { answer: TeachingAnswer }) {
  return (
    <div className="space-y-6">
      <H1>{answer.headline}</H1>

      <Section title="Objective">
        <Body>{answer.objective}</Body>
      </Section>

      <Section title="Key Texts">
        <div className="space-y-2">
          {answer.key_texts.map((verse, index) => (
            <VerseCard key={index} verse={verse} />
          ))}
        </div>
      </Section>

      <Section title="Outline">
        {answer.outline.map((point, index) => (
          <div key={index} className="mb-6">
            <H3 className="mb-2">
              {index + 1}. {point.point}
            </H3>
            <Body className="mb-3">{point.explanation}</Body>
            <div className="space-y-2">
              {point.verses.map((verse, vIndex) => (
                <VerseCard key={vIndex} verse={verse} />
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Application">
        <Body>{answer.application}</Body>
      </Section>

      <Section title="Discussion Questions">
        <ol className="list-decimal list-inside space-y-2">
          {answer.discussion_questions.map((question, index) => (
            <li key={index} className="text-gray-700 dark:text-gray-300">
              {question}
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
