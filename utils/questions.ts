import { Question } from '@/types';

// 주제별로 문제를 필터링하는 함수
export function filterQuestionsByTopic(
  questions: Question[],
  topicId: string
): Question[] {
  return questions.filter((q) => q.주제.toLowerCase() === topicId.toLowerCase());
}

// 문제를 섞는 함수
export function shuffleQuestions(questions: Question[]): Question[] {
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
