import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/db/supabase';
import { CreateWorldInput } from '@/lib/llm/schema';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = CreateWorldInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_input', detail: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { nickname, scene_id, weather, time_of_day, character_preset_ids } =
    parsed.data;

  const db = getServerSupabase();

  const { data: world, error: we } = await db
    .from('worlds')
    .insert({ nickname, scene_id, weather, time_of_day })
    .select()
    .single();

  if (we) {
    // 23505 = unique_violation (닉네임 중복)
    if (we.code === '23505') {
      return NextResponse.json(
        { error: 'nickname_taken' },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: we.message }, { status: 500 });
  }

  const charRows = character_preset_ids.map((preset_id, i) => ({
    world_id: world.id,
    preset_id,
    ordinal: i,
  }));

  const { error: ce } = await db.from('world_characters').insert(charRows);
  if (ce) {
    // best-effort rollback
    await db.from('worlds').delete().eq('id', world.id);
    return NextResponse.json({ error: ce.message }, { status: 500 });
  }

  return NextResponse.json({ world }, { status: 201 });
}
