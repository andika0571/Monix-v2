import React, { useState } from 'react';
import { Users, Search, Plus, Filter, MoreVertical, Wifi, ArrowDown, ArrowUp, X, Lock, Crown, History, Ban, CheckCircle2, XCircle, Settings, Layers, Database } from 'lucide-react';
import { ActionFloatingBar } from '../components/ActionFloatingBar';
import { useFeedback } from '../components/FeedbackProvider';

interface PPPoEManagerProps {
    planType?: 'free' | 'premium' | 'enterprise';
    onUpgrade?: () => void;
}

const INITIAL_PPPOE_USERS = [
  { id: 1, name: 'Rumah Pak RT', username: 'rt_001', profile: 'Home 10Mbps', ip: '10.10.10.2', expiry: '2023-11-20', status: 'Connected' },
  { id: 2, name: 'Warnet Asep', username: 'asep_net', profile: 'Biz 50Mbps', ip: '10.10.10.5', expiry: '2023-11-01', status: 'Connected' },
  { id: 3, name: 'Pos Kamling', username: 'pos_jaga', profile: 'Lite 5Mbps', ip: '-', expiry: '2023-10-25', status: 'Disconnected' },
  { id: 4, name: 'Bu Siti Warung', username: 'siti_warung', profile: 'Home 10Mbps', ip: '-', expiry: '2023-10-15', status: 'Isolated' },
];

const INITIAL_PROFILES = [
  { id: 'p1', name: 'Home 10Mbps', rate: '10M/10M', price: 'Rp 150.000', pool: 'pool_dhcp', users: 12, type: 'Up To' },
  { id: 'p2', name: 'Biz 50Mbps', rate: '50M/50M', price: 'Rp 500.000', pool: 'pool_static', users: 5, type: 'Dedicated' },
  { id: 'p3', name: 'Gamer 20Mbps', rate: '20M/20M', price: 'Rp 250.000', pool: 'pool_dhcp', users: 8, type: 'Up To' },
];

export const PPPoEManager: React.FC<PPPoEManagerProps> = ({ planType = 'free', onUpgrade }) => {
  const { toast } = useFeedback();
  const [activeTab, setActiveTab] = useState<'users' | 'profiles'>('users');
  const [userStatusFilter, setUserStatusFilter] = useState<'connected' | 'offline' | 'isolated'>('connected');
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddProfileOpen, setIsAddProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [pppoeUsers, setPppoeUsers] = useState(INITIAL_PPPOE_USERS);
  const [profiles, setProfiles] = useState(INITIAL_PROFILES);

  // New User Form State
  const [newUser, setNewUser] = useState({
      name: '',
      username: '',
      password: '',
      profileId: INITIAL_PROFILES[0].id
  });

  // New Profile Form State
  const [newProfile, setNewProfile] = useState({
      name: '',
      price: '',
      speedType: 'dedicated',
      uploadRate: '',
      downloadRate: '',
      pool: ''
  });

  const handleInputChange = () => {
    if (!hasChanges) setHasChanges(true);
  };

  const handleProfileChange = (key: string, value: any) => {
      setNewProfile(prev => ({ ...prev, [key]: value }));
      handleInputChange();
  };

  const handleCreateUser = () => {
      if (!newUser.username.trim()) {
          toast('Please enter a PPPoE username.', 'warning');
          return;
      }
      const selectedProfile = profiles.find(p => p.id === newUser.profileId) || profiles[0];
      const nextOctet = 10 + pppoeUsers.length;
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 1);

      const createdUser = {
          id: Date.now(),
          name: newUser.name.trim() || newUser.username.trim(),
          username: newUser.username.trim(),
          profile: selectedProfile.name,
          ip: `10.10.10.${nextOctet}`,
          expiry: expiryDate.toISOString().slice(0, 10),
          status: 'Connected'
      };
      setPppoeUsers(prev => [createdUser, ...prev]);
      setProfiles(prev => prev.map(p => p.id === selectedProfile.id ? { ...p, users: p.users + 1 } : p));
      setNewUser({ name: '', username: '', password: '', profileId: profiles[0]?.id || 'p1' });
      setIsAddUserOpen(false);
      setHasChanges(false);
      setUserStatusFilter('connected');
      toast(`PPPoE user "${createdUser.username}" created.`, 'success');
  };

  const handleSaveProfile = () => {
      const priceNum = parseInt(newProfile.price, 10);
      if (!newProfile.name.trim() || isNaN(priceNum) || priceNum <= 0) {
          toast('Please enter a profile name and valid monthly price.', 'warning');
          return;
      }
      const up = newProfile.uploadRate.trim() || '10M';
      const down = newProfile.downloadRate.trim() || '10M';
      const createdProfile = {
          id: `p-${Date.now()}`,
          name: newProfile.name.trim(),
          rate: `${up}/${down}`,
          price: `Rp ${priceNum.toLocaleString('id-ID')}`,
          pool: newProfile.pool.trim() || 'pool_dhcp',
          users: 0,
          type: newProfile.speedType === 'dedicated' ? 'Dedicated' : 'Up To'
      };
      setProfiles(prev => [...prev, createdProfile]);
      setNewProfile({ name: '', price: '', speedType: 'dedicated', uploadRate: '', downloadRate: '', pool: '' });
      setIsAddProfileOpen(false);
      setHasChanges(false);
      toast(`Service profile "${createdProfile.name}" saved.`, 'success');
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
        setIsSaving(false);
        setHasChanges(false);
        setIsAddUserOpen(false);
        setIsAddProfileOpen(false);
        toast('PPPoE configuration synced (simulation).', 'success');
    }, 1000);
  };

  // Filtering Logic
  const normalizedQuery = searchTerm.trim().toLowerCase();
  const filteredUsers = pppoeUsers.filter(user => {
      const matchesStatus =
          userStatusFilter === 'connected'
              ? user.status === 'Connected'
              : userStatusFilter === 'offline'
                  ? user.status === 'Disconnected'
                  : user.status === 'Isolated';
      if (!matchesStatus) return false;
      if (!normalizedQuery) return true;
      return (
          user.name.toLowerCase().includes(normalizedQuery) ||
          user.username.toLowerCase().includes(normalizedQuery) ||
          user.profile.toLowerCase().includes(normalizedQuery) ||
          user.ip.toLowerCase().includes(normalizedQuery)
      );
  });

  if (planType === 'free') {
      return (
          <div className="h-[70vh] flex flex-col items-center justify-center text-center p-6">
              <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                  <Lock size={40} className="text-gray-400 dark:text-slate-500" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Premium Feature Locked</h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">
                  PPPoE Manager is available on the Premium Plan.
              </p>
              <button onClick={onUpgrade} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg">
                  <Crown size={18} /> Upgrade to Premium
              </button>
          </div>
      );
  }

  return (
    <div className="space-y-6 pb-20 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">PPPoE Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage broadband subscribers and service profiles.</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === 'users' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
            >
                Active Users
            </button>
            <button 
                onClick={() => setActiveTab('profiles')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === 'profiles' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
            >
                Service Profiles
            </button>
        </div>
      </div>

      {activeTab === 'users' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search user..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                
                {/* Status Tabs */}
                <div className="flex gap-1 bg-slate-100 dark:bg-slate-700 p-1 rounded-lg w-full md:w-auto">
                    <button 
                        onClick={() => setUserStatusFilter('connected')}
                        className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition ${userStatusFilter === 'connected' ? 'bg-white dark:bg-slate-600 text-green-600 dark:text-green-400 shadow-sm' : 'text-slate-500'}`}
                    >
                        Connected
                    </button>
                    <button 
                        onClick={() => setUserStatusFilter('offline')}
                        className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition ${userStatusFilter === 'offline' ? 'bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-300 shadow-sm' : 'text-slate-500'}`}
                    >
                        Offline
                    </button>
                    <button 
                        onClick={() => setUserStatusFilter('isolated')}
                        className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition ${userStatusFilter === 'isolated' ? 'bg-white dark:bg-slate-600 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500'}`}
                    >
                        Isolated
                    </button>
                </div>

                <button onClick={() => setIsAddUserOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm shrink-0">
                    <Plus size={18} /> ADD USER
                </button>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">User</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Profile</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">IP Address</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Expiry</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-4">
                            <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                            <p className="text-xs text-slate-500">@{user.username}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{user.profile}</td>
                        <td className="px-6 py-4 text-sm font-mono text-slate-500 dark:text-slate-400">{user.ip}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{user.expiry}</td>
                        <td className="px-6 py-4">
                            {user.status === 'Connected' && (
                                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center w-fit gap-1"><CheckCircle2 size={12}/> Online</span>
                            )}
                            {user.status === 'Disconnected' && (
                                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full flex items-center w-fit gap-1"><XCircle size={12}/> Offline</span>
                            )}
                            {user.status === 'Isolated' && (
                                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full flex items-center w-fit gap-1"><Ban size={12}/> Isolated</span>
                            )}
                        </td>
                        <td className="px-6 py-4">
                            <button className="text-slate-400 hover:text-blue-600"><MoreVertical size={18}/></button>
                        </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No {userStatusFilter} users found.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
          </>
      )}

      {activeTab === 'profiles' && (
          <>
            <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                <div>
                    <h3 className="font-bold text-slate-800 dark:text-white">Service Profiles (Packages)</h3>
                    <p className="text-xs text-slate-500">Define bandwidth limits and pricing for PPPoE.</p>
                </div>
                <button onClick={() => setIsAddProfileOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold text-sm">
                    <Plus size={18} /> CREATE PROFILE
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {profiles.map(profile => (
                    <div key={profile.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-indigo-500 transition shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
                                <Layers size={24} />
                            </div>
                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs px-2 py-1 rounded">{profile.users} Users</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{profile.name}</h3>
                        <div className="flex items-baseline gap-2 mb-4">
                            <p className="text-sm text-slate-500">{profile.price} / month</p>
                            <span className="text-xs px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded dark:bg-indigo-900/30 dark:text-indigo-400">{profile.type}</span>
                        </div>
                        
                        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 border-t border-gray-100 dark:border-slate-700 pt-3">
                            <div className="flex justify-between">
                                <span>Rate Limit</span>
                                <span className="font-mono text-slate-900 dark:text-white">{profile.rate}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>IP Pool</span>
                                <span className="font-mono text-slate-900 dark:text-white">{profile.pool}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
          </>
      )}

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsAddUserOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 dark:text-white">New PPPoE User</h3>
                    <button onClick={() => setIsAddUserOpen(false)} className="text-slate-400"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Full Name</label>
                        <input
                            placeholder="e.g. Rumah Pak Budi"
                            value={newUser.name}
                            onChange={(e) => { setNewUser({ ...newUser, name: e.target.value }); handleInputChange(); }}
                            className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Username</label>
                            <input
                                placeholder="e.g. budi_01"
                                value={newUser.username}
                                onChange={(e) => { setNewUser({ ...newUser, username: e.target.value }); handleInputChange(); }}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Password</label>
                            <input
                                type="password"
                                placeholder="••••••"
                                value={newUser.password}
                                onChange={(e) => { setNewUser({ ...newUser, password: e.target.value }); handleInputChange(); }}
                                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Assign Profile</label>
                        <select
                            value={newUser.profileId}
                            onChange={(e) => { setNewUser({ ...newUser, profileId: e.target.value }); handleInputChange(); }}
                            className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                        >
                            {profiles.map(p => <option key={p.id} value={p.id}>{p.name} - {p.price}</option>)}
                        </select>
                    </div>
                </div>
                <div className="px-6 py-4 border-t flex justify-end gap-3 dark:border-slate-700">
                    <button onClick={() => setIsAddUserOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">Cancel</button>
                    <button onClick={handleCreateUser} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Create User</button>
                </div>
            </div>
        </div>
      )}

      {/* Add Profile Modal */}
      {isAddProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsAddProfileOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 dark:text-white">Create Service Profile</h3>
                    <button onClick={() => setIsAddProfileOpen(false)} className="text-slate-400"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Profile Name</label>
                        <input 
                            placeholder="e.g. Office 50Mbps" 
                            className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600" 
                            value={newProfile.name}
                            onChange={(e) => handleProfileChange('name', e.target.value)} 
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Speed Type</label>
                            <select 
                                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600" 
                                value={newProfile.speedType}
                                onChange={(e) => handleProfileChange('speedType', e.target.value)}
                            >
                                <option value="dedicated">Dedicated (1:1)</option>
                                <option value="upto">Up To (Shared)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Price (Monthly)</label>
                            <input 
                                type="number" 
                                placeholder="150000" 
                                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600" 
                                value={newProfile.price}
                                onChange={(e) => handleProfileChange('price', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Upload Rate</label>
                            <input 
                                placeholder="e.g. 5M, 512k" 
                                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600" 
                                value={newProfile.uploadRate}
                                onChange={(e) => handleProfileChange('uploadRate', e.target.value)}
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Free input (e.g. 2M, 512k)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Download Rate</label>
                            <input 
                                placeholder="e.g. 10M, 1G" 
                                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600" 
                                value={newProfile.downloadRate}
                                onChange={(e) => handleProfileChange('downloadRate', e.target.value)}
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Free input (e.g. 10M)</p>
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">IP Pool</label>
                        <input 
                            placeholder="e.g. pool_dhcp" 
                            className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600" 
                            value={newProfile.pool}
                            onChange={(e) => handleProfileChange('pool', e.target.value)}
                        />
                    </div>
                </div>
                <div className="px-6 py-4 border-t flex justify-end gap-3 dark:border-slate-700">
                    <button onClick={() => setIsAddProfileOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">Cancel</button>
                    <button onClick={handleSaveProfile} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg">Save Profile</button>
                </div>
            </div>
        </div>
      )}

      <ActionFloatingBar 
        isVisible={hasChanges} 
        onSave={handleSave} 
        onCancel={() => setHasChanges(false)}
        isSaving={isSaving}
        theme="business"
      />
    </div>
  );
};