import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { Wallet, Activity, Server, Plus, Printer, Monitor, Clock, CheckCircle2, XCircle, Ban, Smartphone } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { REVENUE_DATA, TRAFFIC_DATA } from '../constants';
import { useAppData } from '../context/AppDataContext';

interface DashboardProps {
    onNavigate?: (tab: string, mode?: 'portal' | 'business') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { activeTenant, routers } = useAppData();
  const onlineRouters = routers.filter((r) => r.status === 'Online').length;
  const offlineRouters = routers.length - onlineRouters;

  // Chart Toggle State
  const [chartMode, setChartMode] = useState<'revenue' | 'network'>('revenue');
  
  // Revenue Filter State
  const [revenueRange, setRevenueRange] = useState<'1D' | '1W' | '1M' | '1Y' | 'Custom'>('1M');

  // Monitor List Tab
  const [monitorTab, setMonitorTab] = useState<'hotspot' | 'pppoe'>('hotspot');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline' | 'expired' | 'isolated'>('all');

  // Business Status State
  const [isShopOpen, setIsShopOpen] = useState(true);

  // Mock Data for Lists
  const HOTSPOT_USERS = [
      { id: 1, name: 'Guest-HP-01', ip: '192.168.20.15', voucher: 'V-8821', package: '1 Hour', status: 'Online', duration: '45m left' },
      { id: 2, name: 'Laptop-Asus', ip: '192.168.20.22', voucher: 'V-9912', package: '1 Day', status: 'Online', duration: '12h left' },
      { id: 3, name: 'User-Disconnected', ip: '-', voucher: 'V-7711', package: '7 Days', status: 'Offline', duration: '5d left (Active)' },
      { id: 4, name: 'Iphone-X', ip: '-', voucher: 'V-5522', package: '1 Hour', status: 'Expired', duration: 'Expired' },
  ];

  const PPPOE_USERS = [
      { id: 1, name: 'Rumah Pak RT', username: 'rt_001', ip: '10.10.10.2', package: 'Home 10Mbps', status: 'Online', expiry: '20 Oct 2023' },
      { id: 2, name: 'Warnet Asep', username: 'asep_net', ip: '10.10.10.5', package: 'Biz 50Mbps', status: 'Online', expiry: '01 Nov 2023' },
      { id: 3, name: 'Pos Kamling', username: 'pos_jaga', ip: '-', package: 'Lite 5Mbps', status: 'Offline', expiry: '15 Nov 2023' },
      { id: 4, name: 'Bu Siti Warung', username: 'siti_warung', ip: '-', package: 'Home 10Mbps', status: 'Isolated', expiry: 'Overdue 3 days' },
  ];

  // Filter Logic
  const getFilteredUsers = () => {
      const data = monitorTab === 'hotspot' ? HOTSPOT_USERS : PPPOE_USERS;
      if (statusFilter === 'all') return data;
      // Simple mapping for demo purposes
      if (statusFilter === 'online') return data.filter(u => u.status === 'Online');
      if (statusFilter === 'offline') return data.filter(u => u.status === 'Offline');
      if (statusFilter === 'expired') return data.filter(u => u.status === 'Expired');
      if (statusFilter === 'isolated') return data.filter(u => u.status === 'Isolated');
      return data;
  };

  const handleNav = (tab: string, mode?: 'portal' | 'business') => {
      if (onNavigate) onNavigate(tab, mode);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Business Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Real-time overview of your business performance and network health.
          </p>
        </div>
        
        {/* Top Right Actions Area */}
        <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
             
             {/* Shop Status Toggle */}
             <div className={`flex items-center gap-3 px-3 py-1.5 rounded-lg border transition ${isShopOpen ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'}`}>
                 <div className="text-xs font-medium">
                     <p className={isShopOpen ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                         {isShopOpen ? 'System Online' : 'Maintenance Mode'}
                     </p>
                 </div>
                 <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={isShopOpen} 
                        onChange={() => setIsShopOpen(!isShopOpen)} 
                    />
                    <div className={`w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 ${isShopOpen ? 'peer-checked:bg-green-500' : 'peer-checked:bg-red-500'}`}></div>
                 </label>
             </div>

             <div className="h-8 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block"></div>

             {/* Quick Actions */}
             <div className="flex gap-2">
                <button 
                    onClick={() => handleNav('vouchers')}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition text-sm font-medium shadow-sm"
                >
                        <Printer size={16} /> Print Batch
                </button>
                <button 
                    onClick={() => handleNav('pppoe')}
                    className="flex items-center gap-2 px-3 py-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition text-sm font-medium shadow-lg shadow-brand-500/20"
                >
                        <Plus size={16} /> New User
                </button>
             </div>
        </div>
      </div>

      {/* Unified Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div onClick={() => handleNav('wallet')} className="cursor-pointer hover:scale-[1.02] transition-transform">
            <StatCard 
            title="Total Revenue (30d)" 
            value={`Rp ${activeTenant.revenue.toLocaleString('id-ID')}`}
            trend="+12.5%" 
            trendUp={true}
            icon={<Wallet className="text-brand-600 dark:text-brand-400" size={24} />}
            colorClass="bg-brand-50 dark:bg-brand-900"
            />
        </div>
        <div onClick={() => handleNav('vouchers')} className="cursor-pointer hover:scale-[1.02] transition-transform">
            <StatCard 
            title="Hotspot User" 
            value="142" 
            trend="+5 Active" 
            trendUp={true}
            icon={<Smartphone className="text-emerald-600 dark:text-emerald-400" size={24} />}
            colorClass="bg-emerald-50 dark:bg-emerald-900"
            />
        </div>
        <div onClick={() => handleNav('pppoe')} className="cursor-pointer hover:scale-[1.02] transition-transform">
            <StatCard 
            title="PPPoE User" 
            value="24" 
            trend="+2 New" 
            trendUp={true}
            icon={<Server className="text-blue-600 dark:text-blue-400" size={24} />}
            colorClass="bg-blue-50 dark:bg-blue-900"
            />
        </div>
        {/* Router Health links to Portal Mode > Routers */}
        <div onClick={() => handleNav('portal-routers', 'portal')} className="cursor-pointer hover:scale-[1.02] transition-transform">
            <StatCard 
            title="Router Health" 
            value={`${onlineRouters}/${routers.length} Online`}
            trend={`${offlineRouters} Offline`}
            trendUp={offlineRouters === 0}
            icon={<Activity className="text-orange-600 dark:text-orange-400" size={24} />}
            colorClass="bg-orange-50 dark:bg-orange-900"
            />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Analytics Chart (Toggleable) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div className="flex items-center gap-4">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Performance Analytics</h3>
                  <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                      <button 
                        onClick={() => setChartMode('revenue')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition flex items-center gap-1 ${chartMode === 'revenue' ? 'bg-white dark:bg-slate-600 text-brand-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                      >
                          <Wallet size={12} /> Revenue
                      </button>
                      <button 
                        onClick={() => setChartMode('network')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition flex items-center gap-1 ${chartMode === 'network' ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                      >
                          <Activity size={12} /> Traffic
                      </button>
                  </div>
              </div>

              {chartMode === 'revenue' && (
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-lg overflow-x-auto max-w-full">
                        {['1D', '1W', '1M', '1Y'].map((range) => (
                            <button 
                                key={range}
                                onClick={() => setRevenueRange(range as any)}
                                className={`px-3 py-1 text-xs font-medium rounded-md transition ${revenueRange === range ? 'bg-white dark:bg-slate-600 text-brand-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                            >
                                {range}
                            </button>
                        ))}
                  </div>
              )}
          </div>

          <div 
            className="h-72 w-full cursor-pointer" 
            onClick={() => { if(chartMode === 'revenue') handleNav('wallet'); }}
            title={chartMode === 'revenue' ? "Go to Wallet details" : ""}
          >
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'revenue' ? (
                  <BarChart data={REVENUE_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `Rp${value/1000}k`} />
                    <Tooltip 
                      cursor={{fill: 'rgba(255,255,255,0.1)'}}
                      contentStyle={{backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', color: '#f8fafc'}}
                      itemStyle={{color: '#f8fafc'}}
                    />
                    <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
              ) : (
                  <AreaChart data={TRAFFIC_DATA}>
                    <defs>
                      <linearGradient id="colorDownload" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorUpload" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `${value}M`} />
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                    <Tooltip 
                        contentStyle={{backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#f8fafc'}}
                        itemStyle={{color: '#f8fafc'}}
                    />
                    <Area type="monotone" dataKey="download" stroke="#3b82f6" fillOpacity={1} fill="url(#colorDownload)" strokeWidth={2} name="Download" />
                    <Area type="monotone" dataKey="upload" stroke="#10b981" fillOpacity={1} fill="url(#colorUpload)" strokeWidth={2} name="Upload" />
                  </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Router Health List */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-lg font-bold text-slate-800 dark:text-white">Router Health</h3>
             <span 
                onClick={() => handleNav('portal-routers', 'portal')}
                className="text-xs font-medium text-brand-600 dark:text-brand-400 cursor-pointer hover:underline"
             >
                View All
             </span>
          </div>
          
          <div className="space-y-4">
            {routers.map((router) => (
              <div 
                key={router.id} 
                onClick={() => handleNav('portal-routers', 'portal')}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-50 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${router.status === 'Online' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{router.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{router.model} • {router.location}</p>
                    </div>
                </div>
                <div className="text-right">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                        router.status === 'Online' 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                        {router.status}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">Sync: {router.lastSync}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DETAILED USER MONITORING SECTION */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Monitor size={20} /> Live Network Monitor
                </h3>
                <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
                    <button 
                        onClick={() => { setMonitorTab('hotspot'); setStatusFilter('all'); }}
                        className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition ${monitorTab === 'hotspot' ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                    >
                        <Smartphone size={16} /> Hotspot
                    </button>
                    <button 
                        onClick={() => { setMonitorTab('pppoe'); setStatusFilter('all'); }}
                        className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition ${monitorTab === 'pppoe' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                    >
                        <Server size={16} /> PPPoE
                    </button>
                </div>
            </div>

            {/* Sub Filter Tabs */}
            <div className="px-6 py-2 bg-slate-50 dark:bg-slate-900/30 border-b border-gray-200 dark:border-slate-700 flex gap-4 overflow-x-auto">
                <button onClick={() => setStatusFilter('all')} className={`text-xs font-medium pb-2 border-b-2 transition ${statusFilter === 'all' ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500'}`}>All Users</button>
                
                <button onClick={() => setStatusFilter('online')} className={`text-xs font-medium pb-2 border-b-2 transition ${statusFilter === 'online' ? 'border-green-500 text-green-600' : 'border-transparent text-slate-500'}`}>Online (Active)</button>
                
                <button onClick={() => setStatusFilter('offline')} className={`text-xs font-medium pb-2 border-b-2 transition ${statusFilter === 'offline' ? 'border-slate-500 text-slate-600' : 'border-transparent text-slate-500'}`}>Offline</button>
                
                {monitorTab === 'hotspot' ? (
                    <button onClick={() => setStatusFilter('expired')} className={`text-xs font-medium pb-2 border-b-2 transition ${statusFilter === 'expired' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500'}`}>Expired</button>
                ) : (
                    <button onClick={() => setStatusFilter('isolated')} className={`text-xs font-medium pb-2 border-b-2 transition ${statusFilter === 'isolated' ? 'border-red-500 text-red-600' : 'border-transparent text-slate-500'}`}>Isolated</button>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">User Identity</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">IP Address</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Package</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                                {monitorTab === 'hotspot' ? 'Session Remaining' : 'Billing Status'}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {getFilteredUsers().map((user: any) => (
                            <tr 
                                key={user.id} 
                                onClick={() => handleNav(monitorTab === 'hotspot' ? 'vouchers' : 'pppoe')}
                                className="hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                            >
                                <td className="px-6 py-4">
                                    <p className="font-medium text-slate-900 dark:text-white text-sm">{user.name}</p>
                                    <p className="text-xs text-slate-500">{monitorTab === 'hotspot' ? user.voucher : `@${user.username}`}</p>
                                </td>
                                <td className="px-6 py-4 text-sm font-mono text-slate-600 dark:text-slate-300">{user.ip}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{user.package}</td>
                                <td className="px-6 py-4">
                                    {user.status === 'Online' && (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full"><CheckCircle2 size={12}/> Online</span>
                                    )}
                                    {user.status === 'Offline' && (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full"><XCircle size={12}/> Offline</span>
                                    )}
                                    {user.status === 'Expired' && (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full"><Clock size={12}/> Expired</span>
                                    )}
                                    {user.status === 'Isolated' && (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-full"><Ban size={12}/> Isolated</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    {monitorTab === 'hotspot' ? (
                                        <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                                            <Clock size={14} className="text-slate-400" /> {user.duration}
                                        </span>
                                    ) : (
                                        <span className={user.expiry && user.expiry.includes('Overdue') ? 'text-red-600 font-bold' : 'text-slate-600 dark:text-slate-300'}>
                                            {user.expiry}
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {getFilteredUsers().length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-sm">
                        No {statusFilter} users found.
                    </div>
                )}
            </div>
      </div>
    </div>
  );
};