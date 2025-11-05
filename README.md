# AWS SSA 시험 준비 앱

AWS SSA 시험 문제를 풀 수 있는 Next.js 앱입니다.

## 주요 기능

- 📚 주제별 문제 선택 (EC2, S3, Lambda 등 25개 주제)
- 🎲 랜덤 문제 풀이
- ✅ 여러 정답 선택 지원
- 📖 정답 확인 및 상세 설명
- 📝 풀었던 문제 다시 확인하기
- 📱 모바일 최적화 UI

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어주세요.

## Vercel 배포

### 방법 1: Vercel CLI 사용

```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel
```

### 방법 2: GitHub 연동

1. GitHub에 저장소 푸시
2. [Vercel](https://vercel.com)에 로그인
3. "New Project" → GitHub 저장소 선택
4. 자동으로 Next.js 감지 및 배포

## 프로젝트 구조

```
aws-ssa/
├── data/
│   └── questions.json        # 문제 데이터 (723개 문제)
├── pages/
│   ├── index.tsx             # 주제 선택 페이지
│   ├── review.tsx            # 풀었던 문제 보기
│   ├── quiz/[topic].tsx      # 문제 풀이 페이지
│   └── api/
│       └── load-questions.ts # 문제 로드 API
├── styles/                   # CSS 모듈
├── types/                    # TypeScript 타입 정의
└── utils/                    # 유틸리티 함수
```

## 사용 방법

1. 메인 페이지에서 학습할 AWS 서비스 주제를 선택합니다
2. 선택한 주제의 문제가 랜덤으로 표시됩니다
3. 답을 선택하고 "답 확인" 버튼을 클릭합니다
4. 정답 여부와 설명을 확인한 후 "다음 문제" 버튼을 클릭합니다
5. "풀었던 문제 보기"에서 풀었던 문제들을 다시 확인할 수 있습니다

## 기술 스택

- Next.js 14
- React 18
- TypeScript
- CSS Modules
- LocalStorage (답변 저장)

## 라이선스

MIT
