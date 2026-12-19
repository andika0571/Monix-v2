import React, { useState } from 'react';
import { Users, Building2, CreditCard, Activity, ArrowUp, TrendingUp, AlertTriangle, MessageCircle, Mail, Clock, Calendar } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock Data for different ranges
const DATA_RANGES: Record<string, any[]> = {
  '1D': [
    { date: '00:00', amount: 500000 }, { date: '04:00', amount: 200000 }, 
    { date: '08:00', amount: 800000 }, { date: '12:00', amount: 1500000 }, 
    { date: '16:00', amount: 1200000 }, { date: '20:00', amount: 900000 }
  ],
  '1W': [
    { date: 'Mon', amount: 12000000 }, { date: 'Tue', amount: 15000000 },
    { date: 'Wed', amount: 11000000 }, { date: 'Thu', amount: 18000000 },
    { date: 'Fri', amount: 20000000 }, { date: 'Sat', amount: 25000000 }, { date: 'Sun', amount: 22000000 }
  ],
  '1M': [
    { date: 'W1', amount: 45000000 }, { date: 'W2', amount: 48000000 },
    { date: 'W3', amount: 52000000 }, { date: 'W4', amount: 49000000 }
  ],
  'ALL': [
    { date: 'Jan', amount: 45000000 }, { date: 'Feb', amount: 48000000 },
    { date: 'Mar', amount: 52000000 }, { date: 'Apr', amount: 49000000 },
    { date: 'May', amount: 60000000 }, { date: 'Jun', amount: 75000000 }
  ]
};

interface MasterDashboardProps {
  onNavigate: (tab: string) => void;
}

export const MasterDashboard: React.FC<MasterDashboardProps> = ({ onNavigate }) => {
  const [timeRange, setTimeRange] = useState('ALL');
  const [customDate, setCustomDate] = useState(false);

  const handleRangeChange = (range: string) => {
    setTimeRange(range);
    setCustomDate(range === 'CUSTOM');
  };

  const currentData = DATA_RANGES[timeRange] || DATA_RANGES['ALL'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Global platform metrics and health status.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div onClick={() => onNavigate('master-finance')} className="cursor-pointer hover:transform hover:scale-[1.02] transition-transform">
            <StatCard 
                title="Monthly Recurring Revenue" 
                value="Rp 75.0M" 
                trend="+25%" 
                trendUp={true}
                icon={<TrendingUp className="text-indigo-600 dark:text-indigo-400" size={24} />}
                colorClass="bg-indigo-50 dark:bg-indigo-900"
            />
        </div>
        <div onClick={() => onNavigate('master-tenants')} className="cursor-pointer hover:transform hover:scale-[1.02] transition-transform">
            <StatCard 
                title="Total Active Tenants" 
                value="1,240" 
                trend="+12 this month" 
                trendUp={true}
                icon={<Building2 className="text-blue-600 dark:text-blue-400" size={24} />}
                colorClass="bg-blue-50 dark:bg-blue-900"
            />
        </div>
        <div onClick={() => onNavigate('master-tenants')} className="cursor-pointer hover:transform hover:scale-[1.02] transition-transform">
            <StatCard 
                title="Total End Users" 
                value="145.2K" 
                trend="+5.4%" 
                trendUp={true}
                icon={<Users className="text-emerald-600 dark:text-emerald-400" size={24} />}
                colorClass="bg-emerald-50 dark:bg-emerald-900"
            />
        </div>
        <div onClick={() => onNavigate('master-settings')} className="cursor-pointer hover:transform hover:scale-[1.02] transition-transform">
            <StatCard 
                title="Server Load" 
                value="34%" 
                trend="Stable" 
                trendUp={true}
                icon={<Activity className="text-orange-600 dark:text-orange-400" size={24} />}
                colorClass="bg-orange-50 dark:bg-orange-900"
            />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Global Revenue Chart */}
         <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Platform Revenue</h3>
                
                {/* Date Range Controls */}
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                    {['1D', '1W', '1M', 'ALL'].map((range) => (
                        <button
                            key={range}
                            onClick={() => handleRangeChange(range)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                                timeRange === range 
                                ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-white shadow-sm' 
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                        >
                            {range}
                        </button>
                    ))}
                    <div className="w-px h-4 bg-gray-300 dark:bg-slate-600 mx-1"></div>
                    <button
                        onClick={() => handleRangeChange('CUSTOM')}
                        className={`flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-md transition-all ${
                            timeRange === 'CUSTOM'
                            ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-white shadow-sm' 
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                    >
                        <Calendar size={12} /> Custom
                    </button>
                </div>
            </div>

            {customDate && (
                <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50 rounded-lg flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">From:</span>
                        <input type="date" className="px-2 py-1 text-xs border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">To:</span>
                        <input type="date" className="px-2 py-1 text-xs border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white" />
                    </div>
                    <button className="px-3 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700">Apply</button>
                </div>
            )}

            <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `${value >= 1000000 ? value/1000000 + 'M' : value/1000 + 'K'}`} />
                <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.1)'}}
                    contentStyle={{backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', color: '#f8fafc'}}
                    itemStyle={{color: '#f8fafc'}}
                    formatter={(value: number) => `Rp ${value.toLocaleString()}`}
                />
                <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={timeRange === '1D' ? 20 : 40} />
                </BarChart>
            </ResponsiveContainer>
            </div>
        </div>

        {/* Right Column: Alerts & Communications */}
        <div className="space-y-6">
            
            {/* System Alerts */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">System Alerts</h3>
                <div className="space-y-4">
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-lg flex gap-3">
                        <AlertTriangle className="text-red-600 dark:text-red-400 shrink-0" size={20} />
                        <div>
                            <p className="text-sm font-medium text-red-800 dark:text-red-300">Database High Latency</p>
                            <p className="text-xs text-red-600 dark:text-red-400/80 mt-1">Region: Asia-SE1. Duration: 15m.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Latest Communications Widget */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Latest Inquiries</h3>
                    <button onClick={() => onNavigate('master-whatsapp')} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                    <div className="flex gap-3 items-start border-b border-gray-50 dark:border-slate-700 pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 p-1 -mx-1 rounded transition">
                        <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0">
                            <MessageCircle size={14} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">Budi (CyberNet)</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Siang min, invoice sudah dibayar ya.</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1"><Clock size={10}/> 10 min ago</p>
                        </div>
                    </div>
                    <div className="flex gap-3 items-start border-b border-gray-50 dark:border-slate-700 pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 p-1 -mx-1 rounded transition">
                         <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                            <Mail size={14} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">Desa Connect Support</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Re: Router configuration help needed</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1"><Clock size={10}/> 1 hour ago</p>
                        </div>
                    </div>
                     <div className="flex gap-3 items-start border-b border-gray-50 dark:border-slate-700 pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 p-1 -mx-1 rounded transition">
                        <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0">
                            <MessageCircle size={14} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">Warkop WiFi</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Min, request withdrawal dong.</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1"><Clock size={10}/> 2 hours ago</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};