import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/db/supabase';

const NICKNAME_REGEX = /^[a-zA-Z0-9가-힣_-]{2,20}$/;

export async function GET(req: NextRequest) {
  const nickname = req.nextUrl.searchParams.get('nickname')?.trim();

  if (!nickname) {
    return NextResponse.json({ error: 'nickname required' }, { status: 400 });
  }
  if (!NICKNAME_REGEX.test(nickname)) {
    return NextResponse.json({ error: 'invalid_format' }, { status: 400 });
  }

  const db = getServerSupabase();
  const { data, error } = await db
    .from('worlds')
    .select('id')
    .eq('nickname', nickname)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ exists: !!data });
}
