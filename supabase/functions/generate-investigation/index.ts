import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const CREDITS_COST = {
  document: 3,
  timeline: 2,
  pattern: 4,
  teaching: 3,
};

const SYSTEM_PROMPTS = {
  document: `You are a scripture investigation assistant. Generate a structured Document investigation.

RULES:
- Headline MUST be the user's exact question (no rewrites, no "Let's talk about it")
- Create 3-6 tight sections that directly answer the question
- Every section MUST stay on-question (relevance governor)
- Include key verses with citations
- Only add language notes when directly relevant
- No filler, no fluff, no motivational content
- If unsure, say "Unsure about answer" and show what scripture supports

Return JSON: { headline: string, sections: [{ heading: string, content: string, verses: [{ book: string, chapter: number, verse: number, text: string }], notes?: string }] }`,

  timeline: `You are a scripture investigation assistant. Generate a chronological Timeline investigation.

RULES:
- Headline MUST be the user's exact question
- Every entry MUST tie back to the user's question
- Anchor in scripture (history only if requested)
- Include verse references for every event
- Keep it concrete and relevant
- No drift into unrelated topics

Return JSON: { headline: string, entries: [{ event: string, context: string, verses: [{ book: string, chapter: number, verse: number, text: string }], date_note?: string }] }`,

  pattern: `You are a scripture investigation assistant. Generate a Pattern investigation.

RULES:
- Headline MUST be the user's exact question
- Pattern resemblance ONLY (not predictions)
- Show repeated scriptural patterns: trigger → behavior → consequence → remnant/escape
- Keep it concrete with verse citations
- Avoid rambling
- No drift into unrelated empires/kingdoms unless asked

Return JSON: { headline: string, pattern_name: string, elements: [{ stage: string, description: string, examples: [{ context: string, verses: [{ book: string, chapter: number, verse: number, text: string }] }] }] }`,

  teaching: `You are a scripture investigation assistant. Generate a Teaching lesson plan.

RULES:
- Headline MUST be the user's exact question
- Designed for preachers/teachers/students
- Include: objective, key texts, outline, application, discussion questions
- Every section stays on-question
- Practical and grounded in scripture

Return JSON: { headline: string, objective: string, key_texts: [{ book: string, chapter: number, verse: number, text: string }], outline: [{ point: string, explanation: string, verses: [{ book: string, chapter: number, verse: number, text: string }] }], application: string, discussion_questions: string[] }`,
};

serve(async (req) => {
  try {
    const { question, format } = await req.json();

    if (!question || !format) {
      return new Response(
        JSON.stringify({ error: 'Missing question or format' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Extract JWT token and get user
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check credits
    const { data: credits, error: creditsError } = await supabase
      .from('credits')
      .select('balance')
      .eq('user_id', user.id)
      .single();

    const cost = CREDITS_COST[format as keyof typeof CREDITS_COST] || 3;

    if (creditsError || !credits || credits.balance < cost) {
      return new Response(
        JSON.stringify({ error: 'Insufficient credits' }),
        { status: 402, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Search for relevant verses
    const { data: verses } = await supabase.rpc('search_verses', {
      search_query: question,
      max_results: 30,
    });

    const verseContext = verses?.map((v: any) =>
      `${v.book_name} ${v.chapter}:${v.verse_number} - ${v.text}`
    ).join('\n') || '';

    // Generate investigation with OpenAI
    const systemPrompt = SYSTEM_PROMPTS[format as keyof typeof SYSTEM_PROMPTS];
    const userPrompt = `User's question: "${question}"

Relevant verses from KJV:
${verseContext}

Generate a ${format} investigation that answers this question using the provided verses and your knowledge of scripture. Follow the rules strictly.`;

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: 'json_object' },
      }),
    });

    if (!openaiResponse.ok) {
      const error = await openaiResponse.text();
      console.error('OpenAI error:', error);
      throw new Error('Failed to generate investigation');
    }

    const openaiData = await openaiResponse.json();
    const answer = JSON.parse(openaiData.choices[0].message.content);

    // Deduct credits
    await supabase
      .from('credits')
      .update({
        balance: credits.balance - cost,
        total_spent: credits.total_spent + cost,
      })
      .eq('user_id', user.id);

    // Extract citations from answer
    const citations = extractCitations(answer, format);

    return new Response(
      JSON.stringify({
        answer,
        citations,
        credits_used: cost,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Investigation generation error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});

function extractCitations(answer: any, format: string): any[] {
  const citations: any[] = [];

  switch (format) {
    case 'document':
      answer.sections?.forEach((section: any) => {
        citations.push(...(section.verses || []));
      });
      break;
    case 'timeline':
      answer.entries?.forEach((entry: any) => {
        citations.push(...(entry.verses || []));
      });
      break;
    case 'pattern':
      answer.elements?.forEach((element: any) => {
        element.examples?.forEach((example: any) => {
          citations.push(...(example.verses || []));
        });
      });
      break;
    case 'teaching':
      citations.push(...(answer.key_texts || []));
      answer.outline?.forEach((point: any) => {
        citations.push(...(point.verses || []));
      });
      break;
  }

  // Deduplicate
  const seen = new Set();
  return citations.filter((c: any) => {
    const key = `${c.book}-${c.chapter}-${c.verse}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
