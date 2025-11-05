import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Question } from "@/types";
import { filterQuestionsByTopic, shuffleQuestions } from "@/utils/questions";
import { saveUserAnswer, getUserAnswers, addSolvedQuestion, SolvedQuestion } from "@/utils/storage";
import styles from "@/styles/Quiz.module.css";
import Link from "next/link";

export default function QuizPage() {
  const router = useRouter();
  const { topic } = router.query;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, number[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!topic) return;

    const loadQuestions = async () => {
      setIsLoading(true);

      try {
        // 서버의 JSON 파일에서 로드
        const response = await fetch("/api/load-questions");
        if (!response.ok) {
          throw new Error("문제를 불러올 수 없습니다.");
        }

        const data = await response.json();
        if (!data.success || !data.questions) {
          throw new Error("문제 데이터가 없습니다.");
        }

        // 주제별로 필터링
        const filteredQuestions = filterQuestionsByTopic(
          data.questions,
          topic as string
        );

        if (filteredQuestions.length === 0) {
          alert("해당 주제의 문제가 없습니다.");
          router.push("/");
          return;
        }

        // 랜덤으로 섞기
        const shuffled = shuffleQuestions(filteredQuestions);
        // 각 문제에 고유 ID 할당 (문제 텍스트 기반)
        const questionsWithId = shuffled.map((q, idx) => ({
          ...q,
          id: q.id || `q-${q.주제}-${q.문제.substring(0, 50).replace(/\s+/g, '-').replace(/[^a-zA-Z0-9가-힣-]/g, '')}-${idx}`,
        }));
        setQuestions(questionsWithId);
        const savedAnswers = getUserAnswers();
        // 저장된 답변을 배열 형식으로 변환
        const convertedAnswers: Record<string, number[]> = {};
        Object.keys(savedAnswers).forEach(key => {
          const value = savedAnswers[key];
          convertedAnswers[key] = Array.isArray(value) ? value : [value];
        });
        setUserAnswers(convertedAnswers);
        setIsLoading(false);
      } catch (error) {
        console.error("문제 로드 실패:", error);
        alert("문제를 불러오는 중 오류가 발생했습니다.");
        router.push("/");
      }
    };

    loadQuestions();
  }, [topic, router]);

  const currentQuestion = questions[currentIndex];
  
  // 정답을 숫자 배열로 변환 (A=0, B=1, C=2, D=3)
  // 여러 정답이 있는 경우 처리 (예: "A,B" 또는 "A,C")
  const getCorrectAnswerIndices = (): number[] => {
    if (!currentQuestion?.정답) return [];
    const answerMap: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
    const answers = currentQuestion.정답.split(',').map(a => a.trim());
    return answers.map(a => answerMap[a]).filter(idx => idx !== undefined);
  };

  const correctAnswerIndices = getCorrectAnswerIndices();
  
  // 현재 문제의 저장된 답변 로드 (문제가 변경될 때만 실행)
  useEffect(() => {
    if (currentQuestion) {
      const questionId = currentQuestion.id || `q-${currentIndex}`;
      // 새 문제이므로 선택 초기화 (저장된 답변이 있어도 표시하지 않음)
      setSelectedAnswers([]);
      setShowExplanation(false);
    } else {
      setSelectedAnswers([]);
      setShowExplanation(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, currentQuestion]);

  // 모든 정답을 선택했는지 확인
  const isAllCorrectAnswersSelected = (): boolean => {
    if (selectedAnswers.length !== correctAnswerIndices.length) {
      return false;
    }
    // 선택한 답변이 정답과 정확히 일치하는지 확인 (순서 무관)
    const sortedSelected = [...selectedAnswers].sort();
    const sortedCorrect = [...correctAnswerIndices].sort();
    return JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
  };

  const handleAnswerToggle = (answerIndex: number) => {
    if (showExplanation) return;
    
    setSelectedAnswers(prev => {
      if (prev.includes(answerIndex)) {
        // 이미 선택된 경우 제거
        return prev.filter(idx => idx !== answerIndex);
      } else {
        // 선택되지 않은 경우 추가
        return [...prev, answerIndex];
      }
    });
  };

  const handleSubmit = () => {
    if (selectedAnswers.length === 0) {
      alert("답을 선택해주세요.");
      return;
    }

    // 답변 저장 (배열로 저장)
    const questionId = currentQuestion.id || `q-${currentIndex}`;
    
    // 먼저 설명 표시
    setShowExplanation(true);
    
    // 그 다음 답변 저장
    const updatedAnswers = {
      ...userAnswers,
      [questionId]: selectedAnswers,
    };
    setUserAnswers(updatedAnswers);
    saveUserAnswer(questionId, selectedAnswers);
    
    // 풀었던 문제 목록에 추가
    const solvedQuestion: SolvedQuestion = {
      questionId,
      topic: currentQuestion.주제,
      question: currentQuestion.문제,
      selectedAnswers,
      correctAnswers: correctAnswerIndices,
      isCorrect: isAllCorrectAnswersSelected(),
      timestamp: Date.now(),
    };
    addSolvedQuestion(solvedQuestion);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 마지막 문제면 다시 시작 (랜덤으로 섞기)
      const shuffled = shuffleQuestions([...questions]);
      setQuestions(shuffled);
      setCurrentIndex(0);
    }
    // useEffect에서 자동으로 답변 로드됨
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
    // useEffect에서 자동으로 답변 로드됨
  };

  const getTopicName = () => {
    const topicDisplayNames: Record<string, string> = {
      ec2: "Amazon EC2",
      s3: "Amazon S3",
      lambda: "AWS Lambda",
      rds: "Amazon RDS",
      vpc: "Amazon VPC",
      iam: "AWS IAM",
      cloudfront: "Amazon CloudFront",
      route53: "Amazon Route 53",
      sns: "Amazon SNS",
      sqs: "Amazon SQS",
      ebs: "Amazon EBS",
    };
    return (
      topicDisplayNames[topic as string] || (topic as string).toUpperCase()
    );
  };

  // 문제 텍스트를 마침표마다 줄바꿈 처리
  const formatQuestionText = (text: string): string => {
    return text.replace(/\./g, '.\n');
  };

  // 설명 텍스트에서 URL을 링크로 변환
  const formatExplanationText = (text: string): JSX.Element[] => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts: (string | JSX.Element)[] = [];
    let lastIndex = 0;
    let match;

    while ((match = urlRegex.exec(text)) !== null) {
      // URL 이전의 텍스트 추가
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      
      // URL을 "참고링크"로 표시
      const url = match[0];
      parts.push(
        <a
          key={match.index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.referenceLink}
        >
          참고링크
        </a>
      );
      lastIndex = match.index + url.length;
    }

    // 마지막 URL 이후의 텍스트 추가
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    // URL이 없으면 원본 텍스트 반환
    if (parts.length === 0) {
      return [<span key="text">{text}</span>];
    }

    return parts.map((part, idx) => 
      typeof part === 'string' ? <span key={idx}>{part}</span> : part
    );
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>로딩 중...</div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1>문제가 없습니다</h1>
          <Link href="/" className={styles.backButton}>
            메인으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <Link href="/" className={styles.backLink}>
            ← 주제 선택
          </Link>
          <h1 className={styles.topicTitle}>{getTopicName()}</h1>
          <div className={styles.progress}>
            랜덤 문제 ({currentIndex + 1} / {questions.length})
          </div>
        </div>

        <div className={styles.questionCard}>
          <div className={styles.questionNumber}>문제 {currentIndex + 1}</div>
          <h2 className={styles.questionText}>
            {formatQuestionText(currentQuestion.문제).split('\n').map((line, idx, arr) => (
              <span key={idx}>
                {line}
                {idx < arr.length - 1 && <br />}
              </span>
            ))}
          </h2>

          <div className={styles.options}>
            {currentQuestion.선택지.map((option, index) => {
              const isSelected = selectedAnswers.includes(index);
              const isCorrectOption = correctAnswerIndices.includes(index);
              let optionClass = styles.option;

              if (showExplanation) {
                if (isCorrectOption) {
                  optionClass += ` ${styles.correct}`;
                } else if (isSelected && !isCorrectOption) {
                  optionClass += ` ${styles.incorrect}`;
                }
              } else if (isSelected) {
                optionClass += ` ${styles.selected}`;
              }

              return (
                <button
                  key={index}
                  className={optionClass}
                  onClick={() => handleAnswerToggle(index)}
                  disabled={showExplanation}>
                  <span className={styles.optionLabel}>
                    {String.fromCharCode(65 + index)}.
                  </span>
                  <span className={styles.optionText}>{option}</span>
                  {showExplanation && isCorrectOption && (
                    <span className={styles.correctMark}>✓</span>
                  )}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className={styles.explanation}>
              <h3 className={styles.explanationTitle}>
                {isAllCorrectAnswersSelected()
                  ? "✅ 정답입니다!"
                  : "❌ 틀렸습니다"}
              </h3>
              <p className={styles.multipleAnswers}>
                정답: {correctAnswerIndices.map(idx => String.fromCharCode(65 + idx)).join(', ')}
                {!isAllCorrectAnswersSelected() && selectedAnswers.length > 0 && (
                  <span className={styles.selectedInfo}>
                    {' '}(선택하신 답: {selectedAnswers.map(idx => String.fromCharCode(65 + idx)).join(', ')})
                  </span>
                )}
              </p>
              {currentQuestion.설명 && (
                <p className={styles.explanationText}>
                  {formatExplanationText(currentQuestion.설명)}
                </p>
              )}
              {currentQuestion.원본문제 && (
                <p className={styles.referenceLinkContainer}>
                  <a
                    href={currentQuestion.원본문제}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.referenceLink}
                  >
                    참고링크
                  </a>
                </p>
              )}
            </div>
          )}

          <div className={styles.controls}>
            <button
              className={styles.prevButton}
              onClick={handlePrev}
              disabled={currentIndex === 0}>
              이전
            </button>

              {!showExplanation ? (
                <button
                  className={styles.submitButton}
                  onClick={handleSubmit}
                  disabled={selectedAnswers.length === 0}>
                  답 확인
                </button>
              ) : (
              <button className={styles.nextButton} onClick={handleNext}>
                {currentIndex === questions.length - 1
                  ? "다시 시작"
                  : "다음 문제"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
