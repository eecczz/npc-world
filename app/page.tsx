'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type Status =
  | 'idle'
  | 'invalid'
  | 'checking'
  | 'available' // 새로 만들 수 있음
  | 'existing' // 기존 월드 있음 → 재입장
  | 'error';

type RemoteResult = {
  nickname: string; // 이 결과가 어느 닉네임에 대한 것인지 추적
  exists: boolean | null;
  error: string | null;
};

const NICKNAME_REGEX = /^[a-zA-Z0-9가-힣_-]{2,20}$/;
const INITIAL_REMOTE: RemoteResult = {
  nickname: '',
  exists: null,
  error: null,
};

export default function HomePage() {
  const router = useRouter();
  const [nickname, setNickname] = useState('');
  const [remote, setRemote] = useState<RemoteResult>(INITIAL_REMOTE);

  const trimmed = nickname.trim();
  const formatInvalid = trimmed.length > 0 && !NICKNAME_REGEX.test(trimmed);

  // 렌더 중 파생 — setState를 effect 내부에서 동기 호출하지 않기 위해
  const status: Status = !trimmed
    ? 'idle'
    : formatInvalid
      ? 'invalid'
      : remote.nickname !== trimmed
        ? 'checking'
        : remote.error
          ? 'error'
          : remote.exists
            ? 'existing'
            : 'available';

  // 외부 시스템(API) 동기화. setState는 fetch 콜백 안에서만.
  useEffect(() => {
    if (!trimmed || formatInvalid) return;

    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/worlds/check?nickname=${encodeURIComponent(trimmed)}`,
          { signal: ctrl.signal },
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const { exists } = (await res.json()) as { exists: boolean };
        setRemote({ nickname: trimmed, exists, error: null });
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
        setRemote({
          nickname: trimmed,
          exists: null,
          error: (e as Error).message,
        });
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [trimmed, formatInvalid]);

  const canSubmit = status === 'available' || status === 'existing';
  const cta = useMemo(() => {
    switch (status) {
      case 'available':
        return '내 세계 만들기';
      case 'existing':
        return '내 세계로 돌아가기';
      default:
        return '입장';
    }
  }, [status]);

  const hint = useMemo(() => {
    switch (status) {
      case 'idle':
        return '영문/숫자/한글 2~20자';
      case 'invalid':
        return '2~20자, 영문·숫자·한글·_·- 만 사용할 수 있어';
      case 'checking':
        return '확인 중…';
      case 'available':
        return '아직 아무도 쓰지 않은 이름이야. 새로 세계를 열까?';
      case 'existing':
        return '이미 존재하는 세계야. 이어서 들어갈 수 있어.';
      case 'error':
        return remote.error ?? '문제가 생겼어. 잠시 후 다시 해줘.';
    }
  }, [status, remote.error]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    if (status === 'existing') {
      router.push(`/world?nickname=${encodeURIComponent(trimmed)}`);
    } else if (status === 'available') {
      router.push(`/onboarding?nickname=${encodeURIComponent(trimmed)}`);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-16">
      <section className="w-full max-w-xl flex flex-col items-center gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
            내 세계에 들어오기
          </h1>
          <p className="text-base sm:text-lg text-foreground/70 leading-relaxed">
            풍경·날씨·친구들이 너를 기다려.
            <br />
            닉네임 하나면 돼.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="w-full flex flex-col items-stretch gap-4"
        >
          <label className="sr-only" htmlFor="nickname">
            닉네임
          </label>
          <input
            id="nickname"
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="닉네임을 입력해줘"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full rounded-2xl bg-white/70 backdrop-blur-sm border border-white/80 shadow-[0_8px_30px_rgba(150,120,200,0.15)] px-6 py-5 text-xl text-center focus:outline-none focus:ring-2 focus:ring-pastel-lilac/80 transition"
            maxLength={20}
          />

          <p
            className={`text-center text-sm min-h-[1.25rem] transition-colors ${
              status === 'invalid' || status === 'error'
                ? 'text-rose-500'
                : status === 'available'
                  ? 'text-emerald-600'
                  : status === 'existing'
                    ? 'text-indigo-500'
                    : 'text-foreground/50'
            }`}
          >
            {hint}
          </p>

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-2 rounded-full bg-foreground text-background py-4 text-base font-medium shadow-[0_8px_20px_rgba(60,50,80,0.25)] transition enabled:hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {cta}
          </button>
        </form>

        <footer className="text-xs text-foreground/40 text-center leading-relaxed max-w-sm">
          닉네임만으로 들어가는 서비스야. 다른 사람이 같은 닉네임을 입력하면
          같은 세계로 들어갈 수 있어. 소중한 이름은 지켜서 기억해 줘.
        </footer>
      </section>
    </main>
  );
}
