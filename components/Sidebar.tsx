import React from 'react';
import { LayoutDashboard, Router as RouterIcon, Ticket, Users, Wallet, Settings, LogOut, X, Building2, BarChart3, Shield, CreditCard, Banknote, MessageSquare, Mail, MessageCircle, HelpCircle, Server, ArrowRightCircle, ArrowLeft, Crown, Inbox } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLogout: () => void;
  role: 'tenant' | 'master';
  operatorMode?: 'portal' | 'business';
  onSwitchMode?: (mode: 'portal' | 'business') => void;
  onUpgrade?: () => void;
  planType?: 'free' | 'premium' | 'enterprise';
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, setIsOpen, onLogout, role, operatorMode = 'business', onSwitchMode, onUpgrade }) => {
  const { activePlan, planType } = useAppData();
  const isPaidPlan = planType !== 'free';
  const routerLimitLabel = activePlan.routerLimit === 0 ? 'Unlimited Routers' : `Max ${activePlan.routerLimit} Routers`;
  const pppoeLabel = activePlan.pppoeAccess ? 'Full PPPoE' : 'No PPPoE';
  
  const operatorPortalItems = [
    { id: 'portal-overview', label: 'Overview & Brands', icon: Building2 },
    { id: 'portal-routers', label: 'Connectivity (Routers)', icon: Server },
    { id: 'portal-billing', label: 'My Subscription', icon: CreditCard },
    { id: 'settings', label: 'Account & Payouts', icon: Shield },
  ];

  const tenantBusinessItems = [
    { id: 'dashboard', label: 'Business Dashboard', icon: LayoutDashboard },
    { id: 'vouchers', label: 'Voucher Manager', icon: Ticket },
    { id: 'pppoe', label: 'PPPoE Users', icon: Users },
    { id: 'wallet', label: 'Financial Wallet', icon: Wallet },
    { id: 'whatsapp', label: 'WhatsApp Center', icon: MessageCircle },
    { id: 'email', label: 'Email Manager', icon: Mail },
    { id: 'settings', label: 'Settings & Integrations', icon: Settings },
    { id: 'support', label: 'Help Center', icon: HelpCircle },
  ];

  const masterItems = [
    { id: 'master-dashboard', label: 'Admin Overview', icon: BarChart3 },
    { id: 'master-tenants', label: 'Tenant Management', icon: Building2 },
    { id: 'master-finance', label: 'Finance & Ledger', icon: Banknote },
    { id: 'master-plans', label: 'Subscription Plans', icon: CreditCard },
    { id: 'master-support', label: 'Support Tickets', icon: MessageSquare },
    { id: 'master-email', label: 'Email Manager', icon: Mail },
    { id: 'master-whatsapp', label: 'WhatsApp Center', icon: MessageCircle },
    { id: 'master-settings', label: 'System Settings', icon: Shield },
  ];

  let menuItems = masterItems;
  if (role === 'tenant') {
    menuItems = operatorMode === 'portal' ? operatorPortalItems : tenantBusinessItems;
  }

  const brandColor = role === 'master' ? 'bg-indigo-600' : 'bg-brand-600';
  const activeColor = role === 'master' ? 'bg-indigo-600 shadow-indigo-900/20' : 'bg-brand-600 shadow-brand-900/20';
  const logoText = role === 'master' ? 'MONIX ADMIN' : (operatorMode === 'portal' ? 'OPERATOR HUB' : 'BUSINESS PANEL');

  const handleNav = (id: string) => {
    setActiveTab(id);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col h-screen
      `}>
        <div className="h-16 flex items-center justify-between px-6 bg-slate-950 shrink-0">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 ${brandColor} rounded-lg flex items-center justify-center font-bold text-xl`}>M</div>
            <span className="text-sm font-bold tracking-tight">{logoText}</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {role === 'tenant' && onSwitchMode && (
            <div className="px-4 py-4 shrink-0">
                {operatorMode === 'portal' ? (
                    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 text-center">
                        <p className="text-xs text-slate-400 mb-2">Ready to manage users?</p>
                        <button 
                            onClick={() => onSwitchMode('business')}
                            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold py-2 px-3 rounded-lg transition shadow-lg shadow-emerald-900/20"
                        >
                            Open Business Panel <ArrowRightCircle size={16} />
                        </button>
                    </div>
                ) : (
                    <button 
                        onClick={() => onSwitchMode('portal')}
                        className="w-full flex items-center gap-2 text-xs text-slate-400 hover:text-white px-2 transition"
                    >
                        <ArrowLeft size={14} /> Back to Operator Portal
                    </button>
                )}
            </div>
        )}

        {/* Added [&::-webkit-scrollbar]:hidden to visually hide scrollbar but keep functionality */}
        <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${activeTab === item.id 
                  ? `${activeColor} text-white shadow-lg` 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        {role === 'tenant' && (
            <div className="px-4 py-4 shrink-0">
                <div className={`rounded-lg p-3 border ${isPaidPlan ? 'bg-gradient-to-br from-indigo-900 to-purple-900 border-purple-500/50' : 'bg-slate-800 border-slate-700'}`}>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-slate-400 uppercase font-semibold">Active Plan</span>
                        {isPaidPlan ? <Crown size={14} className="text-yellow-400" /> : null}
                    </div>
                    <div className="flex justify-between items-center mb-1">
                        <span className={`text-sm font-bold ${isPaidPlan ? 'text-white' : 'text-slate-300'}`}>
                            {activePlan.name}
                        </span>
                        {planType === 'free' && (
                            <button
                                onClick={() => {
                                    if (onUpgrade) {
                                        onUpgrade();
                                    } else {
                                        onSwitchMode?.('portal');
                                        setActiveTab('portal-billing');
                                    }
                                    if (window.innerWidth < 1024) {
                                        setIsOpen(false);
                                    }
                                }}
                                className="text-[10px] bg-brand-600 hover:bg-brand-500 text-white px-2 py-0.5 rounded transition"
                            >
                                Upgrade
                            </button>
                        )}
                    </div>
                    <p className={`text-[10px] ${isPaidPlan ? 'text-purple-200' : 'text-slate-400'}`}>
                        {routerLimitLabel}, {pppoeLabel}
                    </p>
                </div>
            </div>
        )}

        <div className="p-4 border-t border-slate-800 shrink-0">
          <button 
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 w-full transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
    </>
  );
};