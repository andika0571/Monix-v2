import React, { useState } from 'react';
import { Search, Filter, MoreVertical, Ban, CheckCircle, ArrowLeft, Router, Wallet, History, Users, Activity, Server, Wifi, Mail, MessageCircle, Crown, CreditCard, X } from 'lucide-react';
import { Tenant } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useFeedback } from '../components/FeedbackProvider';
import { useAppData } from '../context/AppDataContext';

export const MasterTenants: React.FC = () => {
  const { toast, confirm } = useFeedback();
  const { tenants, plans, getPlanById, updateTenantPlan, toggleTenantStatus } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Suspended'>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const selectedTenant = selectedTenantId ? tenants.find((t) => t.id === selectedTenantId) || null : null;
  const [userTab, setUserTab] = useState<'hotspot' | 'pppoe'>('hotspot');
  
  // Change Plan Modal State
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [newPlanSelection, setNewPlanSelection] = useState('');

  // Mock data for specific tenant details
  const TENANT_REVENUE_DATA = [
      { month: 'Jul', revenue: 1500000 },
      { month: 'Aug', revenue: 2300000 },
      { month: 'Sep', revenue: 2100000 },
      { month: 'Oct', revenue: 2800000 },
  ];

  const TENANT_ROUTERS = [
      { id: 'r1', name: 'Main Mikrotik', model: 'RB4011', ip: '192.168.88.1', status: 'Online', location: 'Server Room' },
      { id: 'r2', name: 'Hotspot Village A', model: 'OmniTik', ip: '10.5.50.1', status: 'Online', location: 'Tower A' },
      { id: 'r3', name: 'Hotspot Village B', model: 'LHG 5', ip: '10.5.50.2', status: 'Offline', location: 'Tower B (Remote)' },
  ];

  const END_USERS = {
      hotspot: [
          { id: 'u1', name: 'User-Guest-01', ip: '192.168.20.10', package: '1 Hour', usage: '150 MB', status: 'Active' },
          { id: 'u2', name: 'Cafe-Vip-05', ip: '192.168.20.15', package: '1 Day Unlimited', usage: '2.1 GB', status: 'Active' },
          { id: 'u3', name: 'User-Guest-99', ip: '192.168.20.40', package: '1 Hour', usage: '10 MB', status: 'Expired' },
      ],
      pppoe: [
          { id: 'p1', name: 'Home-Budi-01', ip: '10.10.10.2', package: 'Home 10Mbps', usage: '450 GB', status: 'Connected' },
          { id: 'p2', name: 'Office-Desa', ip: '10.10.10.5', package: 'Biz 50Mbps', usage: '1.2 TB', status: 'Connected' },
          { id: 'p3', name: 'Gamer-Net-01', ip: '10.10.10.8', package: 'Gamer 20Mbps', usage: '0 B', status: 'Disconnected' },
      ]
  };

  const TENANT_HISTORY = [
      { date: '2023-10-26 10:00', action: 'Withdrawal Approved', detail: 'Rp 500.000 via BCA' },
      { date: '2023-10-25 14:30', action: 'Plan Upgrade', detail: 'Upgraded to Premium Plan' },
      { date: '2023-10-20 09:15', action: 'Router Added', detail: 'Added new NAS "Hotspot Village B"' },
      { date: '2023-10-01 11:00', action: 'Monthly Invoice Paid', detail: 'Invoice #INV-2023-10' },
  ];

  const filteredTenants = tenants.filter((tenant) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
          !q ||
          tenant.name.toLowerCase().includes(q) ||
          tenant.owner.toLowerCase().includes(q) ||
          tenant.id.toLowerCase().includes(q) ||
          tenant.email.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || tenant.status === statusFilter;
      return matchesSearch && matchesStatus;
  });

  const handleUpdatePlan = () => {
      if (selectedTenant && newPlanSelection) {
          updateTenantPlan(selectedTenant.id, newPlanSelection);
          const chosenPlan = getPlanById(newPlanSelection);
          setIsPlanModalOpen(false);
          toast(`Updated ${selectedTenant.name} to ${chosenPlan.name} plan (synced with Client).`, 'success');
      }
  };

  const handleToggleSuspend = async () => {
      if (!selectedTenant) return;
      const nextStatus: Tenant['status'] = selectedTenant.status === 'Active' ? 'Suspended' : 'Active';
      const confirmed = await confirm({
          title: nextStatus === 'Suspended' ? 'Suspend Tenant' : 'Reactivate Tenant',
          message:
              nextStatus === 'Suspended'
                  ? `Are you sure you want to suspend "${selectedTenant.name}"? Their routers will lose access.`
                  : `Reactivate "${selectedTenant.name}" and restore dashboard access?`,
          confirmLabel: nextStatus === 'Suspended' ? 'Suspend' : 'Reactivate',
          cancelLabel: 'Cancel',
          destructive: nextStatus === 'Suspended',
      });
      if (confirmed) {
          toggleTenantStatus(selectedTenant.id, nextStatus);
          toast(`${selectedTenant.name} is now ${nextStatus}.`, nextStatus === 'Suspended' ? 'warning' : 'success');
      }
  };

  if (selectedTenant) {
      const selectedPlanObj = getPlanById(selectedTenant.plan);
      return (
          <div className="space-y-6 animate-in slide-in-from-right duration-300 relative">
              {/* Detail Header */}
              <div className="flex flex-col md:flex-row md:items-start gap-4 justify-between bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                  <div className="flex items-start gap-4">
                        <button 
                            onClick={() => setSelectedTenantId(null)}
                            className="mt-1 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedTenant.name}</h1>
                                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${selectedTenant.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700'}`}>
                                    {selectedTenant.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 dark:text-slate-400 text-sm mt-1">
                                <span>Owner: {selectedTenant.owner}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><Mail size={12}/> {selectedTenant.email}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><MessageCircle size={12}/> +{selectedTenant.phone}</span>
                            </div>
                            
                            {/* Contact Action Buttons */}
                            <div className="flex gap-2 mt-4">
                                <a 
                                    href={`https://wa.me/${selectedTenant.phone}`} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="flex items-center gap-2 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm font-medium rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition"
                                >
                                    <MessageCircle size={14} /> Chat WhatsApp
                                </a>
                                <a 
                                    href={`mailto:${selectedTenant.email}`}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-sm font-medium rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
                                >
                                    <Mail size={14} /> Send Email
                                </a>
                            </div>
                        </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                      <button
                          type="button"
                          onClick={handleToggleSuspend}
                          className={`flex-1 md:flex-none px-4 py-2 border rounded-lg text-sm font-medium transition ${
                              selectedTenant.status === 'Active'
                                  ? 'border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                                  : 'border-green-200 dark:border-green-900/50 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
                          }`}
                      >
                          {selectedTenant.status === 'Active' ? 'Suspend Tenant' : 'Reactivate Tenant'}
                      </button>
                  </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Revenue</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Rp {selectedTenant.revenue.toLocaleString('id-ID')}</h3>
                            <p className="text-xs text-green-600 flex items-center gap-1 mt-1"><Activity size={12}/> +12% this month</p>
                        </div>
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
                            <Wallet size={24} />
                        </div>
                   </div>
                   <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Routers</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedTenant.routers} Units</h3>
                            <p className="text-xs text-slate-500 mt-1">
                              Plan Limit: {selectedPlanObj.routerLimit === 0 ? 'Unlimited' : `${selectedPlanObj.routerLimit} Routers`}
                            </p>
                        </div>
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-lg">
                            <Router size={24} />
                        </div>
                   </div>
                   <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">End Users</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">1,402</h3>
                            <p className="text-xs text-blue-600 flex items-center gap-1 mt-1"><Users size={12}/> Active Now: 85</p>
                        </div>
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                            <Users size={24} />
                        </div>
                   </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Revenue & Routers & Users */}
                  <div className="lg:col-span-2 space-y-6">
                      {/* Revenue Chart */}
                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Revenue Trend</h3>
                          <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={TENANT_REVENUE_DATA}>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} tickFormatter={(val) => `Rp ${val/1000}k`}/>
                                      <Tooltip cursor={{fill: 'rgba(255,255,255,0.1)'}} contentStyle={{backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff'}} />
                                      <Bar dataKey="revenue" fill="#6366f1" radius={[4,4,0,0]} barSize={40} />
                                  </BarChart>
                              </ResponsiveContainer>
                          </div>
                      </div>

                      {/* Router List (Styled like Tenant Router Manager) */}
                      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                          <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700">
                              <h3 className="font-bold text-slate-900 dark:text-white">Router Health</h3>
                          </div>
                          <div className="divide-y divide-gray-100 dark:divide-slate-700">
                                {TENANT_ROUTERS.map(router => (
                                    <div key={router.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300">
                                                <Server size={18} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white">{router.name}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{router.model} • {router.location}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                            router.status === 'Online' 
                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${router.status === 'Online' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                            {router.status}
                                            </span>
                                            <p className="text-[10px] text-slate-400 mt-1 font-mono">{router.ip}</p>
                                        </div>
                                    </div>
                                ))}
                          </div>
                      </div>

                      {/* Detailed End Users Tab */}
                      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                           <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                                <h3 className="font-bold text-slate-900 dark:text-white">User Sessions</h3>
                                <div className="flex gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                                    <button 
                                        onClick={() => setUserTab('hotspot')}
                                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${userTab === 'hotspot' ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                                    >
                                        Hotspot
                                    </button>
                                    <button 
                                        onClick={() => setUserTab('pppoe')}
                                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${userTab === 'pppoe' ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                                    >
                                        PPPoE
                                    </button>
                                </div>
                           </div>
                           <table className="w-full text-left">
                              <thead className="bg-slate-50 dark:bg-slate-900/50">
                                  <tr>
                                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">User / Profile</th>
                                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">IP Address</th>
                                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Usage</th>
                                      <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                  {END_USERS[userTab].map((user) => (
                                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                          <td className="px-6 py-3">
                                              <div className="flex items-center gap-2">
                                                  {userTab === 'hotspot' ? <Wifi size={14} className="text-orange-500"/> : <Server size={14} className="text-blue-500"/>}
                                                  <div>
                                                      <p className="text-sm font-medium text-slate-900 dark:text-white">{user.name}</p>
                                                      <p className="text-xs text-slate-500">{user.package}</p>
                                                  </div>
                                              </div>
                                          </td>
                                          <td className="px-6 py-3 text-sm text-slate-600 dark:text-slate-300 font-mono">{user.ip}</td>
                                          <td className="px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300">{user.usage}</td>
                                          <td className="px-6 py-3">
                                              <span className={`text-xs px-2 py-1 rounded-full ${
                                                  user.status === 'Active' || user.status === 'Connected'
                                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                                  : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                              }`}>
                                                  {user.status}
                                              </span>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  </div>

                  {/* Right Column: History & Info */}
                  <div className="space-y-6">
                      {/* Subscription Info */}
                      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-4 opacity-10">
                              <Crown size={100} />
                          </div>
                          <p className="text-indigo-100 text-sm font-medium mb-1">Current Subscription</p>
                          <h3 className="text-2xl font-bold mb-4">{selectedTenant.plan} Plan</h3>
                          <div className="space-y-2 text-sm text-indigo-100">
                              <div className="flex justify-between">
                                  <span>Billing Cycle</span>
                                  <span className="font-semibold text-white">Monthly</span>
                              </div>
                              <div className="flex justify-between">
                                  <span>Next Bill</span>
                                  <span className="font-semibold text-white">01 Nov 2023</span>
                              </div>
                              <div className="flex justify-between">
                                  <span>Amount</span>
                                  <span className="font-semibold text-white">
                                      Rp {selectedPlanObj.price.toLocaleString('id-ID')}
                                  </span>
                              </div>
                          </div>
                          <button 
                            onClick={() => {
                                setNewPlanSelection(selectedPlanObj.id);
                                setIsPlanModalOpen(true);
                            }}
                            className="w-full mt-6 bg-white/20 hover:bg-white/30 text-white py-2 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2"
                          >
                              <CreditCard size={14} /> Change Plan
                          </button>
                      </div>

                      {/* History Timeline */}
                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                              <History size={18} /> Activity Log
                          </h3>
                          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                              {TENANT_HISTORY.map((item, idx) => (
                                  <div key={idx} className="relative flex items-start group">
                                      <div className="absolute left-0 h-5 w-5 rounded-full border border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-700 group-hover:bg-indigo-500 transition-colors"></div>
                                      <div className="pl-8">
                                          <p className="text-xs text-slate-500 dark:text-slate-400">{item.date}</p>
                                          <p className="text-sm font-semibold text-slate-800 dark:text-white">{item.action}</p>
                                          <p className="text-xs text-slate-600 dark:text-slate-300">{item.detail}</p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>
              </div>

              {/* Change Plan Modal */}
              {isPlanModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsPlanModalOpen(false)}></div>
                    <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                            <h3 className="font-bold text-slate-800 dark:text-white">Change Subscription</h3>
                            <button onClick={() => setIsPlanModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-900/50">
                                <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">Current Plan: {selectedTenant.plan}</p>
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Changing the plan will update the tenant's features and role access immediately.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select New Plan</label>
                                <div className="space-y-2">
                                    {plans.map((plan) => (
                                        <label 
                                            key={plan.id}
                                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition ${
                                                newPlanSelection.toLowerCase() === plan.id.toLowerCase()
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                                                : 'border-gray-200 dark:border-slate-700 hover:border-indigo-300'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <input 
                                                    type="radio" 
                                                    name="plan" 
                                                    value={plan.id} 
                                                    checked={newPlanSelection.toLowerCase() === plan.id.toLowerCase()}
                                                    onChange={(e) => setNewPlanSelection(e.target.value)}
                                                    className="text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <span className="font-medium text-slate-900 dark:text-white">{plan.name}</span>
                                            </div>
                                            <span className={`text-xs font-bold ${plan.price === 0 ? 'text-slate-500' : plan.id === 'enterprise' ? 'text-purple-600' : 'text-indigo-600'}`}>
                                                {plan.price === 0 ? 'Rp 0' : `Rp ${Math.round(plan.price / 1000)}k`}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                            <button onClick={() => setIsPlanModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                            <button 
                                onClick={handleUpdatePlan}
                                className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition"
                            >
                                Update Subscription
                            </button>
                        </div>
                    </div>
                </div>
              )}
          </div>
      );
  }

  return (
    <div className="space-y-6">
      {/* ... Existing List View Code ... */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tenant Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Monitor and manage ISP operators.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col md:flex-row gap-4 transition-colors">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tenants by name, owner or ID..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex gap-2 relative">
            <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
                    statusFilter !== 'All'
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
            >
                <Filter size={18} />
                {statusFilter === 'All' ? 'Filter Status' : `Status: ${statusFilter}`}
            </button>
            {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-20 py-1">
                    {(['All', 'Active', 'Suspended'] as const).map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => {
                                setStatusFilter(st);
                                setIsFilterOpen(false);
                            }}
                            className={`w-full text-left px-3 py-1.5 text-sm transition ${
                                statusFilter === st
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                        >
                            {st === 'All' ? 'All Statuses' : st}
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Tenant List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tenant Name</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Routers</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredTenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No tenants match your search or status filter.
                  </td>
                </tr>
              ) : filteredTenants.map((tenant) => (
                <tr 
                    key={tenant.id} 
                    onClick={() => setSelectedTenantId(tenant.id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                        {tenant.name.substring(0,2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{tenant.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{tenant.owner}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold ${
                         tenant.plan === 'Premium' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                         tenant.plan === 'Enterprise' ? 'bg-indigo-900 text-white dark:bg-indigo-700' :
                         'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                     }`}>
                         {tenant.plan}
                     </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{tenant.routers} Units</td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{tenant.joinedDate}</td>
                  <td className="px-6 py-4">
                    {tenant.status === 'Active' ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full w-fit">
                            <CheckCircle size={12} /> Active
                        </span>
                    ) : (
                        <span className="flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-full w-fit">
                            <Ban size={12} /> Suspended
                        </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400">
                        <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};