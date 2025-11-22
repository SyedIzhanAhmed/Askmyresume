import React from 'react';
import ReactMarkdown from 'react-markdown';
import { InterviewSession } from '../types';
import { ArrowLeft, Download, Share2, Lightbulb, Volume2 } from 'lucide-react';

interface ResultViewProps {
  session: InterviewSession;
  onBack: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ session, onBack }) => {
  // A simple function to determine color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100 border-green-200';
    if (score >= 60) return 'text-amber-600 bg-amber-100 border-amber-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const scoreColorClass = getScoreColor(session.finalScore);

  const playAudio = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 pb-20">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Summary & Stats */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Score Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Download className="w-32 h-32" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Interview Assessment</h1>
                  <div className="flex items-center gap-2 text-slate-500 mt-1">
                    <span>Date: {new Date(session.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="text-purple-600 font-medium">{session.difficulty} Mode</span>
                  </div>
                </div>
                <div className={`flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 ${scoreColorClass}`}>
                  <span className="text-3xl font-bold">{session.finalScore}</span>
                  <span className="text-xs uppercase font-bold opacity-80">Score</span>
                </div>
              </div>

              <div className="prose prose-slate max-w-none">
                <h3 className="text-lg font-semibold text-slate-800 mb-3">Executive Summary</h3>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-slate-700 leading-relaxed">
                  <ReactMarkdown>{session.summaryFeedback}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>

          {/* Question by Question Breakdown */}
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">Detailed Transcript Analysis</h3>
            <div className="space-y-6">
              {session.userAnswers.map((ua, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Question {idx + 1}</span>
                      <h4 className="font-medium text-slate-900 mt-1">{ua.question}</h4>
                    </div>
                    <div className="bg-white px-3 py-1 rounded border border-slate-200 text-sm font-bold text-slate-700 shadow-sm">
                      {ua.score}/10
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Your Answer</p>
                      <p className="text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm italic">
                        "{ua.answer}"
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <p className="text-xs font-semibold text-slate-400 uppercase">AI Analysis</p>
                        <button 
                          onClick={() => playAudio(ua.analysis)} 
                          className="text-slate-400 hover:text-indigo-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
                          title="Read Analysis"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-slate-800 text-sm leading-relaxed">
                        {ua.analysis}
                      </p>
                    </div>
                    {ua.idealAnswer && (
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center gap-1">
                            <Lightbulb className="w-3 h-3 text-teal-600" />
                            <p className="text-xs font-semibold text-teal-600 uppercase">Ideal Answer</p>
                          </div>
                          <button 
                            onClick={() => playAudio(ua.idealAnswer)} 
                            className="text-teal-500 hover:text-teal-700 p-1 rounded-full hover:bg-teal-50 transition-colors"
                            title="Read Ideal Answer"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="text-slate-800 bg-teal-50 p-3 rounded-lg border border-teal-100 text-sm">
                          {ua.idealAnswer}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Candidate Profile Snapshot */}
        <div className="space-y-6">
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-6">
             <h3 className="font-bold text-lg text-slate-900 mb-4">Candidate Profile</h3>
             
             <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase">Name</p>
                  <p className="font-medium">{session.extractedInfo.candidateName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Target Role</p>
                  <p className="font-medium">{session.extractedInfo.jobTitleTarget}</p>
                </div>
                <div>
                   <p className="text-xs text-slate-500 uppercase">Experience</p>
                   <p className="font-medium">{session.extractedInfo.yearsOfExperience} Years</p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                   <p className="text-xs text-slate-500 uppercase mb-2">Key Skills</p>
                   <div className="flex flex-wrap gap-2">
                      {session.extractedInfo.technicalSkills.slice(0, 8).map((skill, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md font-medium border border-blue-100">
                          {skill}
                        </span>
                      ))}
                   </div>
                </div>
             </div>

             <button className="w-full mt-6 flex items-center justify-center gap-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors text-sm font-medium">
               <Share2 className="w-4 h-4" />
               Share Report
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ResultView;