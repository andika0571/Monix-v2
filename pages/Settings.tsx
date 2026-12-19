import React, { useState, useEffect } from 'react';
import { User, Shield, Bell, Wifi, Users, CreditCard, FileText, Building2, Landmark, Plus, Trash2, Palette, Image as ImageIcon, Smartphone, Monitor, AlertOctagon, ShoppingBag, ChevronRight, MapPin, Zap, MessageCircle, Mail, CheckCircle, AlertTriangle, Download, Lock, Key, LogOut, LayoutTemplate, Type, MousePointerClick, QrCode, RefreshCw, UploadCloud, Code, Link, Tablet, Laptop, ShoppingCart, Network, ArrowRight, X, Edit3 } from 'lucide-react';
import { ActionFloatingBar } from '../components/ActionFloatingBar';
import { useFeedback } from '../components/FeedbackProvider';
import { useAppData } from '../context/AppDataContext';

interface SettingsProps {
    mode?: 'portal' | 'business';
    initialTab?: string;
}

// Mock IP Pool Templates (Moved from Master)
const IP_POOLS = [
    { id: 1, name: 'Standard Hotspot', cidr: '192.168.20.0/24', gateway: '192.168.20.1', dns: '8.8.8.8, 1.1.1.1', type: 'Local', hosts: 254, usage: 12 },
    { id: 2, name: 'Large Event / Venue', cidr: '10.5.0.0/22', gateway: '10.5.0.1', dns: '8.8.8.8', type: 'Private', hosts: 1022, usage: 3 },
    { id: 3, name: 'Metro Area Network', cidr: '172.16.0.0/20', gateway: '172.16.0.1', dns: '1.1.1.1', type: 'Private', hosts: 4094, usage: 1 },
    { id: 4, name: 'Small Cafe (Legacy)', cidr: '192.168.88.0/24', gateway: '192.168.88.1', dns: '8.8.8.8', type: 'Local', hosts: 254, usage: 45 },
];

export const Settings: React.FC<SettingsProps> = ({ mode = 'portal', initialTab }) => {
  const { toast, confirm } = useFeedback();
  const { activeTenant, updateActiveTenantProfile, bankAccounts, addBankAccount } = useAppData();
  const [activeSettingsTab, setActiveSettingsTab] = useState(
      initialTab || (mode === 'portal' ? 'profile' : 'branding')
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
      owner: activeTenant.owner,
      email: activeTenant.email,
      phone: activeTenant.phone,
      name: activeTenant.name,
  });

  useEffect(() => {
      setProfileForm({
          owner: activeTenant.owner,
          email: activeTenant.email,
          phone: activeTenant.phone,
          name: activeTenant.name,
      });
  }, [activeTenant.owner, activeTenant.email, activeTenant.phone, activeTenant.name]);

  useEffect(() => {
      if (initialTab) {
          setActiveSettingsTab(initialTab);
      } else {
          setActiveSettingsTab(mode === 'portal' ? 'profile' : 'branding');
      }
  }, [mode, initialTab]);

  // --- STATES FOR PAYOUTS ---
  const [isAddBankOpen, setIsAddBankOpen] = useState(false);
  const [newBank, setNewBank] = useState({ bank: 'BCA', number: '', holder: '' });

  // --- STATES FOR NETWORK (Operator) ---
  const [ipPools, setIpPools] = useState(IP_POOLS);
  const [isPoolModalOpen, setIsPoolModalOpen] = useState(false);
  const [newPool, setNewPool] = useState({ name: '', network: '10.0.0.0', cidr: '24', gateway: '10.0.0.1', dns: '8.8.8.8' });

  // --- STATES FOR BRANDING (LIVE EDITOR) ---
  // Preview Device State: Mobile, Tablet, Desktop
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [previewPage, setPreviewPage] = useState<'login' | 'isolir'>('login');
  
  const [brandingConfig, setBrandingConfig] = useState({
      appName: 'CyberNet Wifi',
      welcomeText: 'Unlimited High Speed Internet',
      isolirTitle: 'Service Suspended',
      isolirMessage: 'Your internet service session has expired. Please purchase a new voucher.',
      primaryColor: '#4f46e5', // Indigo 600
      accentColor: '#f59e0b', // Amber 500
      layout: 'center', // center, split
      bgImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop',
      showLogo: true,
      showPricing: true,
      showSelfServicePayment: true, // Toggle for Payment Gateway on Login Page
      redirectUrl: '',
      customCss: ''
  });

  // Mock Packages for Preview
  const PREVIEW_PACKAGES = [
      { name: '1 Hour', price: '2.000', desc: 'Game/Sosmed' },
      { name: '3 Hours', price: '5.000', desc: 'Full Speed' },
      { name: '1 Day', price: '10.000', desc: '24 Hours' },
      { name: '7 Days', price: '50.000', desc: 'Saver Pack' },
  ];

  // --- STATES FOR TEAM ---
  const [teamMembers, setTeamMembers] = useState([
      { id: 1, name: 'Asep Cashier', role: 'Cashier', email: 'asep@store.com', status: 'Active' },
      { id: 2, name: 'Technician 01', role: 'Technician', email: 'tech01@cybernet.com', status: 'Active' }
  ]);

  const handleChange = () => {
    if (!hasChanges) setHasChanges(true);
  };

  const handleBrandingChange = (key: string, value: any) => {
      setBrandingConfig({ ...brandingConfig, [key]: value });
      handleChange();
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
        updateActiveTenantProfile({
            owner: profileForm.owner.trim() || activeTenant.owner,
            email: profileForm.email.trim() || activeTenant.email,
            phone: profileForm.phone.trim() || activeTenant.phone,
            name: profileForm.name.trim() || activeTenant.name,
        });
        setIsSaving(false);
        setHasChanges(false);
        setIsAddBankOpen(false);
        setIsPoolModalOpen(false);
        toast('Settings saved successfully.', 'success');
    }, 600);
  };

  const handleCancel = async () => {
    const confirmed = await confirm({
        title: 'Discard Changes',
        message: 'Are you sure you want to undo all unsaved changes?',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep Editing',
        destructive: true,
    });
    if (confirmed) {
        setProfileForm({
            owner: activeTenant.owner,
            email: activeTenant.email,
            phone: activeTenant.phone,
            name: activeTenant.name,
        });
        setHasChanges(false);
        setIsAddBankOpen(false);
    }
  };

  const handleAddBank = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!newBank.number.trim() || !newBank.holder.trim()) {
          toast('Please fill in account number and account holder name.', 'warning');
          return;
      }
      addBankAccount({ bank: newBank.bank, number: newBank.number.trim(), holder: newBank.holder.trim() });
      setNewBank({ bank: 'BCA', number: '', holder: '' });
      setIsAddBankOpen(false);
      toast('Payout bank account added.', 'success');
  };

  // Logic to calculate estimated hosts
  const calculateHosts = (cidr: string) => {
      const bits = 32 - parseInt(cidr);
      const hosts = Math.pow(2, bits) - 2;
      return hosts > 0 ? hosts : 0;
  };

  const handleSavePool = () => {
      if (!newPool.name.trim() || !newPool.network.trim() || !newPool.gateway.trim()) {
          toast('Please fill in template name, network address, and gateway IP.', 'warning');
          return;
      }
      const created = {
          id: Date.now(),
          name: newPool.name.trim(),
          cidr: `${newPool.network.trim()}/${newPool.cidr}`,
          gateway: newPool.gateway.trim(),
          dns: newPool.dns.trim() || '8.8.8.8',
          type: 'Custom',
          hosts: calculateHosts(newPool.cidr),
          usage: 0,
      };
      setIpPools((prev) => [...prev, created]);
      setNewPool({ name: '', network: '10.0.0.0', cidr: '24', gateway: '10.0.0.1', dns: '8.8.8.8' });
      setIsPoolModalOpen(false);
      toast(`IP pool template "${created.name}" added.`, 'success');
  };

  const handleDeletePool = async (poolId: number, poolName: string) => {
      const confirmed = await confirm({
          title: 'Delete IP Template',
          message: `Remove "${poolName}" from your reusable IP pool templates?`,
          confirmLabel: 'Delete',
          cancelLabel: 'Cancel',
          destructive: true,
      });
      if (confirmed) {
          setIpPools((prev) => prev.filter((p) => p.id !== poolId));
          toast(`Deleted IP template "${poolName}".`, 'info');
      }
  };

  // Define Menus based on Mode
  const portalMenuItems = [
      { id: 'profile', label: 'Owner Profile', icon: User, desc: 'Name, Email, Personal Info' },
      { id: 'payouts', label: 'Payout Accounts', icon: Landmark, desc: 'Bank accounts for withdrawal' },
      { id: 'security', label: 'Account Security', icon: Shield, desc: 'Password, 2FA' },
  ];

  const businessMenuItems = [
      { id: 'branding', label: 'Branding & Experience', icon: Palette, desc: 'Hotspot & Isolir Editor' },
      { id: 'network', label: 'Network & IP Pools', icon: Network, desc: 'DHCP & Subnet Templates' },
      { id: 'integrations', label: 'Integrations (WA/Email)', icon: Zap, desc: 'Gateway Configuration' },
      { id: 'site', label: 'Business Profile', icon: Building2, desc: 'Public Business Info' },
      { id: 'team', label: 'Team Members', icon: Users, desc: 'Manage staff access' },
      { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Alert preferences' },
  ];

  const menuItems = mode === 'portal' ? portalMenuItems : businessMenuItems;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {mode === 'portal' ? 'Account & Payouts' : 'Site Settings'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {mode === 'portal' 
                ? 'Manage your relationship with Monix, billing, and withdrawal accounts.' 
                : 'Configure how your business looks to your customers.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Sidebar */}
        <div className="lg:col-span-1 space-y-1">
            {menuItems.map((item) => (
                <button 
                    key={item.id}
                    onClick={() => setActiveSettingsTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                        activeSettingsTab === item.id 
                        ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-900/30 shadow-sm' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm'
                    }`}
                >
                    <item.icon size={18} className="shrink-0" /> 
                    <div>
                        <div className="font-medium text-sm">{item.label}</div>
                        {activeSettingsTab !== item.id && <div className="text-[10px] text-slate-400">{item.desc}</div>}
                    </div>
                </button>
            ))}
        </div>

        {/* Form Content */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 transition-colors min-h-[600px]">
            
            {/* PORTAL: PROFILE (OWNER) */}
            {activeSettingsTab === 'profile' && (
                <div className="space-y-6 animate-in fade-in">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 border-b border-gray-100 dark:border-slate-700 pb-4">Owner Profile</h3>
                    <form className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={profileForm.owner}
                                    onChange={(e) => { setProfileForm({ ...profileForm, owner: e.target.value }); handleChange(); }}
                                    className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    value={profileForm.email}
                                    onChange={(e) => { setProfileForm({ ...profileForm, email: e.target.value }); handleChange(); }}
                                    className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                                />
                            </div>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Personal Phone / WhatsApp</label>
                             <input
                                 type="text"
                                 value={profileForm.phone}
                                 onChange={(e) => { setProfileForm({ ...profileForm, phone: e.target.value }); handleChange(); }}
                                 className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                             />
                        </div>
                    </form>
                </div>
            )}

            {/* PORTAL: ACCOUNT SECURITY */}
            {activeSettingsTab === 'security' && (
                <div className="space-y-8 animate-in fade-in">
                    {/* Change Password Section */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <Lock size={18} className="text-brand-600" /> Login Password
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
                                <input onChange={handleChange} type="password" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                                <input onChange={handleChange} type="password" placeholder="Min 8 characters" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                                <input onChange={handleChange} type="password" placeholder="Repeat new password" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" />
                            </div>
                        </div>
                    </div>
                    {/* Active Sessions */}
                    <hr className="border-gray-100 dark:border-slate-700" />
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Active Sessions</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white dark:bg-slate-800 rounded-lg text-slate-500"><Monitor size={20} /></div>
                                    <div><p className="text-sm font-bold text-slate-900 dark:text-white">Windows PC (Chrome)</p><p className="text-xs text-green-600">Active Now • Jakarta, ID</p></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* BUSINESS: NETWORK & IP POOLS (NEW) */}
            {activeSettingsTab === 'network' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Network & IP Pools</h3>
                            <p className="text-sm text-slate-500">Define reusable DHCP templates for your routers.</p>
                        </div>
                        <button 
                            onClick={() => setIsPoolModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition text-sm font-medium"
                        >
                            <Plus size={16} /> New IP Template
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {ipPools.map(pool => (
                            <div key={pool.id} className="border border-gray-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800/50 hover:border-brand-300 transition">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-slate-900 dark:text-white">{pool.name}</h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded border ${pool.type === 'Local' ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20' : 'bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-900/20'}`}>
                                            {pool.type}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400 mt-2">
                                        <span className="flex items-center gap-1 font-mono bg-slate-100 dark:bg-slate-700 px-1.5 rounded"><Network size={12}/> {pool.cidr}</span>
                                        <span className="flex items-center gap-1"><ArrowRight size={12}/> Gateway: {pool.gateway}</span>
                                        <span className="flex items-center gap-1 text-slate-400"><Users size={12}/> Capacity: ~{pool.hosts} Hosts</span>
                                    </div>
                                </div>
                                <div className="text-right flex flex-col sm:items-end gap-2">
                                    <p className="text-xs text-slate-500">Used by <strong className="text-brand-600 dark:text-brand-400">{pool.usage} Routers</strong></p>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => toast(`Edit template "${pool.name}" is coming soon.`, 'info')}
                                            className="p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg transition"
                                            title="Edit Template"
                                        >
                                            <Edit3 size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeletePool(pool.id, pool.name)}
                                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg transition"
                                            title="Delete Template"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* BUSINESS: BRANDING */}
            {activeSettingsTab === 'branding' && (
                <div className="h-full flex flex-col animate-in fade-in">
                     <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 dark:border-slate-700 pb-4 mb-4 gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Branding & Experience</h3>
                            <p className="text-sm text-slate-500">Customize the look of your WiFi login and Isolation pages.</p>
                        </div>
                        <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1 rounded-lg">
                            <button onClick={() => setPreviewPage('login')} className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-2 ${previewPage === 'login' ? 'bg-white dark:bg-slate-800 shadow text-brand-600 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}><Wifi size={14} /> Login Page</button>
                            <button onClick={() => setPreviewPage('isolir')} className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-2 ${previewPage === 'isolir' ? 'bg-white dark:bg-slate-800 shadow text-red-600 dark:text-red-400' : 'text-slate-500 hover:text-slate-700'}`}><AlertOctagon size={14} /> Isolation Page</button>
                        </div>
                    </div>
                    {/* ... Existing Editor & Preview Grid ... */}
                    <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8">
                        {/* Editor Controls */}
                        <div className="space-y-6 overflow-y-auto pr-2 max-h-[700px] content-start">
                            {/* IMAGES UPLOAD SECTION */}
                            <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <ImageIcon size={16} className="text-purple-600" /> Visual Assets
                                </h4>
                                
                                {/* Background Upload */}
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-2">Background Wallpaper</label>
                                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer relative group">
                                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleChange} />
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-full text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition">
                                                <UploadCloud size={20} />
                                            </div>
                                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Click or drag to upload</p>
                                            <p className="text-[10px] text-slate-400">JPG, PNG (Max 2MB). Recommended vertical.</p>
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-2">Current: Default Theme</p>
                                </div>

                                {/* Logo Upload */}
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-2">Logo Brand</label>
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-600 flex items-center justify-center">
                                            <Wifi size={24} className="text-slate-400" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer relative">
                                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleChange} />
                                                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Upload New Logo</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Palette size={16}/> Color Identity</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Primary Color</label>
                                        <div className="flex items-center gap-2"><input type="color" value={brandingConfig.primaryColor} onChange={(e) => handleBrandingChange('primaryColor', e.target.value)} className="h-9 w-9 rounded cursor-pointer border-0" /><input type="text" value={brandingConfig.primaryColor} onChange={(e) => handleBrandingChange('primaryColor', e.target.value)} className="flex-1 px-3 py-2 text-xs border border-gray-200 dark:border-slate-600 rounded-lg dark:bg-slate-900 uppercase font-mono" /></div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Accent Color</label>
                                        <div className="flex items-center gap-2"><input type="color" value={brandingConfig.accentColor} onChange={(e) => handleBrandingChange('accentColor', e.target.value)} className="h-9 w-9 rounded cursor-pointer border-0" /><input type="text" value={brandingConfig.accentColor} onChange={(e) => handleBrandingChange('accentColor', e.target.value)} className="flex-1 px-3 py-2 text-xs border border-gray-200 dark:border-slate-600 rounded-lg dark:bg-slate-900 uppercase font-mono" /></div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><LayoutTemplate size={16}/> Components & Features</h4>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Show Brand Logo</span>
                                        </div>
                                        <input type="checkbox" checked={brandingConfig.showLogo} onChange={(e) => handleBrandingChange('showLogo', e.target.checked)} className="rounded text-indigo-600" />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Show Pricing Grid</span>
                                        </div>
                                        <input type="checkbox" checked={brandingConfig.showPricing} onChange={(e) => handleBrandingChange('showPricing', e.target.checked)} className="rounded text-indigo-600" />
                                    </div>

                                    {/* SELF SERVICE PAYMENT TOGGLE */}
                                    <div className="flex items-start justify-between bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                                        <div>
                                            <span className="text-sm font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-2">
                                                <ShoppingCart size={14} /> Enable Self-Service Purchase
                                            </span>
                                            <p className="text-xs text-indigo-700 dark:text-indigo-400 mt-1 max-w-[200px]">
                                                Allow users to buy packages directly on the login page via payment gateway.
                                            </p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer mt-1">
                                            <input 
                                                type="checkbox" 
                                                className="sr-only peer" 
                                                checked={brandingConfig.showSelfServicePayment}
                                                onChange={(e) => handleBrandingChange('showSelfServicePayment', e.target.checked)} 
                                            />
                                            <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* ADVANCED CUSTOMIZATION */}
                            <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Code size={16} className="text-slate-500"/> Advanced Settings</h4>
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1 flex items-center gap-1"><Link size={10}/> Custom Redirect URL</label>
                                        <input type="text" placeholder="https://example.com/promo" className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-sm" onChange={handleChange} />
                                        <p className="text-[10px] text-slate-400 mt-1">Redirect users here after successful login.</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Custom CSS</label>
                                        <textarea className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-xs font-mono h-20" placeholder=".login-box { border-radius: 20px; }" onChange={handleChange}></textarea>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <input type="checkbox" id="remove-branding" className="rounded text-indigo-600" onChange={handleChange} />
                                        <label htmlFor="remove-branding" className="text-xs text-slate-700 dark:text-slate-300">Remove "Powered by Monix" footer</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Device Simulator */}
                        <div className="flex flex-col items-center bg-gray-100 dark:bg-slate-900/30 rounded-2xl p-4 border border-gray-200 dark:border-slate-700 h-full">
                            {/* Device Toggle Toolbar */}
                            <div className="flex bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 mb-6 shrink-0">
                                <button 
                                    onClick={() => setPreviewDevice('mobile')}
                                    className={`p-2 rounded transition ${previewDevice === 'mobile' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600'}`}
                                    title="Mobile View"
                                >
                                    <Smartphone size={20} />
                                </button>
                                <button 
                                    onClick={() => setPreviewDevice('tablet')}
                                    className={`p-2 rounded transition ${previewDevice === 'tablet' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600'}`}
                                    title="Tablet View"
                                >
                                    <Tablet size={20} />
                                </button>
                                <button 
                                    onClick={() => setPreviewDevice('desktop')}
                                    className={`p-2 rounded transition ${previewDevice === 'desktop' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600'}`}
                                    title="Desktop View"
                                >
                                    <Laptop size={20} />
                                </button>
                            </div>

                            {/* Responsive Container */}
                            <div className={`relative transition-all duration-500 ease-in-out bg-slate-900 shadow-2xl border-[8px] border-slate-900 overflow-hidden ring-4 ring-slate-200 dark:ring-slate-800 ${
                                previewDevice === 'mobile' ? 'w-[320px] h-[600px] rounded-[2.5rem]' : 
                                previewDevice === 'tablet' ? 'w-[640px] h-[480px] rounded-[1.5rem]' : 
                                'w-full h-full max-h-[600px] rounded-xl'
                            }`}>
                                {/* Notch (Only for Mobile) */}
                                {previewDevice === 'mobile' && (
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-xl z-30 pointer-events-none"></div>
                                )}

                                <div className="w-full h-full bg-white relative overflow-y-auto scrollbar-hide">
                                    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${brandingConfig.bgImage})` }}></div>
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
                                    <div className="relative z-10 p-6 flex flex-col h-full text-white pt-16">
                                        
                                        {/* Logo Area */}
                                        <div className="mb-8 text-center">
                                            {brandingConfig.showLogo && (
                                                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md mx-auto mb-3 flex items-center justify-center shadow-lg">
                                                    <Wifi size={32} className="text-white" />
                                                </div>
                                            )}
                                            <h2 className="font-bold text-xl tracking-tight">{brandingConfig.appName}</h2>
                                            <p className="text-xs text-white/80 mt-1">
                                                {previewPage === 'login' ? brandingConfig.welcomeText : brandingConfig.isolirTitle}
                                            </p>
                                        </div>

                                        {/* Dynamic Content based on Page Type */}
                                        {previewPage === 'login' ? (
                                            <div className="space-y-4 animate-in slide-in-from-bottom-10 fade-in duration-500 max-w-sm mx-auto w-full">
                                                <div className="space-y-3">
                                                    <input type="text" placeholder="Voucher Code" className="w-full py-3 px-4 rounded-xl bg-white/90 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none shadow-lg" />
                                                    <button 
                                                        className="w-full py-3 rounded-xl font-bold text-sm shadow-lg transition transform active:scale-95"
                                                        style={{ backgroundColor: brandingConfig.primaryColor }}
                                                    >
                                                        Login Now
                                                    </button>
                                                </div>
                                                
                                                <div className="flex items-center gap-3 my-4">
                                                    <div className="h-px bg-white/20 flex-1"></div>
                                                    <span className="text-[10px] text-white/60 uppercase tracking-widest">Or Member</span>
                                                    <div className="h-px bg-white/20 flex-1"></div>
                                                </div>

                                                <div className="space-y-3">
                                                    <input type="text" placeholder="Username" className="w-full py-2.5 px-4 rounded-lg bg-black/30 border border-white/10 text-white placeholder:text-white/50 text-sm focus:outline-none" />
                                                    <input type="password" placeholder="Password" className="w-full py-2.5 px-4 rounded-lg bg-black/30 border border-white/10 text-white placeholder:text-white/50 text-sm focus:outline-none" />
                                                    <button className="w-full py-2.5 rounded-lg font-medium text-xs bg-white/10 hover:bg-white/20 border border-white/10">Member Login</button>
                                                </div>

                                                {/* CONDITIONAL PRICING GRID */}
                                                {brandingConfig.showPricing && brandingConfig.showSelfServicePayment && (
                                                    <div className="mt-6">
                                                        <p className="text-xs font-bold mb-2 text-white/80">Popular Packages</p>
                                                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-2 px-2">
                                                            {PREVIEW_PACKAGES.map((pkg, idx) => (
                                                                <div key={idx} className="flex-shrink-0 w-24 p-2 rounded-lg bg-white/10 border border-white/10 backdrop-blur-md cursor-pointer hover:bg-white/20 transition">
                                                                    <p className="text-[10px] font-bold">{pkg.name}</p>
                                                                    <p className="text-xs font-bold my-1" style={{color: brandingConfig.accentColor}}>Rp{pkg.price}</p>
                                                                    <p className="text-[8px] text-white/60">{pkg.desc}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            /* ISOLATION PAGE PREVIEW */
                                            <div className="flex-1 flex flex-col items-center justify-center text-center animate-in zoom-in fade-in duration-300">
                                                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                                                    <AlertTriangle size={40} className="text-red-400" />
                                                </div>
                                                <h3 className="text-xl font-bold mb-2">{brandingConfig.isolirTitle}</h3>
                                                <p className="text-sm text-white/80 mb-8 leading-relaxed max-w-xs mx-auto">
                                                    {brandingConfig.isolirMessage}
                                                </p>
                                                <button 
                                                    className="w-full max-w-xs py-3 rounded-xl font-bold text-sm shadow-lg text-slate-900 bg-white hover:bg-gray-100"
                                                >
                                                    Contact Support
                                                </button>
                                            </div>
                                        )}

                                        {/* Footer */}
                                        <div className="mt-auto pt-6 text-center">
                                            <p className="text-[10px] text-white/40">Powered by Monix</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <p className="mt-4 text-xs text-slate-400 flex items-center gap-1">
                                <MousePointerClick size={12}/> Interactive {previewDevice} Preview
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ... Other Tabs (Integrations, etc.) ... */}
            {activeSettingsTab === 'integrations' && (
                <div className="space-y-8 animate-in fade-in">
                    {/* WhatsApp Configuration */}
                    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <MessageCircle className="text-green-600" size={20} /> WhatsApp Gateway
                            </h3>
                            <div className="flex gap-2">
                                <button className="text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center gap-2 hover:bg-slate-200">
                                    <Plus size={14} /> Add Account
                                </button>
                                <button className="text-sm bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-3 py-1.5 rounded-lg border border-green-200 dark:border-green-800 flex items-center gap-2">
                                    <RefreshCw size={14} /> Reconnect
                                </button>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Session Name</label>
                                    <input onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="CS-Main" />
                                </div>
                                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800 flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                    <div>
                                        <p className="text-sm font-bold text-green-800 dark:text-green-200">Connected</p>
                                        <p className="text-xs text-green-600 dark:text-green-400">0812-3456-7890 (Samsung Galaxy)</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-gray-300 dark:border-slate-600 relative">
                                <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-10 rounded-xl">
                                    <div className="text-center">
                                        <CheckCircle size={48} className="text-green-500 mx-auto mb-2" />
                                        <p className="font-bold text-slate-800 dark:text-white">Device Paired</p>
                                        <button className="mt-2 text-xs text-red-500 hover:underline">Disconnect</button>
                                    </div>
                                </div>
                                <QrCode size={120} className="text-slate-300 dark:text-slate-700 mb-2" />
                                <p className="text-xs text-slate-400 text-center">Scan QR to connect new session</p>
                            </div>
                        </div>
                    </div>

                    {/* Email Configuration */}
                    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Mail className="text-indigo-600" size={20} /> Email Sender (SMTP)
                            </h3>
                            <button className="text-sm bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 flex items-center gap-2 hover:bg-indigo-100">
                                <Plus size={14} /> Configure Sender
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Host</label>
                                <input onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="smtp.gmail.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Port</label>
                                <input onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="587" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username / Email</label>
                                <input onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password / App Key</label>
                                <input onChange={handleChange} type="password" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button className="px-4 py-2 border border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-lg text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition">
                                Test Connection
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* BUSINESS: TEAM */}
            {activeSettingsTab === 'team' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Team Members</h3>
                            <p className="text-sm text-slate-500">Manage staff access to your business panel.</p>
                        </div>
                        <button className="flex items-center gap-2 px-3 py-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition text-sm font-medium">
                            <Plus size={16} /> Invite Member
                        </button>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Name</th>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Role</th>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {teamMembers.map(member => (
                                    <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-900 dark:text-white">{member.name}</p>
                                            <p className="text-xs text-slate-500">{member.email}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{member.role}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full">
                                                {member.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <button className="text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* BUSINESS: NOTIFICATIONS */}
            {activeSettingsTab === 'notifications' && (
                <div className="space-y-6 animate-in fade-in">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 border-b border-gray-100 dark:border-slate-700 pb-4">Notification Preferences</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-200 dark:border-slate-700">
                            <div>
                                <p className="font-bold text-slate-800 dark:text-white">Router Offline Alert</p>
                                <p className="text-xs text-slate-500">Get notified when a NAS device goes down.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked onChange={handleChange} />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                            </label>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-200 dark:border-slate-700">
                            <div>
                                <p className="font-bold text-slate-800 dark:text-white">Low Balance Alert</p>
                                <p className="text-xs text-slate-500">Notify when wallet balance is under Rp 50.000.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked onChange={handleChange} />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                            </label>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-200 dark:border-slate-700">
                            <div>
                                <p className="font-bold text-slate-800 dark:text-white">Payment Received</p>
                                <p className="text-xs text-slate-500">Email when a customer pays an invoice.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" onChange={handleChange} />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                            </label>
                        </div>
                    </div>
                </div>
            )}
            
            {activeSettingsTab === 'site' && (
                <div className="space-y-6 animate-in fade-in">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 border-b border-gray-100 dark:border-slate-700 pb-4">Business Information</h3>
                    <form className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Business Name (Brand)</label>
                                <input
                                    type="text"
                                    value={profileForm.name}
                                    onChange={(e) => { setProfileForm({ ...profileForm, name: e.target.value }); handleChange(); }}
                                    className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Support Contact (Public)</label>
                                <input onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" defaultValue="+62 899-1111-2222" />
                            </div>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Business Address</label>
                             <div className="flex gap-2">
                                <MapPin size={20} className="text-slate-400 mt-2 shrink-0"/>
                                <textarea onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" rows={3} defaultValue="Jl. Slamet Riyadi No. 123, Solo, Jawa Tengah"></textarea>
                             </div>
                        </div>
                    </form>
                </div>
            )}

            {activeSettingsTab === 'payouts' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Payout Accounts</h3>
                            <p className="text-sm text-slate-500">Bank accounts for receiving withdrawals from your wallet.</p>
                        </div>
                        <button 
                            onClick={() => setIsAddBankOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition text-sm font-medium"
                        >
                            <Plus size={16} /> Add Account
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bankAccounts.map((acc) => (
                            <div key={acc.id} className="p-4 border border-gray-200 dark:border-slate-700 rounded-xl relative group hover:border-brand-300 dark:hover:border-brand-700 transition">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center font-bold text-slate-700 dark:text-slate-200">
                                            {acc.bank}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-white">{acc.holder}</p>
                                            <p className="text-xs text-slate-500">{acc.bank} • {acc.number}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>

      <ActionFloatingBar 
        isVisible={hasChanges} 
        onSave={handleSave} 
        onCancel={handleCancel}
        isSaving={isSaving}
        theme={mode}
      />

      {/* Add Bank Account Modal */}
      {isAddBankOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsAddBankOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Landmark size={18} className="text-brand-600 dark:text-brand-400" /> Add Payout Account
                    </h3>
                    <button type="button" onClick={() => setIsAddBankOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleAddBank}>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bank Name</label>
                            <select
                                value={newBank.bank}
                                onChange={(e) => setNewBank({ ...newBank, bank: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            >
                                <option value="BCA">BCA</option>
                                <option value="BRI">BRI</option>
                                <option value="BNI">BNI</option>
                                <option value="Mandiri">Mandiri</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Account Number</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="e.g. 1234567890"
                                value={newBank.number}
                                onChange={(e) => setNewBank({ ...newBank, number: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Account Holder Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Budi Santoso"
                                value={newBank.holder}
                                onChange={(e) => setNewBank({ ...newBank, holder: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                        <button
                            type="button"
                            onClick={() => setIsAddBankOpen(false)}
                            className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition"
                        >
                            Add Account
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* IP Pool Modal (Moved from Master) */}
      {isPoolModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsPoolModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white">New IP Pool Template</h3>
                    <button onClick={() => setIsPoolModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Template Name</label>
                        <input 
                            type="text" 
                            placeholder="e.g. Standard Hotspot" 
                            className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            value={newPool.name}
                            onChange={(e) => setNewPool({...newPool, name: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Network Address</label>
                            <input 
                                type="text" 
                                placeholder="192.168.20.0" 
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                                value={newPool.network}
                                onChange={(e) => setNewPool({...newPool, network: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">CIDR / Prefix</label>
                            <select 
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={newPool.cidr}
                                onChange={(e) => setNewPool({...newPool, cidr: e.target.value})}
                            >
                                <option value="24">/24 (254 Hosts)</option>
                                <option value="23">/23 (510 Hosts)</option>
                                <option value="22">/22 (1022 Hosts)</option>
                                <option value="21">/21 (2046 Hosts)</option>
                                <option value="20">/20 (4094 Hosts)</option>
                            </select>
                        </div>
                    </div>
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg text-sm text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50 flex justify-between">
                        <span>Total Usable IPs:</span>
                        <span className="font-bold">{calculateHosts(newPool.cidr)} Addresses</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Gateway IP</label>
                            <input 
                                type="text" 
                                placeholder="192.168.20.1" 
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                                value={newPool.gateway}
                                onChange={(e) => setNewPool({...newPool, gateway: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">DNS Server</label>
                            <input 
                                type="text" 
                                placeholder="8.8.8.8" 
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                                value={newPool.dns}
                                onChange={(e) => setNewPool({...newPool, dns: e.target.value})}
                            />
                        </div>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsPoolModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button 
                        onClick={handleSavePool} 
                        className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition"
                    >
                        Save Template
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};