import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, Loader2, CheckCircle2, Lightbulb, Volume2, Mic, Sparkles } from 'lucide-react';
import { InterviewSession } from '../types';

interface InterviewModeProps {
  session: InterviewSession;
  onAnswerSubmit: (answer: string) => Promise<void>;
  isProcessing: boolean;
  onComplete: () => void;
}

const InterviewMode: React.FC<InterviewModeProps> = ({ session, onAnswerSubmit, isProcessing, onComplete }) => {
  const [currentAnswer, setCurrentAnswer] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Determine current question index based on answers given
  const currentQuestionIndex = session.userAnswers.length;
  const isFinished = currentQuestionIndex >= session.questions.length;
  const currentQuestion = session.questions[currentQuestionIndex];

  // Auto-scroll to bottom & stop audio on new turn
  useEffect(() => {
    window.speechSynthesis.cancel();
    const timeout = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
    return () => clearTimeout(timeout);
  }, [session.userAnswers, isProcessing]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Handle keyboard submit
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!currentAnswer.trim() || isProcessing) return;
    onAnswerSubmit(currentAnswer);
    setCurrentAnswer('');
  };

  const playAudio = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl animate-bounce">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-4xl font-bold mb-4 text-slate-900">Interview Completed!</h2>
        <p className="text-slate-600 mb-8 text-lg max-w-md mx-auto">
          Great job finishing the session. We are compiling your performance report.
        </p>
        <button
          onClick={onComplete}
          className="px-10 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg hover:bg-indigo-700 hover:shadow-xl hover:-translate-y-1 transition-all shadow-indigo-200 shadow-lg"
        >
          Generate Final Report
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
      
      {/* Header */}
      <div className="bg-white/95 backdrop-blur p-4 border-b border-slate-100 flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
             <Bot className="w-6 h-6" />
           </div>
           <div>
             <h3 className="font-bold text-slate-900">AI Interviewer</h3>
             <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Online • {session.difficulty} Mode
             </div>
           </div>
        </div>
        <div className="flex flex-col items-end">
           <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Progress</span>
           <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-indigo-600">{currentQuestionIndex + 1}</span>
              <span className="text-sm text-slate-300">/</span>
              <span className="text-sm text-slate-500">{session.questions.length}</span>
           </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 bg-slate-50 scroll-smooth">
        
        {/* Previous Turns */}
        {session.userAnswers.map((turn, idx) => (
          <React.Fragment key={idx}>
            {/* Question Bubble */}
            <div className="flex gap-4 opacity-60 hover:opacity-100 transition-opacity duration-300">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-md mt-1">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-slate-200 max-w-[85%] text-slate-700">
                <p>{turn.question}</p>
              </div>
            </div>
            
            {/* User Answer Bubble */}
            <div className="flex gap-4 flex-row-reverse">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0 shadow-md mt-1">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="bg-indigo-600 p-4 rounded-2xl rounded-tr-none shadow-md text-white max-w-[85%]">
                <p>{turn.answer}</p>
              </div>
            </div>

            {/* AI Analysis & Ideal Answer (Collapsible/Card style) */}
            <div className="pl-12 pr-4 animate-in fade-in slide-in-from-top-2 duration-500">
               <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                 <div className="bg-indigo-50/50 p-3 border-b border-indigo-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase text-indigo-800 flex items-center gap-2">
                            <Sparkles className="w-3 h-3" />
                            Feedback Analysis
                        </span>
                        <button
                            onClick={() => playAudio(turn.analysis)}
                            className="p-1 text-indigo-400 hover:text-indigo-700 hover:bg-indigo-100 rounded-full transition-colors"
                            title="Read Analysis"
                        >
                            <Volume2 className="w-3 h-3" />
                        </button>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        turn.score >= 8 ? 'bg-green-100 text-green-700' : 
                        turn.score >= 5 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                        Score: {turn.score}/10
                    </span>
                 </div>
                 <div className="p-4 space-y-3">
                    <p className="text-sm text-slate-600 leading-relaxed">{turn.analysis}</p>
                    {turn.idealAnswer && (
                      <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100 mt-2">
                        <div className="flex items-center justify-between mb-1 text-emerald-700">
                            <div className="flex items-center gap-2">
                                <Lightbulb className="w-3 h-3" />
                                <span className="text-xs font-bold uppercase">Ideal Answer</span>
                            </div>
                            <button
                                onClick={() => playAudio(turn.idealAnswer)}
                                className="p-1 text-emerald-500 hover:text-emerald-800 hover:bg-emerald-100 rounded-full transition-colors"
                                title="Read Ideal Answer"
                            >
                                <Volume2 className="w-3 h-3" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-700 italic">"{turn.idealAnswer}"</p>
                      </div>
                    )}
                 </div>
               </div>
            </div>
          </React.Fragment>
        ))}

        {/* Current Question */}
        <div className="flex gap-4 animate-in fade-in slide-in-from-left duration-500">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg mt-1 ring-4 ring-indigo-50">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div className="bg-white p-6 rounded-2xl rounded-tl-none shadow-md border border-indigo-100 max-w-[90%] relative group hover:shadow-lg transition-all">
             <div className="flex justify-between items-start gap-4 mb-2">
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">{currentQuestion.category} Question</span>
                <button
                    onClick={() => playAudio(currentQuestion.questionText)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
                    title="Read Question Aloud"
                >
                    <Volume2 className="w-4 h-4" />
                </button>
             </div>
            <p className="text-slate-900 font-medium text-xl leading-snug">{currentQuestion.questionText}</p>
            <p className="mt-3 text-xs text-slate-400 flex items-center gap-1">
                <Lightbulb className="w-3 h-3" />
                Evaluating: {currentQuestion.skillArea}
            </p>
          </div>
        </div>

        {/* Loading Indicator */}
        {isProcessing && (
          <div className="flex justify-center py-4">
             <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200 flex items-center gap-3">
                <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs font-medium text-slate-500">AI is analyzing...</span>
             </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200 relative z-20">
        <div className="relative max-w-4xl mx-auto">
          <textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer here..."
            className="w-full pl-4 pr-16 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none outline-none transition-all shadow-inner text-slate-800 placeholder:text-slate-400"
            rows={2}
            disabled={isProcessing}
            autoFocus
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            <button
                className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                title="Voice Input (Coming Soon)"
            >
                <Mic className="w-5 h-5" />
            </button>
            <button
                onClick={handleSubmit}
                disabled={!currentAnswer.trim() || isProcessing}
                className={`
                p-2 rounded-xl transition-all duration-200
                ${!currentAnswer.trim() || isProcessing 
                    ? 'text-slate-300 bg-transparent cursor-not-allowed' 
                    : 'text-white bg-indigo-600 hover:bg-indigo-700 shadow-md hover:scale-105 active:scale-95'}
                `}
            >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-slate-300 mt-2">
          Press <span className="font-medium">Enter</span> to submit
        </p>
      </div>
    </div>
  );
};

export default InterviewMode;