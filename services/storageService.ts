import { InterviewSession } from "../types";

const STORAGE_KEY = 'gemini_mock_interview_history';
const API_URL = 'http://localhost:5000/api/sessions'; // Default local Node server

/**
 * Hybrid Storage Service
 * 1. Attempts to communicate with Node.js + MongoDB backend.
 * 2. Automatically falls back to LocalStorage if backend is offline.
 */

export const saveSession = async (session: InterviewSession): Promise<void> => {
  // Update Local Cache immediately (Optimistic UI / Offline support)
  saveToLocal(session);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session)
    });
    
    if (!response.ok) {
      throw new Error(`Backend responded with ${response.status}`);
    }
  } catch (error) {
    console.warn("Backend offline or unreachable. Data saved locally only.", error);
    // We don't throw here, so the app continues working for the user even without the backend running.
  }
};

export const getSessions = async (): Promise<InterviewSession[]> => {
  try {
    // Attempt to fetch from Backend
    const response = await fetch(API_URL, { signal: AbortSignal.timeout(2000) }); // 2s timeout for quick fallback
    if (!response.ok) throw new Error('Backend fetch failed');
    
    const data = await response.json();
    
    // Sync backend data to local cache
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    
    return data;
  } catch (error) {
    console.warn("Backend offline. Serving from LocalStorage.", error);
    // Fallback to LocalStorage
    return getHistoryLocal().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
};

export const getSessionById = async (id: string): Promise<InterviewSession | undefined> => {
  try {
    const response = await fetch(`${API_URL}/${id}`, { signal: AbortSignal.timeout(2000) });
    if (!response.ok) throw new Error('Backend fetch failed');
    return await response.json();
  } catch (error) {
    const history = getHistoryLocal();
    return history.find(s => s.sessionId === id);
  }
};

// --- Local Storage Helpers (Offline Fallback) ---

const saveToLocal = (session: InterviewSession) => {
  const history = getHistoryLocal();
  const existingIndex = history.findIndex(s => s.sessionId === session.sessionId);
  
  if (existingIndex >= 0) {
    history[existingIndex] = session;
  } else {
    history.push(session);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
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