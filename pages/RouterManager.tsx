import React, { useState, useEffect } from 'react';
import { Plus, Search, Server, RefreshCw, Download, X, Power, Activity, Terminal, Play, Check, Copy, AlertTriangle, Lock, ChevronRight, Hash, MapPin, Building2 } from 'lucide-react';
import { RouterDevice } from '../types';
import { useFeedback } from '../components/FeedbackProvider';
import { useAppData } from '../context/AppDataContext';

interface RouterManagerProps {
    planType?: 'free' | 'premium' | 'enterprise';
    onUpgrade?: () => void;
}

export const RouterManager: React.FC<RouterManagerProps> = ({ onUpgrade }) => {
  const { toast } = useFeedback();
  const { routers, addRouter, syncUnlockedRouters, syncSingleRouter, activePlan, activeTenant, planType } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [manageRouter, setManageRouter] = useState<RouterDevice | null>(null);

  // Add Router Wizard State
  const [wizardStep, setWizardStep] = useState(1); // 1: Details, 2: Script
  const [newRouterData, setNewRouterData] = useState({
      name: '',
      brand: 'mikrotik', // mikrotik, openwrt, cisco
      ip: '',
      port: '8728', // Default API port
      location: '',
      vpnUser: '',
      vpnPass: ''
  });

  // Default Parent Site (Synced with activeTenant)
  const PARENT_SITE = {
      name: `${activeTenant.name} (HQ)`,
      city: activeTenant.location,
      id: "SITE-001"
  };

  // Update default port when brand changes
  useEffect(() => {
      if (newRouterData.brand === 'mikrotik') setNewRouterData(prev => ({ ...prev, port: '8728' }));
      else if (newRouterData.brand === 'cisco') setNewRouterData(prev => ({ ...prev, port: '22' }));
      else if (newRouterData.brand === 'openwrt') setNewRouterData(prev => ({ ...prev, port: '22' }));
      else if (newRouterData.brand === 'ui') setNewRouterData(prev => ({ ...prev, port: '8443' }));
  }, [newRouterData.brand]);

  // Calculate Limits (0 = Unlimited)
  const isUnlimited = activePlan.routerLimit === 0;
  const ROUTER_LIMIT = isUnlimited ? Infinity : activePlan.routerLimit;
  const currentCount = routers.length;
  const isLimitReached = !isUnlimited && currentCount >= ROUTER_LIMIT;

  // Compute lock status from original index BEFORE applying search filter
  const indexedRouters = routers.map((router, originalIndex) => ({
      router,
      originalIndex,
      isLocked: originalIndex >= ROUTER_LIMIT,
  }));

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const filteredRouters = normalizedQuery
      ? indexedRouters.filter(({ router }) =>
            router.name.toLowerCase().includes(normalizedQuery) ||
            router.ipAddress.toLowerCase().includes(normalizedQuery) ||
            router.model.toLowerCase().includes(normalizedQuery) ||
            router.location.toLowerCase().includes(normalizedQuery)
        )
      : indexedRouters;

  const handleManage = (router: RouterDevice) => {
    setManageRouter(router);
  };

  const handleAddRouterComplete = () => {
    const brandLabels: Record<string, string> = {
      mikrotik: 'MikroTik RouterOS',
      openwrt: 'OpenWRT',
      ui: 'UniFi Controller',
      cisco: 'Cisco IOS',
    };
    const newDevice: RouterDevice = {
      id: `r-${Date.now()}`,
      name: newRouterData.name.trim() || `Router-${routers.length + 1}`,
      ipAddress: newRouterData.ip.trim() || '10.10.0.1',
      status: 'Online',
      model: brandLabels[newRouterData.brand] || 'MikroTik RouterOS',
      location: newRouterData.location.trim() || 'Branch Site',
      lastSync: 'Just now',
    };
    addRouter(newDevice);
    setNewRouterData({
      name: '',
      brand: 'mikrotik',
      ip: '',
      port: '8728',
      location: '',
      vpnUser: '',
      vpnPass: '',
    });
    setIsModalOpen(false);
    setWizardStep(1);
    toast(`Router "${newDevice.name}" added and awaiting sync (simulation).`, 'success');
  };

  const handleSyncAll = () => {
    syncUnlockedRouters(ROUTER_LIMIT);
    toast('All unlocked routers synced (simulation).', 'success');
  };

  const handleManageAction = (actionLabel: string) => {
    if (!manageRouter) return;
    if (actionLabel === 'Sync Config') {
      syncSingleRouter(manageRouter.id);
      setManageRouter({ ...manageRouter, lastSync: 'Just now' });
    }
    toast(`${actionLabel} executed on "${manageRouter.name}" (simulation).`, actionLabel === 'Reboot' ? 'warning' : 'info');
  };

  const handleCopyScript = async () => {
    const script = generateScript();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(script);
      }
      toast('Script copied to clipboard!', 'success');
    } catch {
      toast('Clipboard unavailable. Please copy the script manually.', 'warning');
    }
  };

  const generateScript = () => {
      if (newRouterData.brand === 'mikrotik') {
          return `# Paste this into MikroTik Terminal
/radius add address=103.10.10.10 secret=monix_secure_123 service=hotspot,ppp
/ip hotspot profile set [find] radius-accounting=yes use-radius=yes
/system identity set name="${newRouterData.name}"
# Monix System expects API access on Port ${newRouterData.port}
/ip service set api port=${newRouterData.port} disabled=no
/tool fetch url="https://api.monix.id/install?id=${newRouterData.vpnUser}&port=${newRouterData.port}&site=${PARENT_SITE.id}" mode=https`;
      } else if (newRouterData.brand === 'openwrt') {
          return `# Run on OpenWRT SSH (Port ${newRouterData.port})
opkg update
opkg install freeradius3-common
uci set chilli.@chilli[0].radiusserver1='103.10.10.10'
uci set chilli.@chilli[0].radiussecret='monix_secure_123'
uci commit chilli
/etc/init.d/chilli restart`;
      }
      return "# Brand not supported for auto-script yet.";
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Router Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your NAS devices and Radius connections.</p>
        </div>
        <button 
            onClick={() => {
                setWizardStep(1);
                setIsModalOpen(true);
            }}
            disabled={isLimitReached}
            className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg transition ${
                isLimitReached 
                ? 'bg-slate-400 cursor-not-allowed' 
                : 'bg-brand-600 hover:bg-brand-700'
            }`}
        >
          {isLimitReached ? <Lock size={18} /> : <Plus size={18} />}
          {isLimitReached ? 'Limit Reached' : 'Add Router'}
        </button>
      </div>

      {/* Plan Usage Indicator */}
      <div className={`p-4 rounded-xl border flex justify-between items-center ${
          isLimitReached 
          ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/50' 
          : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/50'
      }`}>
          <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isLimitReached ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                  <Server size={20} />
              </div>
              <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                      Router Slots: {currentCount} / {isUnlimited ? 'Unlimited' : ROUTER_LIMIT} Used
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                      Current Plan: <span className="uppercase font-semibold">{activePlan.name}</span>
                  </p>
              </div>
          </div>
          {planType === 'free' && isLimitReached && (
              <button
                  onClick={onUpgrade}
                  className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 font-medium transition"
              >
                  Upgrade to Premium
              </button>
          )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col md:flex-row gap-4 transition-colors">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search router by name or IP..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
            <button
                onClick={handleSyncAll}
                className="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors"
            >
                <RefreshCw size={18} />
                Sync All
            </button>
        </div>
      </div>

      {/* Router List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-12 text-center">#</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Name</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">IP Address</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredRouters.length > 0 ? filteredRouters.map(({ router, originalIndex, isLocked }) => {
                return (
                    <tr key={router.id} className={`transition ${isLocked ? 'bg-gray-50 dark:bg-slate-900 opacity-60 grayscale' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}>
                    <td className="px-4 py-4 text-center text-sm font-mono text-slate-400 dark:text-slate-500">
                        {originalIndex + 1}
                    </td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isLocked ? 'bg-gray-200 text-gray-500' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                            {isLocked ? <Lock size={18} /> : <Server size={18} />}
                        </div>
                        <div>
                            <p className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                {router.name}
                                {isLocked && <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 rounded border border-gray-300">LOCKED</span>}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{router.model}</p>
                        </div>
                        </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300 font-mono">{router.ipAddress}</td>
                    <td className="px-6 py-4">
                        {isLocked ? (
                             <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                Disabled
                             </span>
                        ) : (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            router.status === 'Online' 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${router.status === 'Online' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            {router.status}
                            </span>
                        )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{router.location}</td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                            <button
                                disabled={isLocked}
                                onClick={() => toast(`Config script exported for "${router.name}" (simulation).`, 'info')}
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-slate-700 rounded transition disabled:cursor-not-allowed disabled:hover:text-slate-500"
                                title="Download Config"
                            >
                                <Download size={16} />
                            </button>
                            <button 
                                disabled={isLocked}
                                onClick={() => handleManage(router)}
                                className="text-sm text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 font-medium px-2 py-1 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded transition disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
                            >
                                Manage
                            </button>
                        </div>
                    </td>
                    </tr>
                );
              }) : (
                <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                        No routers matched "{searchTerm}".
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Router Modal (WIZARD) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white">Add New Router</h3>
                        <p className="text-xs text-slate-500">Step {wizardStep} of 2: {wizardStep === 1 ? 'Device Details' : 'Connectivity Setup'}</p>
                    </div>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>

                {/* Body Content */}
                <div className="p-6">
                    
                    {/* STEP 1: Form */}
                    {wizardStep === 1 && (
                        <div className="space-y-4 animate-in slide-in-from-right">
                             {/* Site Context Banner */}
                             <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50 rounded-lg p-3 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-md">
                                        <Building2 size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wide">Connecting to Site</p>
                                        <p className="font-semibold text-slate-800 dark:text-white">{PARENT_SITE.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                            <MapPin size={10} /> {PARENT_SITE.city}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs bg-white dark:bg-slate-800 px-2 py-1 rounded border border-indigo-100 dark:border-slate-600 text-slate-500">
                                        ID: {PARENT_SITE.id}
                                    </span>
                                </div>
                             </div>

                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Router Brand / OS</label>
                                <select 
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                    value={newRouterData.brand}
                                    onChange={(e) => setNewRouterData({...newRouterData, brand: e.target.value})}
                                >
                                    <option value="mikrotik">MikroTik RouterOS</option>
                                    <option value="openwrt">OpenWRT / CoovaChilli</option>
                                    <option value="ui">Ubiquiti (Unifi Controller)</option>
                                    <option value="cisco">Cisco IOS</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-12 gap-4">
                                <div className="col-span-8">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Router Name</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. HQ-Mikrotik" 
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                        value={newRouterData.name}
                                        onChange={(e) => setNewRouterData({...newRouterData, name: e.target.value})}
                                    />
                                </div>
                                <div className="col-span-4">
                                     <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location Detail</label>
                                     <input 
                                        type="text" 
                                        placeholder="e.g. Server Room" 
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                        value={newRouterData.location}
                                        onChange={(e) => setNewRouterData({...newRouterData, location: e.target.value})}
                                     />
                                </div>
                                <div className="col-span-8">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Public IP / DDNS</label>
                                    <input 
                                        type="text" 
                                        placeholder="103.x.x.x" 
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                        value={newRouterData.ip}
                                        onChange={(e) => setNewRouterData({...newRouterData, ip: e.target.value})}
                                    />
                                </div>
                                <div className="col-span-4">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">API Port</label>
                                    <input 
                                        type="text" 
                                        placeholder="Port" 
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                        value={newRouterData.port}
                                        onChange={(e) => setNewRouterData({...newRouterData, port: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-100 dark:border-yellow-900/50 flex gap-2">
                                <AlertTriangle className="text-yellow-600 dark:text-yellow-500 shrink-0" size={18} />
                                <p className="text-xs text-yellow-800 dark:text-yellow-200">
                                    Ensure Port {newRouterData.port} is open. This router will be registered under the <strong>{PARENT_SITE.name}</strong> site.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Script */}
                    {wizardStep === 2 && (
                        <div className="space-y-4 animate-in slide-in-from-right">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-lg flex items-center justify-center">
                                    <Terminal size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 dark:text-white">Run this on your {newRouterData.brand === 'mikrotik' ? 'MikroTik Terminal' : 'Router CLI'}</h4>
                                    <p className="text-xs text-slate-500">Copy the command below and paste it into your router's terminal window.</p>
                                </div>
                            </div>

                            <div className="relative group">
                                <pre className="bg-slate-900 text-green-400 p-4 rounded-lg text-xs font-mono overflow-x-auto whitespace-pre-wrap border border-slate-700 shadow-inner">
                                    {generateScript()}
                                </pre>
                                <button 
                                    onClick={handleCopyScript}
                                    className="absolute top-2 right-2 p-2 bg-slate-800 text-white rounded hover:bg-slate-700 transition opacity-0 group-hover:opacity-100"
                                    title="Copy to Clipboard"
                                >
                                    <Copy size={14} />
                                </button>
                            </div>

                            <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-gray-100 dark:border-slate-700">
                                <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-brand-600 animate-spin"></div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Waiting for connection on IP {newRouterData.ip || '...'} : {newRouterData.port} ...</p>
                            </div>
                        </div>
                    )}

                </div>

                {/* Footer Buttons */}
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    {wizardStep === 1 ? (
                        <>
                             <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                             <button 
                                onClick={() => {
                                    if (!newRouterData.name.trim() || !newRouterData.ip.trim()) {
                                        toast('Please enter router name and IP/DDNS address.', 'warning');
                                        return;
                                    }
                                    setWizardStep(2);
                                }} 
                                className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition flex items-center gap-2"
                             >
                                Next Step <ChevronRight size={16} />
                             </button>
                        </>
                    ) : (
                        <>
                             <button onClick={() => setWizardStep(1)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Back</button>
                             <button 
                                onClick={handleAddRouterComplete} 
                                className="px-4 py-2 bg-green-600 text-white font-medium hover:bg-green-700 rounded-lg transition flex items-center gap-2"
                             >
                                <Check size={16} /> I've Pasted the Script
                             </button>
                        </>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Manage Router Modal (Control Panel) */}
      {manageRouter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setManageRouter(null)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                 <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${manageRouter.status === 'Online' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <div>
                             <h3 className="font-bold text-slate-800 dark:text-white">{manageRouter.name} Control Panel</h3>
                             <p className="text-xs text-slate-500 dark:text-slate-400">{manageRouter.ipAddress} • {manageRouter.model}</p>
                        </div>
                    </div>
                    <button onClick={() => setManageRouter(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Status Box */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-gray-100 dark:border-slate-700">
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                            <Activity size={16} /> System Resources
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500 dark:text-slate-400">CPU Load</span>
                                <span className="text-slate-800 dark:text-white font-mono">12%</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-1.5">
                                <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '12%' }}></div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500 dark:text-slate-400">Memory</span>
                                <span className="text-slate-800 dark:text-white font-mono">145MB / 256MB</span>
                            </div>
                             <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-1.5">
                                <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '56%' }}></div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500 dark:text-slate-400">Uptime</span>
                                <span className="text-slate-800 dark:text-white font-mono">14d 02:30:11</span>
                            </div>
                        </div>
                    </div>

                    {/* Actions Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => handleManageAction('Reboot')}
                            className="flex flex-col items-center justify-center p-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl hover:border-red-500 hover:text-red-600 dark:hover:border-red-500 dark:hover:text-red-400 transition group"
                        >
                            <Power size={24} className="mb-2 text-slate-400 dark:text-slate-500 group-hover:text-red-500" />
                            <span className="text-xs font-semibold">Reboot</span>
                        </button>
                         <button
                            onClick={() => handleManageAction('Sync Config')}
                            className="flex flex-col items-center justify-center p-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl hover:border-brand-500 hover:text-brand-600 transition group"
                         >
                            <RefreshCw size={24} className="mb-2 text-slate-400 dark:text-slate-500 group-hover:text-brand-500" />
                            <span className="text-xs font-semibold">Sync Config</span>
                        </button>
                        <button
                            onClick={() => handleManageAction('Terminal')}
                            className="flex flex-col items-center justify-center p-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl hover:border-brand-500 hover:text-brand-600 transition group"
                        >
                            <Terminal size={24} className="mb-2 text-slate-400 dark:text-slate-500 group-hover:text-brand-500" />
                            <span className="text-xs font-semibold">Terminal</span>
                        </button>
                         <button
                            onClick={() => handleManageAction('Torch Traffic')}
                            className="flex flex-col items-center justify-center p-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl hover:border-brand-500 hover:text-brand-600 transition group"
                         >
                            <Play size={24} className="mb-2 text-slate-400 dark:text-slate-500 group-hover:text-brand-500" />
                            <span className="text-xs font-semibold">Torch Traffic</span>
                        </button>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-t border-gray-100 dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Live Connection established via API Port 8728
                    </p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};