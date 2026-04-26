import { z } from 'zod';

export const SceneId = z.enum([
  'park_walk',
  'cafe_table',
  'rooftop_night',
  'room_rain',
  'beach',
  'forest',
]);
export type SceneId = z.infer<typeof SceneId>;

export const Weather = z.enum(['sunny', 'cloudy', 'rainy', 'snowy', 'starry']);
export type Weather = z.infer<typeof Weather>;

export const TimeOfDay = z.enum(['morning', 'afternoon', 'evening', 'night']);
export type TimeOfDay = z.infer<typeof TimeOfDay>;

export const Mood = z.enum([
  'happy',
  'sad',
  'anxious',
  'calm',
  'playful',
  'tired',
]);
export type Mood = z.infer<typeof Mood>;

export const Expression = z.enum([
  'neutral',
  'smile',
  'laugh',
  'surprise',
  'sad',
  'think',
  'sleepy',
  'blush',
]);

export const Animation = z.enum([
  'idle',
  'walk',
  'jump',
  'wave',
  'nod',
  'shake_head',
  'sit',
  'stretch',
  'point',
]);

export const FxType = z.enum([
  'hearts',
  'stars',
  'rain_drop',
  'confetti',
  'zZ',
  'question_mark',
]);

export const CameraMove = z.enum([
  'zoom_in',
  'zoom_out',
  'pan_left',
  'pan_right',
  'shake_soft',
  'focus_actor',
]);

// actor = 'user' | character_id (월드의 world_characters.id)
export const Actor = z.string().min(1);

export const Beat = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('speech'),
    actor: Actor,
    line: z.string().min(1),
    expression: Expression,
  }),
  z.object({
    kind: z.literal('action'),
    actor: Actor,
    anim: Animation,
    holdMs: z.number().int().positive().max(5000).optional(),
  }),
  z.object({
    kind: z.literal('fx'),
    type: FxType,
    intensity: z.number().min(0).max(1),
  }),
  z.object({
    kind: z.literal('camera'),
    move: CameraMove,
    actor: Actor.optional(),
    durationMs: z.number().int().positive().max(5000),
  }),
  z.object({
    kind: z.literal('wait'),
    ms: z.number().int().positive().max(3000),
  }),
  z.object({
    kind: z.literal('sceneTransition'),
    to: SceneId,
    durationMs: z.number().int().positive().max(5000),
  }),
  z.object({
    kind: z.literal('weatherTransition'),
    to: Weather,
    durationMs: z.number().int().positive().max(5000),
  }),
]);
export type Beat = z.infer<typeof Beat>;

export const SceneDirective = z.object({
  mood: Mood,
  affinityDelta: z.record(Actor, z.number().int().min(-3).max(3)).default({}),
  beats: z.array(Beat).min(1).max(16),
});
export type SceneDirective = z.infer<typeof SceneDirective>;

// 월드 생성 요청 (온보딩 완료 시 POST)
export const CreateWorldInput = z.object({
  nickname: z
    .string()
    .min(2)
    .max(20)
    .regex(/^[a-zA-Z0-9가-힣_-]+$/, '영문/숫자/한글/_/- 만 허용'),
  scene_id: SceneId,
  weather: Weather,
  time_of_day: TimeOfDay,
  character_preset_ids: z
    .array(z.string().min(1))
    .min(1, '최소 1명')
    .max(4, '최대 4명'),
});
export type CreateWorldInput = z.infer<typeof CreateWorldInput>;
