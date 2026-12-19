import React, { useState, useEffect } from 'react';
import { Mail, Lock, ArrowRight, Loader2, CheckCircle2, ShieldAlert, Building2, Globe, Sun, Moon } from 'lucide-react';

interface LoginProps {
  onLogin: (role: 'tenant' | 'master') => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, isDarkMode, toggleDarkMode }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isMasterDetected, setIsMasterDetected] = useState(false);

  // Smart Detection Logic: Runs every time email changes
  useEffect(() => {
    if (email.trim().toLowerCase().endsWith('@monix.com')) {
      setIsMasterDetected(true);
    } else {
      setIsMasterDetected(false);
    }
  }, [email]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call and role assignment
    const finalRole = isMasterDetected ? 'master' : 'tenant';

    setTimeout(() => {
      setIsLoading(false);
      onLogin(finalRole);
    }, 1500);
  };

  // Dynamic Theme Classes
  const theme = isMasterDetected ? {
    sideBg: 'bg-slate-950',
    sideAccent: 'bg-indigo-900',
    sideText: 'text-indigo-200',
    btnBg: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
    iconColor: 'text-indigo-600',
    logoBg: 'bg-indigo-600 shadow-indigo-500/30'
  } : {
    sideBg: 'bg-slate-900',
    sideAccent: 'bg-brand-600',
    sideText: 'text-brand-200',
    btnBg: 'bg-brand-600 hover:bg-brand-700 focus:ring-brand-500',
    iconColor: 'text-brand-600',
    logoBg: 'bg-brand-600 shadow-brand-500/30'
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 transition-colors duration-700 relative">
      
      {/* Dark Mode Toggle Button */}
      <div className="absolute top-6 right-6 z-50">
        <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-full bg-white/10 backdrop-blur-md border border-gray-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all shadow-sm"
            title="Toggle Theme"
        >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      {/* Left Side - Visual & Branding (Reactive) */}
      <div className={`hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12 text-white transition-colors duration-700 ease-in-out ${theme.sideBg}`}>
        <div className={`absolute inset-0 opacity-20 transition-colors duration-700 ${theme.sideAccent}`} style={{backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)'}}></div>
        
        {/* Animated Background Shapes */}
        <div className={`absolute top-1/4 left-1/4 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse transition-colors duration-700 ${isMasterDetected ? 'bg-indigo-500' : 'bg-blue-500'}`}></div>
        <div className={`absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse transition-colors duration-700 ${isMasterDetected ? 'bg-purple-500' : 'bg-cyan-500'}`} style={{animationDelay: '1s'}}></div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-2xl shadow-lg transition-all duration-500 ${theme.logoBg}`}>M</div>
            <span className="text-2xl font-bold tracking-tight">MONIX</span>
          </div>
          
          <div className="h-40"> {/* Fixed height to prevent layout jump */}
            <h2 className="text-4xl font-bold leading-tight mb-4 transition-all duration-500">
              {isMasterDetected ? "Master Control." : "Manage your ISP."} <br/> 
              <span className={`transition-colors duration-500 ${isMasterDetected ? 'text-indigo-400' : 'text-blue-400'}`}>
                 {isMasterDetected ? "Secure Admin Access." : "Grow with Confidence."}
              </span>
            </h2>
            <p className="text-slate-400 text-lg max-w-md transition-all duration-500 opacity-90">
              {isMasterDetected 
                ? "Restricted area for Monix Platform Administrators. Security protocols active."
                : "The all-in-one platform for voucher generation, router monitoring, and financial tracking."}
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-4">
           {/* Dynamic Feature Badge */}
           <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm transition-all duration-500">
              <div className={`p-2 rounded-lg transition-colors duration-500 ${isMasterDetected ? 'bg-indigo-500/20 text-indigo-400' : 'bg-green-500/20 text-green-400'}`}>
                {isMasterDetected ? <ShieldAlert size={24} /> : <CheckCircle2 size={24} />}
              </div>
              <div>
                <p className="font-semibold">{isMasterDetected ? "End-to-End Encryption" : "99.9% Uptime Monitoring"}</p>
                <p className="text-sm text-slate-400">{isMasterDetected ? "Admin sessions are fully audited." : "Keep your network running smoothly."}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-slate-950 transition-colors duration-500">
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center lg:text-left transition-all duration-500">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4 transition-colors duration-300 ${isMasterDetected ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800' : 'bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800'}`}>
               {isMasterDetected ? <Building2 size={12}/> : <Globe size={12}/>}
               {isMasterDetected ? "Detected: Monix Corporate Environment" : "Public Operator Portal"}
            </div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                {isMasterDetected ? "Authenticate" : "Welcome back"}
            </h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
                {isMasterDetected ? "Enter your master key to proceed." : "Please enter your details to sign in."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="group">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-600 dark:text-slate-500 dark:group-focus-within:text-slate-400">
                    <Mail size={20} />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`block w-full pl-10 pr-3 py-3 border rounded-lg outline-none transition-all duration-300 dark:bg-slate-900 dark:text-white ${
                        isMasterDetected 
                        ? 'border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-indigo-50/30 dark:border-indigo-900' 
                        : 'border-gray-200 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-transparent'
                    }`}
                    placeholder="name@company.com"
                  />
                  {/* Visual Indicator for Detection */}
                  {email.length > 5 && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none transition-all duration-300 animate-in fade-in">
                        {isMasterDetected ? (
                             <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 rounded-full">ADMIN</span>
                        ) : (
                             <span className="text-xs font-medium text-slate-400 dark:text-slate-500">OPERATOR</span>
                        )}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                    <Lock size={20} />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`block w-full pl-10 pr-3 py-3 border rounded-lg outline-none transition-all dark:bg-slate-900 dark:text-white dark:border-slate-700 ${
                        isMasterDetected 
                        ? 'focus:ring-2 focus:ring-indigo-500 focus:border-transparent border-gray-200' 
                        : 'focus:ring-2 focus:ring-brand-500 focus:border-transparent border-gray-200'
                    }`}
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white transition-all duration-500 disabled:opacity-70 disabled:cursor-not-allowed ${theme.btnBg}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  {isMasterDetected ? 'Verifying Credentials...' : 'Signing in...'}
                </>
              ) : (
                <>
                  {isMasterDetected ? 'Access Master Panel' : 'Sign in'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Smart Social Login Section - Hides if Master is detected */}
          <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isMasterDetected ? 'max-h-0 opacity-0' : 'max-h-64 opacity-100'}`}>
            <div className="relative mt-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <button type="button" onClick={() => onLogin('tenant')} className="w-full inline-flex justify-center py-2.5 px-4 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition transform hover:-translate-y-0.5">
                <span className="sr-only">Sign in with Google</span>
                <svg className="h-5 w-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
              </button>
              <button type="button" onClick={() => onLogin('tenant')} className="w-full inline-flex justify-center py-2.5 px-4 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition transform hover:-translate-y-0.5">
                <span className="sr-only">Sign in with Facebook</span>
                <svg className="h-5 w-5 text-[#1877F2] fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
              </button>
              <button type="button" onClick={() => onLogin('tenant')} className="w-full inline-flex justify-center py-2.5 px-4 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition transform hover:-translate-y-0.5">
                <span className="sr-only">Sign in with Discord</span>
                <svg className="h-5 w-5 text-[#5865F2] fill-current" viewBox="0 0 24 24"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.772-.6083 1.1588a18.2915 18.2915 0 00-5.4961 0C9.0827 3.6514 8.8475 3.2549 8.6346 2.8916a.076.076 0 00-.0793-.0376 19.7363 19.7363 0 00-4.8859 1.5152.0697.0697 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.5328-9.7135-3.528-13.6338a.0618.0618 0 00-.032-.0277zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0857 2.1568 2.419 0 1.3332-.946 2.419-2.1569 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0857 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z"/></svg>
              </button>
            </div>
          </div>
          
          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400 space-y-2 mt-8">
             <p className="flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                <strong>Master Admin:</strong> Try typing <code className="bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-gray-200 dark:border-slate-700 text-xs">@monix.com</code>
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};