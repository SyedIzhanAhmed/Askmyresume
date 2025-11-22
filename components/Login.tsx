import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LoginProps {
  onLogin: (name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-200/30 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 animate-pulse-slow"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-pink-200/30 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-pulse-slow" style={{animationDelay: '3s'}}></div>
      </div>

      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-12 p-6 relative z-10 items-center">
        
        {/* Left Side: Content */}
        <div className="space-y-8 animate-in slide-in-from-left duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-indigo-100 shadow-sm">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold text-indigo-900 tracking-wide uppercase">AI-Powered Interview Prep</span>
          </div>
          
          <div>
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
              Master your interview <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">before it happens.</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-md leading-relaxed">
              Upload your resume, simulate real interviews with our AI, and get instant feedback to land your dream job.
            </p>
          </div>

          <div className="space-y-4">
            {['Personalized Questions based on your Resume', 'Real-time Speaking Analysis', 'Detailed Feedback Reports'].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-slate-700 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="animate-in slide-in-from-right duration-700 delay-100">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Get Started</h2>
              <p className="text-slate-500">Enter your name to begin your session.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-6 py-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-lg placeholder:text-slate-400"
                  placeholder="e.g. Alex Smith"
                  required
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={!name.trim()}
                className="w-full group relative overflow-hidden rounded-xl bg-indigo-600 text-white font-bold py-4 px-8 shadow-lg hover:bg-indigo-700 hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Launch AskMyResume
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </form>
            
            <div className="mt-8 text-center">
               <p className="text-xs text-slate-400 font-medium">Secure • Private • Powered by Gemini Flash 2.5</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;