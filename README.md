# NPC World

## 프로젝트 개요

Next.js 기반 웹 프로젝트입니다. NPC/캐릭터 월드 형태의 서비스를 실험하기 위한 저장소로, 프론트엔드 화면 구성과 API 연동 구조를 확장할 수 있도록 구성했습니다.

## 기술 스택

- Frontend: Next.js, React, TypeScript
- Styling: 프로젝트 설정에 맞는 CSS/Tailwind 계열 구성
- Backend/Data: Supabase/PostgreSQL 연동 가능 구조

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속해 확인합니다.

## 저장소 관리 기준

- Supabase URL, API Key 등 민감한 값은 `.env`로 관리합니다.
- `.env.example`에는 실제 키가 아닌 placeholder만 남깁니다.
