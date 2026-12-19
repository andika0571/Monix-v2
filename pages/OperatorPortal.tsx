import React from 'react';
import { Server, CreditCard, ArrowRight, ShieldCheck, MapPin, Briefcase, Crown, Lock, Building2, CheckCircle2, XCircle } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

interface OperatorPortalProps {
    onNavigate: (tab: string) => void;
    onSwitchToBusiness: () => void;
    planType?: 'free' | 'premium' | 'enterprise';
}

export const OperatorPortal: React.FC<OperatorPortalProps> = ({ onNavigate, onSwitchToBusiness }) => {
  const { activeTenant, activePlan, plans, routers, planType } = useAppData();

  const sites = [
      { id: 1, name: `${activeTenant.name} (HQ)`, location: activeTenant.location, status: activeTenant.status, routers: routers.length },
  ];

  const isUnlimitedRouters = activePlan.routerLimit === 0;
  const routerUsagePct = isUnlimitedRouters
      ? Math.min(100, Math.max(10, routers.length * 10))
      : Math.min(100, Math.round((routers.length / activePlan.routerLimit) * 100));
  const isPaidPlan = planType !== 'free';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Hero */}
      <div className={`rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden ${isPaidPlan ? 'bg-gradient-to-r from-indigo-900 to-purple-900' : 'bg-gradient-to-r from-slate-900 to-slate-800'}`}>
        <div className="absolute top-0 right-0 p-12 opacity-10">
            {isPaidPlan ? <Crown size={200} /> : <Server size={200} />}
        </div>
        <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 mb-2 font-medium text-white/80">
                <ShieldCheck size={20} /> {activePlan.name} Operator
            </div>
            <h1 className="text-4xl font-bold mb-4">Monix Operator Hub</h1>
            <p className="text-slate-300 text-lg mb-8">
                Central control for your ISP business. Manage your brands, infrastructure, and billing here.
            </p>
            <div className="flex gap-3">
                <button 
                    onClick={onSwitchToBusiness}
                    className="flex items-center gap-3 bg-white text-slate-900 hover:bg-gray-100 px-6 py-3 rounded-xl font-bold text-lg transition shadow-lg"
                >
                    Manage "{activeTenant.name}" <ArrowRight size={20} />
                </button>
                {planType === 'free' && (
                    <button onClick={() => onNavigate('portal-billing')} className="px-6 py-3 rounded-xl font-medium border border-white/30 text-white hover:bg-white/10 transition">
                        View Upgrade Options
                    </button>
                )}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Subscription Status Card (Dynamic from AppDataContext) */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col transition-colors">
              <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${isPaidPlan ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
                      <CreditCard size={24} />
                  </div>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase ${isPaidPlan ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
                      {activePlan.name}
                  </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{isPaidPlan ? `${activePlan.name} Access` : activePlan.name}</h3>
              <p className="text-slate-500 text-sm mt-1 mb-6">
                  {activePlan.description}
              </p>
              
              <div className="space-y-4 flex-1">
                  <div>
                      <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600 dark:text-slate-400">Router Slots</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                              {isUnlimitedRouters ? `${routers.length} / Unlimited` : `${routers.length} / ${activePlan.routerLimit} Used`}
                          </span>
                      </div>
                      <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2">
                          <div
                              className={`h-2 rounded-full ${isUnlimitedRouters || routers.length < activePlan.routerLimit ? 'bg-green-500' : 'bg-red-500'}`}
                              style={{ width: `${routerUsagePct}%` }}
                          ></div>
                      </div>
                  </div>
              </div>

              {planType === 'free' && (
                  <button onClick={() => onNavigate('portal-billing')} className="w-full mt-6 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg transition">
                      Upgrade Now
                  </button>
              )}
          </div>

          {/* Business Sites / Brands Manager */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col transition-colors">
              <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                          <Briefcase size={24} />
                      </div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Business Sites</h3>
                          <p className="text-slate-500 text-sm">Manage your different ISP brands or locations.</p>
                      </div>
                  </div>
                  {/* Both Free and Premium are limited to 1 Site */}
                  <button 
                    disabled={true}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition bg-gray-100 dark:bg-slate-700 text-gray-400 cursor-not-allowed"
                  >
                      <Lock size={14}/> Add New Site
                  </button>
              </div>

              <div className="space-y-4">
                  {sites.map((site) => (
                      <div key={site.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-gray-100 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition gap-4">
                          <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-lg">
                                  {site.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                  <h4 className="font-bold text-slate-800 dark:text-white">{site.name}</h4>
                                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                      <MapPin size={10} /> {site.location}
                                  </p>
                              </div>
                          </div>
                          <div className="flex items-center gap-4 justify-between sm:justify-end w-full sm:w-auto">
                              <div className="text-right">
                                  <p className="text-xs text-slate-400">Routers</p>
                                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{site.routers} Connected</p>
                              </div>
                              <button 
                                onClick={onSwitchToBusiness}
                                className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-medium rounded-lg text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/40"
                              >
                                  Manage
                              </button>
                          </div>
                      </div>
                  ))}

                  {/* Locked Item for Enterprise Upsell */}
                  <div className="flex items-center justify-center p-6 border border-dashed border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50 dark:bg-slate-900/50 opacity-70">
                      <div className="text-center">
                          <div className="w-10 h-10 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-2 text-gray-400">
                              <Building2 size={18} />
                          </div>
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Multi-Site Management</p>
                          <p className="text-xs text-slate-500">Managing multiple brands/sites is an Enterprise feature.</p>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Available Plans Section (Visible in Portal for transparency) */}
      <div className="mt-8">
           <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">Available Plans</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {plans.map((plan) => {
                    const featureList = [
                        { label: plan.routerLimit === 0 ? 'Unlimited Routers' : `Max ${plan.routerLimit} Routers`, available: true },
                        { label: plan.siteLimit === 0 ? 'Unlimited Sites' : `Max ${plan.siteLimit} Business ${plan.siteLimit === 1 ? 'Site' : 'Sites'}`, available: true },
                        { label: plan.voucherLimit === 0 ? 'Unlimited Voucher Batch' : `${plan.voucherLimit} Vouchers / mo`, available: true },
                        { label: 'Full PPPoE Manager', available: plan.pppoeAccess },
                        { label: 'Financial Wallet', available: plan.walletAccess },
                        { label: 'Priority Support', available: plan.prioritySupport },
                    ];
                    const isCurrent = plan.id.toLowerCase() === activePlan.id.toLowerCase();
                    return (
                    <div key={plan.id} className={`relative p-8 rounded-2xl border-2 transition-all ${isCurrent ? 'border-brand-500 ring-4 ring-brand-500/10' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'} bg-white dark:bg-slate-800`}>
                        {isCurrent && (
                            <div className="absolute top-0 right-0 bg-brand-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-lg">CURRENT</div>
                        )}
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                        <p className="text-sm text-slate-500 mt-1">{plan.description}</p>
                        <div className="my-6">
                            <span className="text-4xl font-bold text-slate-900 dark:text-white">
                                {plan.price === 0 ? 'Free' : `Rp ${(plan.price/1000)}k`}
                            </span>
                            {plan.price > 0 && <span className="text-slate-500">/mo</span>}
                        </div>
                        <ul className="space-y-3 mb-8">
                            {featureList.map((feat, idx) => (
                                <li key={idx} className={`flex items-center gap-3 text-sm ${feat.available ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 line-through'}`}>
                                    {feat.available ? <CheckCircle2 size={18} className="text-green-500 shrink-0"/> : <XCircle size={18} className="text-slate-300 shrink-0"/>}
                                    {feat.label}
                                </li>
                            ))}
                        </ul>
                    </div>
                    );
                })}
           </div>
      </div>
    </div>
  );
};