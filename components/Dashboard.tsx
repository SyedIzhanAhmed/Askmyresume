import React from 'react';
import { InterviewSession } from '../types';
import { Calendar, ChevronRight, Rocket, Clock, Plus, TrendingUp } from 'lucide-react';

interface DashboardProps {
  sessions: InterviewSession[];
  onSelectSession: (session: InterviewSession) => void;
  onNewSession: () => void;
  isLoading: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ sessions, onSelectSession, onNewSession, isLoading }) => {
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-8 text-white shadow-xl mb-10 flex justify-between items-center relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full transform translate-x-1/3 -translate-y-1/3 group-hover:scale-110 transition-transform duration-700"></div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">Ready to practice?</h2>
          <p className="text-indigo-100 max-w-xl">
            Start a new mock interview session to sharpen your skills. Upload a new resume or re-test yourself.
          </p>
        </div>
        <button
          onClick={onNewSession}
          className="relative z-10 bg-white text-indigo-600 hover:bg-indigo-50 px-6 py-3 rounded-xl font-bold shadow-md transition-all hover:shadow-lg flex items-center gap-2 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Start New Session
        </button>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          Recent History
        </h3>
        <span className="text-sm text-slate-500">{sessions.length} sessions total</span>
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300 hover:border-indigo-300 transition-colors group cursor-pointer" onClick={onNewSession}>
          <div className="w-20 h-20 bg-indigo-50 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
            <Rocket className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Interviews Yet</h3>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">
            Your journey to a better career starts here. Click to begin your analysis.
          </p>
          <button className="text-indigo-600 font-bold hover:underline decoration-2 underline-offset-4">
            Create your first interview &rarr;
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {sessions.map((session, idx) => (
            <div
              key={session.sessionId}
              onClick={() => onSelectSession(session)}
              className="group bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex items-center justify-between relative overflow-hidden"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${session.status === 'completed' ? 'bg-green-500' : 'bg-amber-400'}`}></div>
              
              <div className="flex items-start gap-5 pl-2">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner ${
                  session.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {session.status === 'completed' ? (
                    <div className="text-center">
                        <span className="block font-bold text-lg leading-none">{session.finalScore}</span>
                        <span className="text-[10px] uppercase font-bold opacity-70">Score</span>
                    </div>
                  ) : (
                    <Clock className="w-7 h-7" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">
                    {session.extractedInfo.jobTitleTarget || "General Interview"}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-slate-500 mt-1.5">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <div className={`font-medium px-2 py-0.5 rounded-md text-xs ${
                        session.difficulty === 'Hard' ? 'bg-red-100 text-red-700' :
                        session.difficulty === 'Medium' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                    }`}>
                        {session.difficulty}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 pr-2">
                 {session.status === 'completed' && (
                     <div className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                         <TrendingUp className="w-3 h-3" />
                         DONE
                     </div>
                 )}
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;