import type { GetServerSideProps } from "next";
import fs from "fs";
import path from "path";
import Link from "next/link";
import styles from "@/styles/TopicSelection.module.css";
import { Question } from "@/types";

interface TopicInfo {
  id: string;
  name: string;
  displayName: string;
  count: number;
}

interface TopicSelectionProps {
  topics: TopicInfo[];
}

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

export default function TopicSelection({ topics }: TopicSelectionProps) {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>AWS SSA</h1>
        <p className={styles.subtitle}>학습할 주제를 선택하세요</p>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link
            href="/review"
            style={{
              display: "inline-block",
              padding: "0.75rem 1.5rem",
              background: "rgba(255, 255, 255, 0.2)",
              color: "white",
              textDecoration: "none",
              borderRadius: "10px",
              fontSize: "0.875rem",
              fontWeight: 600,
              border: "2px solid rgba(255, 255, 255, 0.3)",
              transition: "all 0.2s",
            }}>
            풀었던 문제 보기 →
          </Link>
        </div>

        <div className={styles.topicsGrid}>
          {topics.map((topic) => (
            <Link
              key={topic.id}
              href={`/quiz/${topic.id}`}
              className={styles.topicCard}>
              <div className={styles.topicIcon}>
                {topic.name.charAt(0).toUpperCase()}
              </div>
              <h2 className={styles.topicName}>{topic.displayName}</h2>
              <p className={styles.topicId}>{topic.count}개 문제</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const jsonPath = path.join(process.cwd(), "data", "questions.json");

    if (!fs.existsSync(jsonPath)) {
      return {
        props: {
          topics: [],
        },
      };
    }

    const fileContent = fs.readFileSync(jsonPath, "utf-8");
    const questions: Question[] = JSON.parse(fileContent);

    // 주제별로 그룹화
    const topicMap = new Map<string, number>();
    questions.forEach((q) => {
      topicMap.set(q.주제, (topicMap.get(q.주제) || 0) + 1);
    });

    // 주제 목록 생성
    const topics: TopicInfo[] = Array.from(topicMap.entries())
      .map(([topicId, count]) => ({
        id: topicId,
        name: topicId,
        displayName: TOPIC_DISPLAY_NAMES[topicId] || topicId.toUpperCase(),
        count,
      }))
      .sort((a, b) => b.count - a.count); // 문제 개수 순으로 정렬

    return {
      props: {
        topics,
      },
    };
  } catch (error) {
    console.error("주제 로드 오류:", error);
    return {
      props: {
        topics: [],
      },
    };
  }
};
