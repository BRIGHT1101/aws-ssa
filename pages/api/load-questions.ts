import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import { Question } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const jsonPath = path.join(process.cwd(), 'data', 'questions.json');
    
    if (!fs.existsSync(jsonPath)) {
      return res.status(404).json({ 
        success: false,
        message: '문제 데이터 파일을 찾을 수 없습니다. data/questions.json 파일을 확인해주세요.' 
      });
    }

    const fileContent = fs.readFileSync(jsonPath, 'utf-8');
    const questions: Question[] = JSON.parse(fileContent);

    res.status(200).json({ 
      success: true,
      questions,
      count: questions.length
    });
  } catch (error: any) {
    console.error('JSON 파일 로드 오류:', error);
    res.status(500).json({ 
      success: false,
      message: '문제 데이터를 불러오는 중 오류가 발생했습니다',
      error: error.message 
    });
  }
}

