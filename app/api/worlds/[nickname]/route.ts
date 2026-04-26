import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/db/supabase';

// Next.js 16: params는 Promise 형태
type RouteCtx = { params: Promise<{ nickname: string }> };

export async function GET(_req: NextRequest, ctx: RouteCtx) {
  const { nickname } = await ctx.params;
  const db = getServerSupabase();

  const { data: world, error } = await db
    .from('worlds')
    .select(
      `
        *,
        world_characters (
          id,
          ordinal,
          display_name,
          preset:character_presets (
            id,
            default_name,
            persona,
            voice_tone_tag,
            style_pack
          )
        )
      `,
    )
    .eq('nickname', nickname)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!world) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  // 방문 시간 갱신 (fire-and-forget, 실패해도 응답에는 영향 없음)
  void db
    .from('worlds')
    .update({ last_visited_at: new Date().toISOString() })
    .eq('id', world.id);

  return NextResponse.json({ world });
}
