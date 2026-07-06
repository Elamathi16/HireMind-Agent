export type UserRole = 'Student' | 'Interviewer' | 'Admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Document {
  id: string;
  name: string;
  size: string;
  category: string;
  tags: string[];
  uploadedAt: string;
  extractedText: string;
  chunks: string[];
  ownerEmail: string;
  status: 'processing' | 'ready' | 'failed';
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface QuestionFeedback {
  question: string;
  userAnswer: string;
  score: number; // 0-100
  feedback: string;
}

export interface InterviewSession {
  id: string;
  documentId?: string;
  jobTitle: string;
  questions: string[];
  currentQuestionIndex: number;
  answers: string[];
  feedbacks: QuestionFeedback[];
  finalScore?: number;
  finalSummary?: string;
  status: 'active' | 'completed';
  date: string;
}

export interface SyncAction {
  id: string;
  type: 'upload_resume' | 'save_interview' | 'delete_resume';
  payload: any;
  timestamp: number;
}
