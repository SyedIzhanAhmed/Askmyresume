import React, { useState, useEffect } from 'react';
import { AppScreen, InterviewSession, UserAnswer, User, Difficulty } from './types';
import Dashboard from './components/Dashboard';
import ResumeInput from './components/ResumeInput';
import DifficultySelection from './components/DifficultySelection';
import InterviewMode from './components/InterviewMode';
import ResultView from './components/ResultView';
import Login from './components/Login';
import * as geminiService from './services/geminiService';
import * as storageService from './services/storageService';
import { Sparkles, LogOut, FileText } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [screen, setScreen] = useState<AppScreen>('login');
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);
  const [tempResumeData, setTempResumeData] = useState<string | { data: string; mimeType: string } | null>(null);
  
  // Loading States
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [processingTurn, setProcessingTurn] = useState(false);
  const [generatingResult, setGeneratingResult] = useState(false);

  // Initial Load
  useEffect(() => {
    // Check for user in local storage
    const savedUser = localStorage.getItem('askmyresume_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setScreen('dashboard');
      loadSessions();
    }
  }, []);

  const loadSessions = async () => {
    setLoadingSessions(true);
    const data = await storageService.getSessions();
    setSessions(data);
    setLoadingSessions(false);
  };

  const handleLogin = (name: string) => {
    const newUser = { id: Date.now().toString(), name };
    setUser(newUser);
    localStorage.setItem('askmyresume_user', JSON.stringify(newUser));
    setScreen('dashboard');
    loadSessions();
  };

  const handleLogout = () => {
    localStorage.removeItem('askmyresume_user');
    setUser(null);
    setScreen('login');
  };

  // Step 1: Resume Submitted
  const handleResumeSubmit = (data: string | { data: string; mimeType: string }) => {
    setTempResumeData(data);
    setScreen('difficultyInput');
  };

  // Step 2: Difficulty Selected -> Start Analysis
  const handleDifficultySubmit = async (difficulty: Difficulty) => {
    if (!user || !tempResumeData) return;
    
    setAnalyzingResume(true);
    try {
      // 1. Parse Resume
      const parsedData = await geminiService.parseResume(tempResumeData);
      
      // 2. Generate Questions with Difficulty
      const questionSet = await geminiService.generateQuestions(parsedData, difficulty);
      
      // 3. Create Session Object
      const newSession: InterviewSession = {
        sessionId: Date.now().toString(),
        userId: user.id,
        date: new Date().toISOString(),
        extractedInfo: parsedData,
        difficulty: difficulty,
        questions: questionSet.questionSet,
        userAnswers: [],
        finalScore: 0,
        summaryFeedback: "",
        status: 'in_progress'
      };

      // 4. Save & Transition
      await storageService.saveSession(newSession);
      setCurrentSession(newSession);
      setSessions(prev => [newSession, ...prev]);
      setScreen('interview');
      setTempResumeData(null); // Clear temp data

    } catch (error) {
      alert("Failed to analyze resume. Please try again. Error: " + (error as Error).message);
    } finally {
      setAnalyzingResume(false);
    }
  };

  // Turn Handling
  const handleAnswerSubmit = async (answerText: string) => {
    if (!currentSession) return;

    setProcessingTurn(true);
    try {
      const currentQIndex = currentSession.userAnswers.length;
      const currentQ = currentSession.questions[currentQIndex];
      
      // Determine next question text for context
      const nextQIndex = currentQIndex + 1;
      const nextQText = nextQIndex < currentSession.questions.length 
        ? currentSession.questions[nextQIndex].questionText 
        : "END";

      // Call Gemini for Analysis
      const analysisResult = await geminiService.analyzeAnswer(
        currentQ.questionText,
        answerText,
        currentSession.extractedInfo,
        nextQText,
        currentSession.difficulty
      );

      // Update Session State
      const newAnswer: UserAnswer = {
        question: currentQ.questionText,
        answer: answerText,
        analysis: analysisResult.turnAnalysis,
        idealAnswer: analysisResult.idealAnswer,
        score: analysisResult.scoreOutOf10
      };

      const updatedSession: InterviewSession = {
        ...currentSession,
        userAnswers: [...currentSession.userAnswers, newAnswer]
      };

      setCurrentSession(updatedSession);
      await storageService.saveSession(updatedSession);

    } catch (error) {
      console.error("Turn Error", error);
      alert("Failed to process answer. Please try again.");
    } finally {
      setProcessingTurn(false);
    }
  };

  // Finalize
  const handleInterviewComplete = async () => {
    if (!currentSession) return;
    setGeneratingResult(true);
    try {
      // Generate Transcript
      const transcript = currentSession.userAnswers.map(ua => 
        `Q: ${ua.question}\nA: ${ua.answer}\nScore: ${ua.score}/10\nAnalysis: ${ua.analysis}`
      ).join('\n\n');

      const result = await geminiService.generateFinalFeedback(transcript);

      const finalizedSession: InterviewSession = {
        ...currentSession,
        finalScore: result.score,
        summaryFeedback: result.feedback,
        status: 'completed'
      };

      await storageService.saveSession(finalizedSession);
      setCurrentSession(finalizedSession);
      
      // Refresh list
      await loadSessions();
      
      setScreen('result');
    } catch (error) {
      console.error("Finalization Error", error);
      alert("Failed to generate final report.");
    } finally {
      setGeneratingResult(false);
    }
  };

  const handleSelectSession = (session: InterviewSession) => {
    setCurrentSession(session);
    if (session.status === 'completed') {
      setScreen('result');
    } else {
      setScreen('interview');
    }
  };

  if (screen === 'login') {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => setScreen('dashboard')}
          >
            <div className="bg-indigo-600 p-2 rounded-lg shadow-md group-hover:scale-110 transition-transform duration-200">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 tracking-tight">
              AskMyResume
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {user && <span className="text-sm font-medium text-slate-600 hidden sm:block">Hello, <span className="text-indigo-600">{user.name}</span></span>}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-8 relative">
        {/* Background decorative blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0 opacity-30">
           <div className="absolute top-10 left-10 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse-slow"></div>
           <div className="absolute bottom-10 right-10 w-96 h-96 bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
        </div>

        <div className="relative z-10">
          {generatingResult && (
             <div className="fixed inset-0 bg-white/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
               <div className="relative">
                 <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                 <Sparkles className="w-16 h-16 text-indigo-600 animate-float mb-4 relative z-10" />
               </div>
               <h3 className="text-2xl font-bold text-slate-800 mt-4">Analyzing Performance</h3>
               <p className="text-slate-500 mt-2 animate-pulse">Generating your personalized feedback report...</p>
             </div>
          )}

          {screen === 'dashboard' && (
            <Dashboard 
              sessions={sessions}
              isLoading={loadingSessions}
              onSelectSession={handleSelectSession}
              onNewSession={() => setScreen('resumeInput')}
            />
          )}

          {screen === 'resumeInput' && (
            <ResumeInput 
              onSubmit={handleResumeSubmit}
              onBack={() => setScreen('dashboard')}
            />
          )}

          {screen === 'difficultyInput' && (
            <DifficultySelection 
              onSelect={handleDifficultySubmit}
              onBack={() => setScreen('resumeInput')}
              isAnalyzing={analyzingResume}
            />
          )}

          {screen === 'interview' && currentSession && (
            <InterviewMode 
              session={currentSession}
              onAnswerSubmit={handleAnswerSubmit}
              isProcessing={processingTurn}
              onComplete={handleInterviewComplete}
            />
          )}

          {screen === 'result' && currentSession && (
            <ResultView 
              session={currentSession}
              onBack={() => setScreen('dashboard')}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;