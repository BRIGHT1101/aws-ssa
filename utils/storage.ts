import { Question } from '@/types';

// 로컬 스토리지에서 문제 데이터를 가져오는 함수
export function getQuestionsFromStorage(): Question[] {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem('aws-ssa-questions');
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

// 문제 데이터를 로컬 스토리지에 저장하는 함수
export function saveQuestionsToStorage(questions: Question[]): void {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem('aws-ssa-questions', JSON.stringify(questions));
}

// 문제 데이터를 초기화하는 함수
export function clearQuestionsFromStorage(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('aws-ssa-questions');
}

// 사용자의 답변을 저장하는 함수 (배열 지원)
export function saveUserAnswer(questionId: string, answer: number | number[]): void {
  if (typeof window === 'undefined') return;
  
  const answers = getUserAnswers();
  answers[questionId] = Array.isArray(answer) ? answer : [answer];
  localStorage.setItem('aws-ssa-answers', JSON.stringify(answers));
}

// 사용자의 답변을 가져오는 함수 (배열 반환)
export function getUserAnswers(): Record<string, number[]> {
  if (typeof window === 'undefined') return {};
  
  const stored = localStorage.getItem('aws-ssa-answers');
  if (!stored) return {};
  
  try {
    const parsed = JSON.parse(stored);
    // 기존 단일 값 형식을 배열로 변환
    const converted: Record<string, number[]> = {};
    Object.keys(parsed).forEach(key => {
      const value = parsed[key];
      converted[key] = Array.isArray(value) ? value : [value];
    });
    return converted;
  } catch {
    return {};
  }
}

// 답변 기록 초기화
export function clearUserAnswers(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('aws-ssa-answers');
}

// 풀었던 문제 목록에 추가
export interface SolvedQuestion {
  questionId: string;
  topic: string;
  question: string;
  selectedAnswers: number[];
  correctAnswers: number[];
  isCorrect: boolean;
  timestamp: number;
}

export function addSolvedQuestion(question: SolvedQuestion): void {
  if (typeof window === 'undefined') return;
  
  const solved = getSolvedQuestions();
  // 이미 있는 문제면 업데이트, 없으면 추가
  const existingIndex = solved.findIndex(q => q.questionId === question.questionId);
  if (existingIndex >= 0) {
    solved[existingIndex] = question;
  } else {
    solved.push(question);
  }
  // 최신순으로 정렬
  solved.sort((a, b) => b.timestamp - a.timestamp);
  localStorage.setItem('aws-ssa-solved', JSON.stringify(solved));
}

// 풀었던 문제 목록 가져오기
export function getSolvedQuestions(): SolvedQuestion[] {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem('aws-ssa-solved');
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

// 풀었던 문제 목록 초기화
export function clearSolvedQuestions(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('aws-ssa-solved');
}

