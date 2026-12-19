import React, { useState } from 'react';
import { Server, CreditCard, Shield, Mail, MessageCircle, Link, Zap, Lock, Users, Plus, Trash2, X, CheckSquare, Square, Edit3, Globe, Clock, Database, RefreshCw, AlertTriangle, Save, Briefcase, UserCog, LayoutGrid, Smartphone, LogOut, CheckCircle, XCircle, FileText, QrCode, Eye, EyeOff } from 'lucide-react';
import { ActionFloatingBar } from '../components/ActionFloatingBar';
import { useFeedback } from '../components/FeedbackProvider';
import { useAppData } from '../context/AppDataContext';

// Internal Admin Permissions
const ADMIN_PERMISSION_SCHEMA = {
    dashboard: {
        label: "Dashboard Overview",
        actions: [
            { id: 'dash_view', label: 'View Analytics' },
            { id: 'dash_export', label: 'Export Reports' }
        ]
    },
    tenants: {
        label: "Tenant Management",
        actions: [
            { id: 'tenant_view', label: 'View List & Details' },
            { id: 'tenant_create', label: 'Create/Onboard Tenant' },
            { id: 'tenant_edit', label: 'Edit Tenant Profile' },
            { id: 'tenant_suspend', label: 'Suspend/Ban Tenant' },
            { id: 'tenant_delete', label: 'Delete Tenant Data' }
        ]
    },
    finance: {
        label: "Finance & Ledger",
        actions: [
            { id: 'fin_view', label: 'View Transactions' },
            { id: 'fin_withdraw', label: 'Process Withdrawals' },
            { id: 'fin_refund', label: 'Process Refunds' },
            { id: 'fin_topup', label: 'Manual Topup' }
        ]
    },
    plans: {
        label: "Subscription Plans",
        actions: [
            { id: 'plan_view', label: 'View Plans' },
            { id: 'plan_manage', label: 'Create/Edit Plans' }
        ]
    },
    settings: {
        label: "System Settings",
        actions: [
            { id: 'sys_config', label: 'General Config' },
            { id: 'sys_admins', label: 'Manage Admins' },
            { id: 'sys_roles', label: 'Manage Roles' }
        ]
    }
};

// Tenant Standard Role Permissions (Templates)
const TENANT_PERMISSION_SCHEMA = {
    pos: {
        label: "Point of Sales (Voucher)",
        actions: [
            { id: 'voucher_create', label: 'Generate Batch' },
            { id: 'voucher_print', label: 'Print Vouchers' },
            { id: 'voucher_delete', label: 'Delete Batch' }
        ]
    },
    network: {
        label: "Network & Router",
        actions: [
            { id: 'router_view', label: 'View Status' },
            { id: 'router_reboot', label: 'Reboot Device' },
            { id: 'router_config', label: 'Edit Configuration' },
            { id: 'pppoe_manage', label: 'Manage PPPoE Secrets' }
        ]
    },
    finance: {
        label: "Wallet & Billing",
        actions: [
            { id: 'wallet_view', label: 'View Balance' },
            { id: 'wallet_withdraw', label: 'Request Withdrawal' }
        ]
    },
    support: {
        label: "Support",
        actions: [
            { id: 'ticket_create', label: 'Create Ticket' },
            { id: 'ticket_reply', label: 'Reply Ticket' }
        ]
    }
};

// Mock Data for Security Logs
const SECURITY_LOGS = [
    { id: 1, event: 'Login Success', ip: '192.168.1.10', user: 'Super Admin', time: 'Just now', status: 'success' },
    { id: 2, event: 'Failed Attempt', ip: '103.20.10.55', user: 'Unknown', time: '10 mins ago', status: 'failed' },
    { id: 3, event: 'API Key Generated', ip: '192.168.1.12', user: 'Dev Team', time: '1 hour ago', status: 'info' },
    { id: 4, event: 'Login Success', ip: '192.168.1.10', user: 'Super Admin', time: 'Yesterday', status: 'success' },
];

const ACTIVE_SESSIONS = [
    { id: 1, device: 'MacBook Pro 14"', browser: 'Chrome 118', ip: '192.168.1.10', location: 'Jakarta, ID', current: true },
    { id: 2, device: 'iPhone 13', browser: 'Safari Mobile', ip: '182.10.50.22', location: 'Surabaya, ID', current: false },
];

export const MasterSettings: React.FC = () => {
  const { toast, confirm } = useFeedback();
  const { tenantRoles, addTenantRole, updateTenantRole } = useAppData();
  const [activeTab, setActiveTab] = useState('general');
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'Support Agent' });
  
  // Payment Gateway State
  const [selectedGateway, setSelectedGateway] = useState<'midtrans' | 'xendit'>('midtrans');
  const [showSecret, setShowSecret] = useState(false);

  // Role Editor State
  const [roleContext, setRoleContext] = useState<'admin' | 'tenant'>('admin'); // Context switcher
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);

  // Mock Admin List
  const [admins, setAdmins] = useState([
      { id: 1, name: 'Super Admin', email: 'admin@monix.com', role: 'Superadmin', status: 'Active' },
      { id: 2, name: 'Finance Team', email: 'finance@monix.com', role: 'Finance Staff', status: 'Active' },
      { id: 3, name: 'Support Lead', email: 'support@monix.com', role: 'Support Agent', status: 'Active' },
  ]);

  // Mock Internal Roles
  const [adminRoles, setAdminRoles] = useState([
      { 
          id: 'superadmin', 
          name: 'Superadmin', 
          type: 'System', 
          description: 'Full access to all system resources.', 
          usersCount: 1,
          permissions: ['*'] 
      },
      { 
          id: 'finance', 
          name: 'Finance Staff', 
          type: 'Custom', 
          description: 'Can manage ledger and process payouts.', 
          usersCount: 2,
          permissions: ['dash_view', 'fin_view', 'fin_withdraw', 'fin_refund', 'tenant_view']
      },
      { 
          id: 'support', 
          name: 'Support Agent', 
          type: 'Custom', 
          description: 'Handle tickets and view tenant details.', 
          usersCount: 5,
          permissions: ['dash_view', 'tenant_view', 'ticket_view', 'ticket_reply']
      }
  ]);

  // Helper to mark state as dirty
  const handleChange = () => {
    if (!hasChanges) setHasChanges(true);
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API Call
    setTimeout(() => {
        setIsSaving(false);
        setHasChanges(false);
        toast('System settings saved.', 'success');
    }, 1500);
  };

  const handleCancel = async () => {
    const confirmed = await confirm({
        title: 'Discard Changes',
        message: 'Are you sure you want to discard all unsaved system configuration changes?',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep Editing',
        destructive: true,
    });
    if (confirmed) {
        setHasChanges(false);
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!inviteForm.name.trim() || !inviteForm.email.trim()) {
          toast('Please provide both admin name and email address.', 'warning');
          return;
      }
      setAdmins((prev) => [
          ...prev,
          {
              id: Date.now(),
              name: inviteForm.name.trim(),
              email: inviteForm.email.trim(),
              role: inviteForm.role,
              status: 'Invited',
          },
      ]);
      setInviteForm({ name: '', email: '', role: adminRoles[0]?.name || 'Support Agent' });
      setIsInviteModalOpen(false);
      toast('Invitation sent successfully!', 'success');
  };

  // Role Logic
  const openRoleEditor = (role?: any) => {
      if (role) {
          setEditingRole({ ...role }); // Copy to avoid direct mutation
      } else {
          setEditingRole({ 
              id: '', 
              name: '', 
              description: '', 
              type: roleContext === 'admin' ? 'Custom' : 'Standard', 
              permissions: [] 
          });
      }
      setIsRoleModalOpen(true);
  };

  const togglePermission = (permId: string) => {
      if (!editingRole) return;
      
      const currentPerms = editingRole.permissions;
      if (currentPerms.includes(permId)) {
          setEditingRole({ ...editingRole, permissions: currentPerms.filter((p: string) => p !== permId) });
      } else {
          setEditingRole({ ...editingRole, permissions: [...currentPerms, permId] });
      }
  };

  const saveRole = () => {
      if (!editingRole || !editingRole.name.trim()) {
          toast('Please enter a role name.', 'warning');
          return;
      }

      if (roleContext === 'admin') {
          if (editingRole.id) {
              setAdminRoles((prev) =>
                  prev.map((r) => (r.id === editingRole.id ? { ...r, ...editingRole, name: editingRole.name.trim() } : r))
              );
              toast('Admin role updated.', 'success');
          } else {
              const newId = editingRole.name.trim().toLowerCase().replace(/\s+/g, '-') + '-' + Date.now().toString(36);
              setAdminRoles((prev) => [
                  ...prev,
                  { ...editingRole, id: newId, name: editingRole.name.trim(), type: 'Custom', usersCount: 0 },
              ]);
              toast('New admin role created.', 'success');
          }
      } else {
          if (editingRole.id) {
              updateTenantRole({
                  id: editingRole.id,
                  name: editingRole.name.trim(),
                  type: editingRole.type || 'Standard',
                  description: editingRole.description || '',
                  permissions: editingRole.permissions || [],
              });
              toast('Tenant role template updated (synced with Plans).', 'success');
          } else {
              const newId = editingRole.name.trim().toLowerCase().replace(/\s+/g, '-') + '-' + Date.now().toString(36);
              addTenantRole({
                  id: newId,
                  name: editingRole.name.trim(),
                  type: 'Standard',
                  description: editingRole.description || '',
                  permissions: editingRole.permissions || [],
              });
              toast('New tenant role template created (synced with Plans).', 'success');
          }
      }
      
      setIsRoleModalOpen(false);
  };

  const displayedRoles = roleContext === 'admin' ? adminRoles : tenantRoles;
  const currentSchema = roleContext === 'admin' ? ADMIN_PERMISSION_SCHEMA : TENANT_PERMISSION_SCHEMA;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">System Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Configure global platform parameters and access controls.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Sidebar */}
        <div className="lg:col-span-1 space-y-1">
            <button onClick={() => setActiveTab('general')} className={`w-full flex items-center gap-3 px-4 py-3 font-medium rounded-lg transition-colors ${activeTab === 'general' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}>
                <Server size={18} /> General & Maintenance
            </button>
            <button onClick={() => setActiveTab('admins')} className={`w-full flex items-center gap-3 px-4 py-3 font-medium rounded-lg transition-colors ${activeTab === 'admins' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}>
                <Users size={18} /> Admin Users
            </button>
            <button onClick={() => setActiveTab('roles')} className={`w-full flex items-center gap-3 px-4 py-3 font-medium rounded-lg transition-colors ${activeTab === 'roles' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}>
                <Lock size={18} /> Roles & Permissions
            </button>
            <button onClick={() => setActiveTab('payment')} className={`w-full flex items-center gap-3 px-4 py-3 font-medium rounded-lg transition-colors ${activeTab === 'payment' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}>
                <CreditCard size={18} /> Payment Gateways
            </button>
            <button onClick={() => setActiveTab('security')} className={`w-full flex items-center gap-3 px-4 py-3 font-medium rounded-lg transition-colors ${activeTab === 'security' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}>
                <Shield size={18} /> Security & Firewall
            </button>
            <button onClick={() => setActiveTab('integrations')} className={`w-full flex items-center gap-3 px-4 py-3 font-medium rounded-lg transition-colors ${activeTab === 'integrations' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}>
                <Zap size={18} /> Integrations (WA/Email)
            </button>
        </div>

        {/* Form Content */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 transition-colors min-h-[500px]">
            {activeTab === 'general' && (
                <div className="space-y-8 animate-in fade-in">
                    {/* ... (Existing General Tab Content) ... */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <Globe size={18} className="text-indigo-500" /> Platform Identity & Region
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Platform Name</label>
                                <input onChange={handleChange} type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" defaultValue="MONIX Platform" />
                            </div>
                            {/* ... Rest of general inputs ... */}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'admins' && (
                <div className="space-y-6 animate-in fade-in">
                    {/* ... (Existing Admins Tab Content) ... */}
                    <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Admin Users</h3>
                            <p className="text-sm text-slate-500">Manage internal team members.</p>
                        </div>
                        <button 
                            onClick={() => setIsInviteModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-medium"
                        >
                            <Plus size={16} /> Invite Admin
                        </button>
                    </div>
                    {/* ... Admin Table ... */}
                    <div className="overflow-hidden rounded-lg border border-gray-100 dark:border-slate-700">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Name / Email</th>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Assigned Role</th>
                                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {admins.map(admin => (
                                    <tr key={admin.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-900 dark:text-white text-sm">{admin.name}</p>
                                            <p className="text-xs text-slate-500">{admin.email}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded text-xs font-medium">
                                                {admin.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-bold text-green-600 dark:text-green-400 flex items-center gap-1">
                                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> {admin.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'roles' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 dark:border-slate-700 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Roles & Permissions (RBAC)</h3>
                            <p className="text-sm text-slate-500">Define what each role can do.</p>
                        </div>
                        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
                            <button 
                                onClick={() => setRoleContext('admin')}
                                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition ${roleContext === 'admin' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500'}`}
                            >
                                <Shield size={14} /> Admin Roles
                            </button>
                            <button 
                                onClick={() => setRoleContext('tenant')}
                                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition ${roleContext === 'tenant' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500'}`}
                            >
                                <UserCog size={14} /> Tenant Roles (Template)
                            </button>
                        </div>
                        <button 
                            onClick={() => openRoleEditor()}
                            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-medium"
                        >
                            <Plus size={16} /> Create {roleContext === 'admin' ? 'Admin' : 'Standard'} Role
                        </button>
                    </div>

                    {roleContext === 'tenant' && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-4 rounded-lg text-sm mb-4 border border-blue-100 dark:border-blue-900/50 flex items-start gap-3">
                            <Briefcase size={20} className="shrink-0 mt-0.5" />
                            <div>
                                <span className="font-bold">Standardized Tenant Roles:</span> These roles act as templates. You can assign these roles to specific Subscription Plans in the "Plans" tab. For example, assign "Cashier" to the Premium Plan.
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4">
                        {displayedRoles.map((role) => (
                            <div key={role.id} className="border border-gray-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800/50">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-slate-900 dark:text-white">{role.name}</h4>
                                        {role.type === 'System' ? (
                                            <span className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                                                <Lock size={10} /> System Locked
                                            </span>
                                        ) : (
                                            <span className="text-[10px] bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 px-1.5 py-0.5 rounded">{role.type} Role</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">{role.description}</p>
                                    <p className="text-xs text-slate-400 mt-2">
                                        {roleContext === 'admin' ? `Assigned to ${role.usersCount} users` : `Permissions: ${role.permissions.length} actions`}
                                    </p>
                                </div>
                                
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => openRoleEditor(role)}
                                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg transition"
                                    >
                                        <Edit3 size={16} /> {role.type === 'System' ? 'View Permissions' : 'Edit Role'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'payment' && (
                <div className="space-y-6 animate-in fade-in">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 border-b border-gray-100 dark:border-slate-700 pb-4">Payment Gateways</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Selector Card */}
                        <div className="md:col-span-1 space-y-4">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Active Gateway Provider</label>
                            <div className="space-y-2">
                                <button 
                                    onClick={() => setSelectedGateway('midtrans')}
                                    className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${selectedGateway === 'midtrans' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-500' : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800'}`}
                                >
                                    <div className="font-bold text-lg text-slate-800 dark:text-white">Midtrans</div>
                                    {selectedGateway === 'midtrans' && <CheckCircle size={20} className="ml-auto text-indigo-600" />}
                                </button>
                                <button 
                                    onClick={() => setSelectedGateway('xendit')}
                                    className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${selectedGateway === 'xendit' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-500' : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800'}`}
                                >
                                    <div className="font-bold text-lg text-slate-800 dark:text-white">Xendit</div>
                                    {selectedGateway === 'xendit' && <CheckCircle size={20} className="ml-auto text-indigo-600" />}
                                </button>
                            </div>
                        </div>

                        {/* Configuration Form */}
                        <div className="md:col-span-2 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-6 border border-gray-200 dark:border-slate-700">
                            <h4 className="font-bold text-slate-800 dark:text-white mb-4">
                                {selectedGateway === 'midtrans' ? 'Midtrans Configuration' : 'Xendit Configuration'}
                            </h4>
                            
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 mb-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-xs rounded border border-yellow-100 dark:border-yellow-900/50">
                                    <AlertTriangle size={14} />
                                    <span>Changes to API keys will immediately affect transaction processing.</span>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Environment</label>
                                    <select className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                                        <option value="sandbox">Sandbox (Testing)</option>
                                        <option value="production">Production (Live)</option>
                                    </select>
                                </div>

                                {selectedGateway === 'midtrans' ? (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Server Key</label>
                                            <div className="relative">
                                                <input 
                                                    type={showSecret ? "text" : "password"} 
                                                    className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white pr-10" 
                                                    defaultValue="SB-Mid-server-xxxxxxxxx"
                                                    onChange={handleChange}
                                                />
                                                <button onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-2.5 text-slate-400">
                                                    {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Client Key</label>
                                            <input type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="SB-Mid-client-xxxxxxxxx" onChange={handleChange} />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Secret Key</label>
                                            <div className="relative">
                                                <input 
                                                    type={showSecret ? "text" : "password"} 
                                                    className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white pr-10" 
                                                    defaultValue="xnd_development_xxxxxxxxx"
                                                    onChange={handleChange}
                                                />
                                                <button onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-2.5 text-slate-400">
                                                    {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Callback Verification Token</label>
                                            <input type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="token_xxxxxxxxx" onChange={handleChange} />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

             {activeTab === 'security' && (
                <div className="space-y-8 animate-in fade-in">
                    {/* Active Sessions */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <Smartphone size={18} className="text-indigo-500" /> Active Admin Sessions
                        </h3>
                        <div className="space-y-3">
                            {ACTIVE_SESSIONS.map(session => (
                                <div key={session.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-full ${session.current ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                                            <Smartphone size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                {session.device}
                                                {session.current && <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full">Current</span>}
                                            </p>
                                            <p className="text-xs text-slate-500">{session.browser} • {session.ip} • {session.location}</p>
                                        </div>
                                    </div>
                                    {!session.current && (
                                        <button className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition" title="Revoke Session">
                                            <LogOut size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Security Logs */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <FileText size={18} className="text-indigo-500" /> Security Logs & Audit
                        </h3>
                        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 dark:bg-slate-900">
                                    <tr>
                                        <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Event</th>
                                        <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">IP Address</th>
                                        <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">User</th>
                                        <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Time</th>
                                        <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                    {SECURITY_LOGS.map(log => (
                                        <tr key={log.id} className="text-sm">
                                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{log.event}</td>
                                            <td className="px-4 py-3 font-mono text-slate-500">{log.ip}</td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{log.user}</td>
                                            <td className="px-4 py-3 text-slate-500">{log.time}</td>
                                            <td className="px-4 py-3">
                                                {log.status === 'success' && <span className="text-green-600 flex items-center gap-1"><CheckCircle size={12}/> Success</span>}
                                                {log.status === 'failed' && <span className="text-red-600 flex items-center gap-1"><XCircle size={12}/> Failed</span>}
                                                {log.status === 'info' && <span className="text-blue-600 flex items-center gap-1"><AlertTriangle size={12}/> Info</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* WAF Settings */}
                    <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-gray-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold text-slate-900 dark:text-white">Firewall & IP Whitelist</h4>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked onChange={handleChange} />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Whitelisted IP Addresses (One per line)</label>
                                <textarea className="w-full p-3 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-sm font-mono h-24" placeholder="192.168.1.1" onChange={handleChange}></textarea>
                            </div>
                        </div>
                    </div>
                </div>
            )}

             {activeTab === 'integrations' && (
                <div className="space-y-8 animate-in fade-in">
                    {/* WhatsApp Configuration */}
                    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <MessageCircle className="text-green-600" size={20} /> Global WhatsApp Gateway
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Provider</label>
                                    <select className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" onChange={handleChange}>
                                        <option>Watzap.id (Unofficial API)</option>
                                        <option>Fonnte</option>
                                        <option>Meta Official Cloud API</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">API Key / Token</label>
                                    <input type="password" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="wa_token_secret" onChange={handleChange} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm text-green-600 font-medium">Connected: +62 812-XXXX-XXXX</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-gray-300 dark:border-slate-600">
                                <QrCode size={96} className="text-slate-800 dark:text-white mb-2" />
                                <p className="text-xs text-slate-500 text-center">Scan this QR to link the System Notification Number.</p>
                                <button className="mt-4 text-xs bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 px-3 py-1.5 rounded hover:bg-slate-100">Regenerate QR</button>
                            </div>
                        </div>
                    </div>

                    {/* Email Configuration */}
                    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <Mail className="text-indigo-600" size={20} /> System Email (SMTP)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Host</label>
                                <input type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="smtp.postmarkapp.com" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Port</label>
                                <input type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" defaultValue="587" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username / API Key</label>
                                <input type="text" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password / Secret</label>
                                <input type="password" className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white" onChange={handleChange} />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button className="px-4 py-2 border border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-lg text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition">
                                Send Test Email
                            </button>
                        </div>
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
        theme="admin"
        message="System configurations modified."
      />

      {/* Invite Admin Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsInviteModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Users size={18} className="text-indigo-600 dark:text-indigo-400" /> Invite Admin User
                        </h3>
                        <p className="text-xs text-slate-500">Send an invitation to join the Monix HQ panel.</p>
                    </div>
                    <button type="button" onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleInviteSubmit}>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Rina Wijaya"
                                value={inviteForm.name}
                                onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Corporate Email</label>
                            <input
                                type="email"
                                required
                                placeholder="name@monix.com"
                                value={inviteForm.email}
                                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Assigned Role</label>
                            <select
                                value={inviteForm.role}
                                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            >
                                {adminRoles.map((role) => (
                                    <option key={role.id} value={role.name}>{role.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                        <button
                            type="button"
                            onClick={() => setIsInviteModalOpen(false)}
                            className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition"
                        >
                            Send Invitation
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Role Editor Modal */}
      {isRoleModalOpen && editingRole && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsRoleModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800 shrink-0">
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white">
                            {editingRole.id ? 'Edit Role' : 'Create Role'}
                        </h3>
                        <p className="text-xs text-slate-500">Context: {roleContext === 'admin' ? 'Internal Admin' : 'Tenant Standard Role'}</p>
                    </div>
                    <button onClick={() => setIsRoleModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Role Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role Name</label>
                            <input 
                                type="text" 
                                value={editingRole.name}
                                disabled={editingRole.type === 'System'}
                                onChange={(e) => setEditingRole({...editingRole, name: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:text-gray-500"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                            <input 
                                type="text" 
                                value={editingRole.description}
                                disabled={editingRole.type === 'System'}
                                onChange={(e) => setEditingRole({...editingRole, description: e.target.value})}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:text-gray-500"
                            />
                        </div>
                    </div>

                    {/* Permissions Matrix */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2 border-b border-gray-100 dark:border-slate-700 pb-2">
                            <Shield size={16} /> Access Permissions
                        </h4>
                        
                        {editingRole.type === 'System' && (
                            <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 text-xs p-3 rounded-lg mb-4 border border-amber-100 dark:border-amber-800">
                                This is a System role. Permissions cannot be modified to ensure system integrity.
                            </div>
                        )}

                        <div className="space-y-6">
                            {Object.entries(currentSchema).map(([key, category]) => (
                                <div key={key}>
                                    <h5 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-2">{category.label}</h5>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {category.actions.map((action) => {
                                            const isChecked = editingRole.permissions.includes('*') || editingRole.permissions.includes(action.id);
                                            const isDisabled = editingRole.type === 'System';

                                            return (
                                                <label 
                                                    key={action.id} 
                                                    className={`flex items-center gap-2 p-2 rounded-lg border transition ${
                                                        isChecked 
                                                        ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800' 
                                                        : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700'
                                                    } ${isDisabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer hover:border-indigo-300'}`}
                                                >
                                                    <div 
                                                        onClick={() => !isDisabled && togglePermission(action.id)}
                                                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                                            isChecked 
                                                            ? 'bg-indigo-600 border-indigo-600 text-white' 
                                                            : 'bg-white dark:bg-slate-800 border-gray-400'
                                                        }`}
                                                    >
                                                        {isChecked && <CheckSquare size={12} />}
                                                    </div>
                                                    <span className="text-sm text-slate-700 dark:text-slate-300 select-none">{action.label}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800 shrink-0">
                    <button onClick={() => setIsRoleModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    {editingRole.type !== 'System' && (
                        <button 
                            onClick={saveRole} 
                            className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition"
                        >
                            Save Role
                        </button>
                    )}
                </div>
            </div>
          </div>
      )}
    </div>
  );
};