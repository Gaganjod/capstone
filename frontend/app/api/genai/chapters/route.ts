import { NextResponse } from 'next/server';
import { generateNewAIChapter } from '@/lib/aiChapterGenerator';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { difficulty = 'MEDIUM', chapterNumber = 7, topic = '' } = body;

    const chapter = await generateNewAIChapter({
      chapterNumber: Number(chapterNumber) || 7,
      difficulty: (difficulty as any) || 'MEDIUM',
      topicHint: topic,
    });

    return NextResponse.json({ chapter });
  } catch (err: any) {
    console.error('Chapter generation route error:', err);
    return NextResponse.json({ error: err.message || 'Generation failed' }, { status: 500 });
  }
}
