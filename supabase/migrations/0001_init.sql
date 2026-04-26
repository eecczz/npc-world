-- NPC World initial schema
-- Requires: pgvector, citext, pgcrypto

create extension if not exists vector;
create extension if not exists citext;
create extension if not exists pgcrypto;

-- ========================================
-- worlds: 닉네임 하나 = 한 월드
-- ========================================
create table worlds (
  id              uuid primary key default gen_random_uuid(),
  nickname        citext unique not null,
  scene_id        text not null,
  weather         text not null,
  time_of_day     text not null,
  created_at      timestamptz not null default now(),
  last_visited_at timestamptz not null default now()
);

-- ========================================
-- character_presets: 프리셋 NPC 카탈로그
-- ========================================
create table character_presets (
  id              text primary key,
  default_name    text not null,
  persona         text not null,
  voice_tone_tag  text not null,
  style_pack      jsonb not null
);

-- ========================================
-- world_characters: 월드에 배치된 NPC 인스턴스
-- ========================================
create table world_characters (
  id            uuid primary key default gen_random_uuid(),
  world_id      uuid not null references worlds(id) on delete cascade,
  preset_id     text not null references character_presets(id),
  display_name  text,
  ordinal       int not null,
  unique (world_id, preset_id)
);

create index world_characters_world_idx on world_characters (world_id);

-- ========================================
-- sessions: 한 번의 입장 ~ 종료
-- ========================================
create table sessions (
  id          uuid primary key default gen_random_uuid(),
  world_id    uuid not null references worlds(id) on delete cascade,
  started_at  timestamptz not null default now(),
  ended_at    timestamptz
);

create index sessions_world_idx on sessions (world_id);

-- ========================================
-- messages: 대화 로그. assistant의 경우 beats_json에 Scene Directive 원본 저장
-- ========================================
create table messages (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references sessions(id) on delete cascade,
  role         text not null check (role in ('user', 'assistant')),
  scene_id     text,
  weather      text,
  mood         text,
  content_raw  text,
  beats_json   jsonb,
  created_at   timestamptz not null default now()
);

create index messages_session_idx on messages (session_id, created_at);

-- ========================================
-- memories: 장기 기억. character_id null = 월드 공용, 있으면 해당 NPC 귀속
-- voyage-3 embedding = 1024 dims
-- ========================================
create table memories (
  id                uuid primary key default gen_random_uuid(),
  world_id          uuid not null references worlds(id) on delete cascade,
  character_id      uuid references world_characters(id) on delete cascade,
  summary           text not null,
  mood              text,
  embedding         vector(1024) not null,
  created_at        timestamptz not null default now(),
  last_recalled_at  timestamptz
);

create index memories_world_idx on memories (world_id);
create index memories_character_idx on memories (character_id);
create index memories_embedding_idx on memories using ivfflat (embedding vector_cosine_ops) with (lists = 100);
