export interface Project {
  title: string;
  summary: string;
}

export interface ExtractedResumeData {
  candidateName: string;
  jobTitleTarget: string;
  yearsOfExperience: number;
  technicalSkills: string[];
  softSkills: string[];
  keyProjects: Project[];
}

export interface Question {
  category: 'Technical' | 'HR/Behavioral' | 'Project/Experience';
  skillArea: string;
  questionText: string;
}

export interface InterviewQuestionSet {
  questionSet: Question[];
}

export interface TurnAnalysis {
  scoreOutOf10: number;
  turnAnalysis: string;
  idealAnswer: string;
  nextQuestion: string;
}

export interface UserAnswer {
  question: string;
  answer: string;
  analysis: string;
  idealAnswer: string;
  score: number;
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface InterviewSession {
  sessionId: string;
  userId: string;
  date: string; // ISO string
  extractedInfo: ExtractedResumeData;
  difficulty: Difficulty;
  questions: Question[];
  userAnswers: UserAnswer[];
  finalScore: number;
  summaryFeedback: string;
  status: 'completed' | 'in_progress';
}

export interface User {
  id: string;
  name: string;
}

export type AppScreen = 'login' | 'dashboard' | 'resumeInput' | 'difficultyInput' | 'interview' | 'result';