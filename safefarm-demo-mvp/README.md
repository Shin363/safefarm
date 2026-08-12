# SafeFarm Demo MVP

## 서비스 소개

SafeFarm은 농촌 외국인 계절근로자가 작업 전 안전수칙을 쉽고 정확하게 익힐 수 있도록 돕는 다국어 안전교육 서비스입니다. 근로자는 베트남어 안전교육 영상을 시청하고 그림 퀴즈와 전자서명을 완료하며, 관리자는 교육 일정·근로자 이수 현황·교육 결과를 한 화면에서 관리할 수 있습니다.

현재 데모에는 예초기 작업 전 점검, 보호구 착용, 안전거리 유지 등 실제 농작업에 필요한 핵심 안전수칙을 담은 베트남어 교육 영상이 적용되어 있습니다.

### 주요 기능

- 외국인 근로자를 위한 다국어 안전교육 영상 제공
- 영상 건너뛰기 방지 및 시청 진행률 확인
- 그림 중심의 이해도 확인 퀴즈
- 교육 이수 전자서명 및 수료 확인
- 관리자용 교육 일정, 근로자, 이수 내역 관리
- 교육 결과 및 이수증 내보내기

## 실행

```bash
pnpm install
pnpm dev
```

`pnpm` 명령을 사용할 수 없는 Codex 환경에서는 다음 명령으로 실행합니다.

```bash
"/Users/sinseulbin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" node_modules/next/dist/bin/next dev
```

브라우저에서 아래 주소를 확인하세요.

- 관리자 대시보드: http://localhost:3000/admin
- 근로자 홈: http://localhost:3000/worker/demo-worker
- 시작 화면: http://localhost:3000

## 데모 흐름

1. 근로자 홈에서 오늘의 안전영상 시작
2. 영상 끝까지 시청
3. 그림 퀴즈 통과
4. 전자서명
5. 관리자 대시보드에서 완료 상태 확인

데이터는 브라우저 localStorage에 저장됩니다.

## 베트남어 안전교육 음성 생성

`.env.local.example`을 복사해 `.env.local`을 만들고 OpenAI API 키를 입력합니다.

```bash
cp .env.local.example .env.local
```

```dotenv
OPENAI_API_KEY=여기에_API_키_입력
```

다음 명령을 실행하면 `public/audio/may-cat-co-an-toan-vi.mp3`가 생성됩니다.

```bash
pnpm tts:vi
```
