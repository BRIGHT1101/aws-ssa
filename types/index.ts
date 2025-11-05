export interface Question {
  id?: string;
  주제: string;
  문제: string;
  선택지: string[];
  정답: string; // "A", "B", "C", "D"
  설명?: string;
  원본문제?: string;
}

export interface Topic {
  id: string;
  name: string;
  displayName: string;
}

// 호환성을 위한 변환 함수
export function convertQuestionToOldFormat(q: Question): OldQuestionFormat {
  const answerMap: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
  return {
    id: q.id || `q-${Math.random()}`,
    topic: q.주제,
    question: q.문제,
    options: q.선택지,
    correctAnswer: answerMap[q.정답] || 0,
    explanation: q.설명,
  };
}

interface OldQuestionFormat {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export const AVAILABLE_TOPICS: Topic[] = [
  { id: 'ec2', name: 'EC2', displayName: 'Amazon EC2' },
  { id: 's3', name: 'S3', displayName: 'Amazon S3' },
  { id: 'lambda', name: 'Lambda', displayName: 'AWS Lambda' },
  { id: 'rds', name: 'RDS', displayName: 'Amazon RDS' },
  { id: 'vpc', name: 'VPC', displayName: 'Amazon VPC' },
  { id: 'iam', name: 'IAM', displayName: 'AWS IAM' },
  { id: 'cloudfront', name: 'CloudFront', displayName: 'Amazon CloudFront' },
  { id: 'route53', name: 'Route53', displayName: 'Amazon Route 53' },
  { id: 'sns', name: 'SNS', displayName: 'Amazon SNS' },
  { id: 'sqs', name: 'SQS', displayName: 'Amazon SQS' },
  { id: 'ebs', name: 'EBS', displayName: 'Amazon EBS' },
];

