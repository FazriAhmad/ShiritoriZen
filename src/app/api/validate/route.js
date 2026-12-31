import { NextResponse } from 'next/server';
import { lookupWord } from '@/lib/jisho';

export async function GET(request) {
  const result = await lookupWord(new URL(request.url).searchParams.get('word'));
  return NextResponse.json(result, { status: result.unavailable ? 503 : 200 });
}
