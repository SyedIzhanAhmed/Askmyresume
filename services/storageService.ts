import { InterviewSession } from "../types";

const STORAGE_KEY = 'gemini_mock_interview_history';

/**
 * NOTE: This is a wrapper service. In a full production environment,
 * this would use the Firebase Web SDK to talk to Firestore.
 * 
 * Example Firestore implementation:
 * 
 * import { getFirestore, collection, addDoc, getDocs, query, where } from "firebase/firestore";
 * const db = getFirestore();
 * ...
 * await addDoc(collection(db, "users", userId, "interview_history"), session);
 * 
 * For this portable demo, we use LocalStorage so the app works immediately without API keys for Firebase.
 */

export const saveSession = async (session: InterviewSession): Promise<void> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const history = getHistoryLocal();
  // Check if update or new
  const existingIndex = history.findIndex(s => s.sessionId === session.sessionId);
  
  if (existingIndex >= 0) {
    history[existingIndex] = session;
  } else {
    history.push(session);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const getSessions = async (): Promise<InterviewSession[]> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return getHistoryLocal().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getSessionById = async (id: string): Promise<InterviewSession | undefined> => {
  const history = getHistoryLocal();
  return history.find(s => s.sessionId === id);
};

const getHistoryLocal = (): InterviewSession[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to parse history", e);
    return [];
  }
};
