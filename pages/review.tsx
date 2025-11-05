import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { getSolvedQuestions, clearSolvedQuestions, SolvedQuestion } from "@/utils/storage";
import styles from "@/styles/Review.module.css";

const TOPIC_DISPLAY_NAMES: Record<string, string> = {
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

export default function ReviewPage() {
  const router = useRouter();
  const [solvedQuestions, setSolvedQuestions] = useState<SolvedQuestion[]>([]);
  const [filter, setFilter] = useState<"all" | "correct" | "incorrect">("all");

  useEffect(() => {
    const solved = getSolvedQuestions();
    setSolvedQuestions(solved);
  }, []);

  const filteredQuestions = solvedQuestions.filter((q) => {
    if (filter === "correct") return q.isCorrect;
    if (filter === "incorrect") return !q.isCorrect;
    return true;
  });

  const handleClearAll = () => {
    if (confirm("정말 모든 기록을 삭제하시겠습니까?")) {
      clearSolvedQuestions();
      setSolvedQuestions([]);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatQuestionText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <Link href="/" className={styles.backLink}>
            ← 주제 선택
          </Link>
          <h1 className={styles.title}>풀었던 문제</h1>
          <div className={styles.stats}>
            전체: {solvedQuestions.length}개 | 정답:{" "}
            {solvedQuestions.filter((q) => q.isCorrect).length}개 | 오답:{" "}
            {solvedQuestions.filter((q) => !q.isCorrect).length}개
          </div>
        </div>

        {solvedQuestions.length === 0 ? (
          <div className={styles.empty}>
            <p>아직 풀었던 문제가 없습니다.</p>
            <Link href="/" className={styles.goToQuiz}>
              문제 풀러 가기
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.filters}>
              <button
                className={`${styles.filterButton} ${
                  filter === "all" ? styles.active : ""
                }`}
                onClick={() => setFilter("all")}
              >
                전체 ({solvedQuestions.length})
              </button>
              <button
                className={`${styles.filterButton} ${
                  filter === "correct" ? styles.active : ""
                }`}
                onClick={() => setFilter("correct")}
              >
                정답 ({solvedQuestions.filter((q) => q.isCorrect).length})
              </button>
              <button
                className={`${styles.filterButton} ${
                  filter === "incorrect" ? styles.active : ""
                }`}
                onClick={() => setFilter("incorrect")}
              >
                오답 ({solvedQuestions.filter((q) => !q.isCorrect).length})
              </button>
              <button className={styles.clearButton} onClick={handleClearAll}>
                전체 삭제
              </button>
            </div>

            <div className={styles.questionList}>
              {filteredQuestions.map((question, index) => (
                <div
                  key={question.questionId}
                  className={`${styles.questionItem} ${
                    question.isCorrect ? styles.correct : styles.incorrect
                  }`}
                  onClick={() => {
                    router.push(`/quiz/${question.topic}?review=${question.questionId}`);
                  }}
                >
                  <div className={styles.questionHeader}>
                    <span className={styles.topicBadge}>
                      {TOPIC_DISPLAY_NAMES[question.topic] || question.topic.toUpperCase()}
                    </span>
                    <span
                      className={`${styles.statusBadge} ${
                        question.isCorrect ? styles.correctBadge : styles.incorrectBadge
                      }`}
                    >
                      {question.isCorrect ? "정답" : "오답"}
                    </span>
                  </div>
                  <p className={styles.questionText}>
                    {formatQuestionText(question.question)}
                  </p>
                  <div className={styles.questionFooter}>
                    <span className={styles.selectedAnswer}>
                      선택한 답: {question.selectedAnswers.map(idx => String.fromCharCode(65 + idx)).join(', ')}
                    </span>
                    <span className={styles.correctAnswer}>
                      정답: {question.correctAnswers.map(idx => String.fromCharCode(65 + idx)).join(', ')}
                    </span>
                    <span className={styles.timestamp}>
                      {formatDate(question.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

