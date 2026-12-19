import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { RouterManager } from './pages/RouterManager';
import { VoucherManager } from './pages/VoucherManager';
import { Wallet } from './pages/Wallet';
import { Login } from './pages/Login';
import { Settings } from './pages/Settings';
import { Support } from './pages/Support';
import { OperatorPortal } from './pages/OperatorPortal';
import { PPPoEManager } from './pages/PPPoEManager';
import { TenantInbox } from './pages/TenantInbox';
import { MasterDashboard } from './pages/MasterDashboard';
import { MasterTenants } from './pages/MasterTenants';
import { MasterPlans } from './pages/MasterPlans';
import { MasterSettings } from './pages/MasterSettings';
import { MasterFinance } from './pages/MasterFinance';
import { MasterSupport } from './pages/MasterSupport';
import { MasterCommunications } from './pages/MasterCommunications';
import { FeedbackProvider, useFeedback } from './components/FeedbackProvider';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { Menu, Moon, Sun, Crown, CheckCircle2, XCircle, FileText, Wallet as WalletIcon, Lock } from 'lucide-react';

const AppContent: React.FC = () => {
  const { toast } = useFeedback();
  const { plans, activeTenant, activePlan, planType, setActiveTenantPlan } = useAppData();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<'tenant' | 'master'>('tenant');
  
  // Tenant Specific States
  const [operatorMode, setOperatorMode] = useState<'portal' | 'business'>('portal');
  const [activeTab, setActiveTab] = useState('portal-overview'); 
  const [settingsInitialTab, setSettingsInitialTab] = useState<string | undefined>(undefined);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Billing State
  const [isAutoRenewalEnabled, setIsAutoRenewalEnabled] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [securityPassword, setSecurityPassword] = useState('');
  const [securityError, setSecurityError] = useState('');
  
  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleLogin = (selectedRole: 'tenant' | 'master') => {
    setRole(selectedRole);
    setIsAuthenticated(true);
    
    if (selectedRole === 'master') {
        setActiveTab('master-dashboard');
    } else {
        setOperatorMode('portal');
        setActiveTab('portal-overview');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setRole('tenant');
    setOperatorMode('portal');
    setSettingsInitialTab(undefined);
    setActiveTab('portal-overview'); 
  };

  const handleSelectTab = (tab: string) => {
      setSettingsInitialTab(undefined);
      setActiveTab(tab);
  };

  const handleSwitchMode = (mode: 'portal' | 'business') => {
      setOperatorMode(mode);
      setSettingsInitialTab(undefined);
      if (mode === 'portal') {
          setActiveTab('portal-overview');
      } else {
          setActiveTab('dashboard');
      }
  };

  const handleGoToBilling = () => {
      setOperatorMode('portal');
      setSettingsInitialTab(undefined);
      setActiveTab('portal-billing');
  };

  const handleGoToPayouts = () => {
      setOperatorMode('portal');
      setSettingsInitialTab('payouts');
      setActiveTab('settings');
  };

  // Special Navigation handler for Dashboard Shortcuts
  const handleDashboardNavigation = (tab: string, mode?: 'portal' | 'business') => {
      if (mode && mode !== operatorMode) {
          setOperatorMode(mode);
      }
      setSettingsInitialTab(undefined);
      setActiveTab(tab);
  };

  const handleToggleAutoRenewal = () => {
      // Open modal to confirm password before switching
      setSecurityPassword('');
      setSecurityError('');
      setIsSecurityModalOpen(true);
  };

  const confirmAutoRenewalChange = () => {
      if (securityPassword.trim().length > 0) {
          const nextState = !isAutoRenewalEnabled;
          setIsAutoRenewalEnabled(nextState);
          setIsSecurityModalOpen(false);
          setSecurityError('');
          toast(
              `Auto-renewal ${nextState ? 'enabled' : 'disabled'}.`,
              'success'
          );
      } else {
          setSecurityError('Please enter your password to confirm.');
      }
  };

  const renderContent = () => {
    if (role === 'master') {
        switch (activeTab) {
            case 'master-dashboard': return <MasterDashboard onNavigate={setActiveTab} />;
            case 'master-tenants': return <MasterTenants />;
            case 'master-finance': return <MasterFinance />;
            case 'master-plans': return <MasterPlans />;
            case 'master-support': return <MasterSupport />;
            case 'master-email': return <MasterCommunications channel="email" />;
            case 'master-whatsapp': return <MasterCommunications channel="whatsapp" />;
            case 'master-settings': return <MasterSettings />;
            default: return <MasterDashboard onNavigate={setActiveTab} />;
        }
    }

    // --- TENANT / OPERATOR VIEWS ---
    
    if (operatorMode === 'portal') {
        switch (activeTab) {
            case 'portal-overview':
                return <OperatorPortal onNavigate={handleSelectTab} onSwitchToBusiness={() => handleSwitchMode('business')} planType={planType} />;
            case 'portal-routers':
                return <RouterManager planType={planType} onUpgrade={handleGoToBilling} />;
            case 'portal-billing':
                return (
                    <div className="space-y-8 animate-in fade-in pb-12">
                        {/* ... Billing Content ... */}
                        <div className="text-center max-w-2xl mx-auto mb-8">
                            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Upgrade your Productivity</h2>
                            <p className="text-slate-500 dark:text-slate-400">Choose the plan that fits your ISP business growth. Upgrade anytime.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                             {plans.map((plan) => {
                                 const isCurrent = plan.id.toLowerCase() === activePlan.id.toLowerCase();
                                 const isPaid = plan.price > 0;
                                 const features = [
                                     { label: plan.routerLimit === 0 ? 'Unlimited Routers' : `Max ${plan.routerLimit} Routers`, available: true },
                                     { label: plan.siteLimit === 0 ? 'Unlimited Sites' : `Max ${plan.siteLimit} Business ${plan.siteLimit === 1 ? 'Site' : 'Sites'}`, available: true },
                                     { label: plan.voucherLimit === 0 ? 'Unlimited Voucher Batch' : `${plan.voucherLimit.toLocaleString()} Vouchers / mo`, available: true },
                                     { label: 'Full PPPoE Manager', available: plan.pppoeAccess },
                                     { label: 'Financial Wallet', available: plan.walletAccess },
                                     { label: 'Priority Support', available: plan.prioritySupport },
                                     { label: 'White-Label / Branding', available: plan.whiteLabel },
                                 ];
                                 return (
                                     <div
                                         key={plan.id}
                                         className={`relative p-8 rounded-2xl border-2 transition-all bg-white dark:bg-slate-800 ${
                                             isCurrent
                                                 ? isPaid
                                                     ? 'border-purple-500 shadow-xl ring-4 ring-purple-500/10'
                                                     : 'border-brand-500 shadow-xl ring-4 ring-brand-500/10'
                                                 : 'border-gray-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-slate-600'
                                         }`}
                                     >
                                         {isCurrent && (
                                             <div className={`absolute top-0 right-0 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg ${isPaid ? 'bg-purple-500' : 'bg-brand-500'}`}>
                                                 CURRENT PLAN
                                             </div>
                                         )}
                                         <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                             {isPaid && <Crown size={20} className="text-purple-500 fill-purple-500" />}
                                             {plan.name}
                                         </h3>
                                         <p className="text-sm text-slate-500 mt-1">{plan.description}</p>
                                         <div className="my-6">
                                             <span className="text-4xl font-bold text-slate-900 dark:text-white">
                                                 {plan.price === 0 ? 'Rp 0' : `Rp ${Math.round(plan.price / 1000)}k`}
                                             </span>
                                             <span className="text-slate-500">/mo</span>
                                         </div>
                                         <ul className="space-y-4 mb-8">
                                             {features.map((feat, idx) => (
                                                 <li
                                                     key={idx}
                                                     className={`flex items-center gap-3 text-sm ${
                                                         feat.available ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 line-through'
                                                     }`}
                                                 >
                                                     {feat.available ? (
                                                         <CheckCircle2 size={18} className={`${isPaid ? 'text-purple-500' : 'text-green-500'} shrink-0`} />
                                                     ) : (
                                                         <XCircle size={18} className="text-slate-300 shrink-0" />
                                                     )}
                                                     {feat.label}
                                                 </li>
                                             ))}
                                         </ul>
                                         <button
                                             disabled={isCurrent}
                                             onClick={() => {
                                                 setActiveTenantPlan(plan.id);
                                                 toast(`Plan switched to ${plan.name} (synced with Master Admin).`, 'success');
                                             }}
                                             className={`w-full py-3 rounded-xl font-bold transition ${
                                                 isCurrent
                                                     ? isPaid
                                                         ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-300 cursor-default'
                                                         : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-slate-400 cursor-default'
                                                     : isPaid
                                                     ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-purple-500/25'
                                                     : 'bg-white border border-gray-300 text-slate-700 hover:bg-gray-50 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200'
                                             }`}
                                         >
                                             {isCurrent ? 'Active Plan' : plan.price === 0 ? 'Downgrade to Free' : `Switch to ${plan.name}`}
                                         </button>
                                     </div>
                                 );
                             })}
                        </div>

                        {/* PAYMENT METHOD & AUTO-DEDUCT */}
                        <div className="max-w-4xl mx-auto mt-8 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <WalletIcon size={18} className="text-brand-600" /> Payment Method
                                </h3>
                            </div>
                            <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-800 dark:text-white">Auto-Renewal from Financial Wallet</p>
                                    <p className="text-xs text-slate-500 mt-1 max-w-sm">
                                        Automatically deduct monthly subscription fees from your active business wallet balance. 
                                        Ensure sufficient balance to avoid service interruption.
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-sm font-medium ${isAutoRenewalEnabled ? 'text-green-600' : 'text-slate-500'}`}>
                                        {isAutoRenewalEnabled ? 'Enabled' : 'Disabled'}
                                    </span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="sr-only peer" 
                                            checked={isAutoRenewalEnabled}
                                            onChange={handleToggleAutoRenewal}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 dark:peer-focus:ring-brand-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-brand-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* BILLING HISTORY SECTION */}
                        <div className="max-w-4xl mx-auto mt-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white">Billing History</h3>
                                <button className="text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 font-medium">Download All</button>
                            </div>
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-6 py-3">Invoice ID</th>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Plan</th>
                                        <th className="px-6 py-3">Amount</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700 text-sm">
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-400">INV-2023-10-001</td>
                                        <td className="px-6 py-4 text-slate-800 dark:text-white">Oct 26, 2023</td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">Premium Pro</td>
                                        <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Rp 150.000</td>
                                        <td className="px-6 py-4"><span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full text-xs font-bold">Paid</span></td>
                                        <td className="px-6 py-4">
                                            <button className="flex items-center gap-1 text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"><FileText size={14}/> Invoice</button>
                                        </td>
                                    </tr>
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-400">INV-2023-09-022</td>
                                        <td className="px-6 py-4 text-slate-800 dark:text-white">Sep 26, 2023</td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">Premium Pro</td>
                                        <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Rp 150.000</td>
                                        <td className="px-6 py-4"><span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full text-xs font-bold">Paid</span></td>
                                        <td className="px-6 py-4">
                                            <button className="flex items-center gap-1 text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"><FileText size={14}/> Invoice</button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case 'settings': 
                 return <Settings mode="portal" initialTab={settingsInitialTab} />; // Pass mode="portal"
            default:
                return <OperatorPortal onNavigate={handleSelectTab} onSwitchToBusiness={() => handleSwitchMode('business')} planType={planType} />;
        }
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard onNavigate={handleDashboardNavigation} />;
      case 'vouchers': return <VoucherManager />;
      case 'wallet': return <Wallet onNavigateToPayouts={handleGoToPayouts} />;
      case 'whatsapp': return <TenantInbox platformFilter="whatsapp" />;
      case 'email': return <TenantInbox platformFilter="email" />;
      case 'settings': return <Settings mode="business" />; // Pass mode="business"
      case 'support': return <Support />;
      case 'pppoe': return <PPPoEManager planType={planType} onUpgrade={handleGoToBilling} />;
      default: return <Dashboard onNavigate={handleDashboardNavigation} />;
    }
  };

  if (!isAuthenticated) {
    return (
      <Login 
        onLogin={handleLogin} 
        isDarkMode={darkMode} 
        toggleDarkMode={toggleDarkMode} 
      />
    );
  }

  const headerTitle = role === 'master' 
    ? 'MONIX ADMIN' 
    : (operatorMode === 'portal' ? 'OPERATOR PORTAL' : 'BUSINESS PANEL');

  const headerColor = role === 'master'
    ? 'text-indigo-600 dark:text-indigo-400'
    : (operatorMode === 'portal' ? 'text-slate-700 dark:text-white' : 'text-emerald-600 dark:text-emerald-400');

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleSelectTab} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLogout={handleLogout}
        role={role}
        operatorMode={operatorMode}
        onSwitchMode={handleSwitchMode}
        onUpgrade={handleGoToBilling}
        planType={planType}
      />

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="flex justify-between items-center h-16 px-4 lg:px-8 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 transition-colors">
           
           <div className="flex items-center gap-3">
               <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                 <Menu size={24} />
               </button>
               <div className="flex items-center gap-2">
                   <span className={`font-bold text-lg tracking-tight ${headerColor}`}>
                       {headerTitle}
                   </span>
                   {role === 'tenant' && operatorMode === 'business' && (
                       <span className="hidden sm:inline-block text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full font-medium">
                           Operational Mode
                       </span>
                   )}
               </div>
           </div>

           <div className="flex items-center gap-4">
               
               {/* SIMULATION TOGGLE (For Demo Purposes) */}
               {role === 'tenant' && (
                   <button 
                     onClick={() => {
                       const next = planType === 'free' ? 'premium' : planType === 'premium' ? 'enterprise' : 'free';
                       setActiveTenantPlan(next);
                     }}
                     className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition"
                     title="Simulate Plan Cycle (Free / Premium / Enterprise)"
                   >
                       {planType === 'free' ? (
                           <>
                             <div className="w-2 h-2 rounded-full bg-gray-400"></div> {activePlan.name}
                           </>
                       ) : (
                           <>
                             <Crown size={12} className="text-yellow-500" /> {activePlan.name}
                           </>
                       )}
                   </button>
               )}

               <button 
                 onClick={toggleDarkMode}
                 className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all"
               >
                 {darkMode ? <Sun size={20} /> : <Moon size={20} />}
               </button>

               <div className="h-8 w-px bg-gray-200 dark:bg-slate-700 mx-2 hidden sm:block"></div>

               <div className="flex items-center gap-3">
                   <div className="text-right hidden md:block">
                       <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                           {role === 'master' ? 'Super Administrator' : activeTenant.owner}
                       </p>
                       <p className="text-xs text-slate-500 dark:text-slate-400">
                           {role === 'master' ? 'Monix HQ' : (operatorMode === 'portal' ? 'Owner Account' : activeTenant.name)}
                       </p>
                   </div>
                   <div className={`w-10 h-10 text-white rounded-full flex items-center justify-center font-bold shadow-md ${
                       role === 'master' 
                       ? 'bg-gradient-to-tr from-indigo-500 to-purple-600' 
                       : (operatorMode === 'portal' ? 'bg-slate-700' : 'bg-gradient-to-tr from-emerald-500 to-teal-600')
                   }`}>
                       {role === 'master' ? 'AD' : 'OP'}
                   </div>
               </div>
           </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 lg:p-8 transition-colors">
          <div className="max-w-7xl mx-auto">
             {renderContent()}
          </div>
        </main>

        {/* SECURITY PROMPT MODAL (Global) */}
        {isSecurityModalOpen && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsSecurityModalOpen(false)}></div>
                <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
                    <div className="p-6">
                        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-center text-slate-900 dark:text-white mb-1">Security Check</h3>
                        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-6">
                            Please enter your password to change billing settings.
                        </p>
                        
                        <div className="space-y-4">
                            <div>
                                <input 
                                    type="password" 
                                    placeholder="Your Password" 
                                    autoFocus
                                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white ${
                                        securityError
                                            ? 'border-red-400 dark:border-red-500'
                                            : 'border-gray-300 dark:border-slate-600'
                                    }`}
                                    value={securityPassword}
                                    onChange={(e) => {
                                        setSecurityPassword(e.target.value);
                                        if (securityError) setSecurityError('');
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') confirmAutoRenewalChange();
                                    }}
                                />
                                {securityError && (
                                    <p className="text-xs text-red-500 mt-1.5">{securityError}</p>
                                )}
                            </div>
                            
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => {
                                        setIsSecurityModalOpen(false);
                                        setSecurityError('');
                                    }}
                                    className="flex-1 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={confirmAutoRenewalChange}
                                    className="flex-1 py-2 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700 transition shadow-lg"
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => (
  <FeedbackProvider>
    <AppDataProvider>
      <AppContent />
    </AppDataProvider>
  </FeedbackProvider>
);

export default App;