import React, { useState } from 'react';
import { Gauge, ArrowRight, Loader2, ChevronLeft, Zap, Brain, Trophy } from 'lucide-react';
import { Difficulty } from '../types';

interface DifficultySelectionProps {
  onSelect: (difficulty: Difficulty) => void;
  onBack: () => void;
  isAnalyzing: boolean;
}

const DifficultySelection: React.FC<DifficultySelectionProps> = ({ onSelect, onBack, isAnalyzing }) => {
  const [selected, setSelected] = useState<Difficulty>('Medium');

  const handleSubmit = () => {
    onSelect(selected);
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <button 
        onClick={onBack}
        disabled={isAnalyzing}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 transition-colors disabled:opacity-50"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Resume
      </button>

      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-slate-900 mb-3">Step 2: Select Difficulty</h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Choose the complexity of your mock interview. This adapts the questions and the grading criteria.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {/* Easy */}
        <div 
          onClick={() => setSelected('Easy')}
          className={`
            cursor-pointer relative overflow-hidden rounded-xl p-6 border-2 transition-all duration-200
            ${selected === 'Easy' 
              ? 'border-green-500 bg-green-50 shadow-md' 
              : 'border-slate-200 bg-white hover:border-green-200 hover:bg-slate-50'}
          `}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${selected === 'Easy' ? 'bg-green-200 text-green-700' : 'bg-slate-100 text-slate-400'}`}>
            <Zap className="w-6 h-6" />
          </div>
          <h3 className={`font-bold text-lg mb-2 ${selected === 'Easy' ? 'text-green-800' : 'text-slate-800'}`}>Easy</h3>
          <p className="text-sm text-slate-600">
            Focus on definitions, basic concepts, and fundamental knowledge.
          </p>
        </div>

        {/* Medium */}
        <div 
          onClick={() => setSelected('Medium')}
          className={`
            cursor-pointer relative overflow-hidden rounded-xl p-6 border-2 transition-all duration-200
            ${selected === 'Medium' 
              ? 'border-blue-500 bg-blue-50 shadow-md' 
              : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'}
          `}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${selected === 'Medium' ? 'bg-blue-200 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
            <Brain className="w-6 h-6" />
          </div>
          <h3 className={`font-bold text-lg mb-2 ${selected === 'Medium' ? 'text-blue-800' : 'text-slate-800'}`}>Medium</h3>
          <p className="text-sm text-slate-600">
            Standard industry interview. Practical application and problem solving.
          </p>
        </div>

        {/* Hard */}
        <div 
          onClick={() => setSelected('Hard')}
          className={`
            cursor-pointer relative overflow-hidden rounded-xl p-6 border-2 transition-all duration-200
            ${selected === 'Hard' 
              ? 'border-purple-500 bg-purple-50 shadow-md' 
              : 'border-slate-200 bg-white hover:border-purple-200 hover:bg-slate-50'}
          `}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${selected === 'Hard' ? 'bg-purple-200 text-purple-700' : 'bg-slate-100 text-slate-400'}`}>
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className={`font-bold text-lg mb-2 ${selected === 'Hard' ? 'text-purple-800' : 'text-slate-800'}`}>Hard</h3>
          <p className="text-sm text-slate-600">
            Complex architecture, edge cases, and deep technical dives.
          </p>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleSubmit}
          disabled={isAnalyzing}
          className={`
            flex items-center gap-3 px-8 py-4 rounded-full font-bold text-white text-lg transition-all shadow-lg hover:shadow-xl
            ${isAnalyzing
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:scale-105 active:scale-95'}
          `}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Generating Interview...
            </>
          ) : (
            <>
              Start Interview
              <ArrowRight className="w-6 h-6" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default DifficultySelection;