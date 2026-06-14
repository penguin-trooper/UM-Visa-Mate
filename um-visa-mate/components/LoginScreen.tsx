import React, { useState } from 'react';
import { Eye, EyeOff, GraduationCap, School, ShieldCheck, Sun, Moon } from 'lucide-react';
import { FirebaseRepo } from '../services/mockFirebase';
import { UserRole } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (role: UserRole) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, isDarkMode, toggleTheme }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    try {
      const role = await FirebaseRepo.login(email, password);
      onLoginSuccess(role);
    } catch (error: any) {
      console.error("Login failed", error);
      let msg = "Login failed. Please check your credentials.";
      if (error.message === "Incorrect password") {
          msg = "Incorrect password. If you are using a demo account, someone else may have claimed this email. Try using the demo buttons again to generate a new ID.";
      } else if (error.code === 'auth/invalid-email') {
          msg = "Invalid email address format.";
      }
      alert(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const fillCredentials = (type: 'student' | 'faculty' | 'officer') => {
    const suffix = Math.floor(Math.random() * 10000);
    if (type === 'student') {
      setEmail(`student${suffix}@siswa.um.edu.my`);
      setPassword('password123');
    } else if (type === 'faculty') {
      setEmail(`faculty${suffix}@um.edu.my`);
      setPassword('password123');
    } else {
      setEmail(`officer${suffix}@um.edu.my`);
      setPassword('password123');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center p-4 py-10 font-sans transition-colors duration-300 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8 relative">
        
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme} 
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Header Text Only */}
        <div className="flex flex-col items-center mb-10 mt-2">
          <h1 className="text-3xl font-extrabold text-um-blue dark:text-blue-400 tracking-tight">VISA Mate</h1>
          <p className="text-slate-400 text-sm font-medium tracking-wide">Universiti Malaya</p>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign In</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Access your visa renewal portal</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4 mb-8">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Email</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="id@siswa.um.edu.my"
              className="w-full bg-gray-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-um-blue/20 dark:focus:ring-blue-500/30 focus:border-um-blue dark:focus:border-blue-500 transition-all"
            />
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-gray-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-um-blue/20 dark:focus:ring-blue-500/30 focus:border-um-blue dark:focus:border-blue-500 transition-all"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-um-blue hover:bg-um-blue/90 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl active:scale-[0.98] transition-all shadow-lg shadow-um-blue/20 dark:shadow-blue-900/30 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="h-px bg-slate-100 dark:bg-slate-800 w-full mb-6"></div>

        {/* Demo Credentials */}
        <div>
          <p className="text-center text-xs text-slate-400 mb-4 uppercase tracking-wider font-semibold">Demo Credentials</p>
          <div className="space-y-3">
            <button 
              type="button"
              onClick={() => fillCredentials('student')}
              className="w-full bg-gray-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-transparent hover:border-slate-200 dark:hover:border-slate-600 p-3 rounded-xl flex items-center gap-3 transition-all group text-left"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm group-hover:text-um-blue dark:group-hover:text-blue-400">
                <GraduationCap size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Student</p>
                <p className="text-xs text-slate-400">Random generated ID</p>
              </div>
            </button>

            <button 
              type="button"
              onClick={() => fillCredentials('faculty')}
              className="w-full bg-gray-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-transparent hover:border-slate-200 dark:hover:border-slate-600 p-3 rounded-xl flex items-center gap-3 transition-all group text-left"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm group-hover:text-um-blue dark:group-hover:text-blue-400">
                <School size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Faculty</p>
                <p className="text-xs text-slate-400">Random generated ID</p>
              </div>
            </button>
            
            <button 
               type="button"
               onClick={() => fillCredentials('officer')}
               className="w-full bg-gray-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-transparent hover:border-slate-200 dark:hover:border-slate-600 p-3 rounded-xl flex items-center gap-3 transition-all group text-left"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-sm group-hover:text-um-blue dark:group-hover:text-blue-400">
                <ShieldCheck size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Visa Officer</p>
                <p className="text-xs text-slate-400">Random generated ID</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;