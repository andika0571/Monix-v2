import React, { useState } from 'react';
import { Check, X, Edit2, Plus, Trash2, ShieldCheck, UserCog } from 'lucide-react';
import { useFeedback } from '../components/FeedbackProvider';
import { PlanDefinition, useAppData } from '../context/AppDataContext';

const toPlanFeatures = (plan: PlanDefinition) => [
  { name: 'Max Routers', value: plan.routerLimit === 0 ? 'Unlimited' : `${plan.routerLimit} ${plan.routerLimit === 1 ? 'Unit' : 'Units'}` },
  { name: 'Max Sites', value: plan.siteLimit === 0 ? 'Unlimited' : `${plan.siteLimit} ${plan.siteLimit === 1 ? 'Site' : 'Sites'}` },
  { name: 'Voucher Limit', value: plan.voucherLimit === 0 ? 'Unlimited' : `${plan.voucherLimit}/mo` },
  { name: 'PPPoE Support', value: plan.pppoeAccess },
  { name: 'Financial Wallet', value: plan.walletAccess },
  { name: 'Priority Support', value: plan.prioritySupport },
  { name: 'API Access', value: plan.apiAccess },
  { name: 'White-Label', value: plan.whiteLabel },
];

export const MasterPlans: React.FC = () => {
  const { toast, confirm } = useFeedback();
  const { plans, tenantRoles, addPlan, updatePlan, deletePlan } = useAppData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State for New/Edit Plan
  const defaultFormState = {
      name: '',
      price: '',
      limitRouter: '1',
      limitSite: '1',
      limitVoucher: '500',
      hasPPPoE: false,
      hasWallet: false,
      hasPrioritySupport: false,
      allowApi: false,
      allowWhiteLabel: false,
      allowSubAccounts: false,
      selectedRoles: [] as string[]
  };

  const [formData, setFormData] = useState(defaultFormState);

  const handleRoleToggle = (roleId: string) => {
      if (formData.selectedRoles.includes(roleId)) {
          setFormData({ ...formData, selectedRoles: formData.selectedRoles.filter(id => id !== roleId) });
      } else {
          setFormData({ ...formData, selectedRoles: [...formData.selectedRoles, roleId] });
      }
  };

  const openCreateModal = () => {
      setEditingId(null);
      setFormData(defaultFormState);
      setIsModalOpen(true);
  };

  const openEditModal = (plan: PlanDefinition) => {
      setEditingId(plan.id);
      setFormData({
          name: plan.name,
          price: plan.price.toString(),
          limitRouter: String(plan.routerLimit),
          limitSite: String(plan.siteLimit),
          limitVoucher: String(plan.voucherLimit),
          hasPPPoE: plan.pppoeAccess,
          hasWallet: plan.walletAccess,
          hasPrioritySupport: plan.prioritySupport,
          allowApi: plan.apiAccess,
          allowWhiteLabel: plan.whiteLabel,
          allowSubAccounts: plan.includedRoles.length > 0,
          selectedRoles: plan.includedRoles
      });
      setIsModalOpen(true);
  };

  const handleDeletePlan = async (id: string) => {
      const confirmed = await confirm({
          title: 'Delete Subscription Plan',
          message: 'Are you sure you want to delete this plan? Existing tenants on this plan may be affected.',
          confirmLabel: 'Delete Plan',
          cancelLabel: 'Cancel',
          destructive: true,
      });
      if (confirmed) {
          deletePlan(id);
          toast('Subscription plan deleted.', 'info');
      }
  };

  const handleSavePlan = () => {
      const existing = editingId ? plans.find((p) => p.id === editingId) : undefined;
      const planObj: PlanDefinition = {
          id: editingId || formData.name.trim().toLowerCase().replace(/\s+/g, '-'),
          name: formData.name.trim(),
          description: existing?.description || 'Custom subscription plan.',
          price: parseInt(formData.price, 10) || 0,
          active: true,
          isPopular: existing?.isPopular ?? false,
          routerLimit: Math.max(0, parseInt(formData.limitRouter, 10) || 0),
          siteLimit: Math.max(0, parseInt(formData.limitSite, 10) || 0),
          voucherLimit: Math.max(0, parseInt(formData.limitVoucher, 10) || 0),
          pppoeAccess: formData.hasPPPoE,
          walletAccess: formData.hasWallet,
          prioritySupport: formData.hasPrioritySupport,
          apiAccess: formData.allowApi,
          whiteLabel: formData.allowWhiteLabel,
          includedRoles: formData.allowSubAccounts ? formData.selectedRoles : [],
      };

      if (editingId) {
          updatePlan(planObj);
          toast('Plan configuration updated across Client & Admin.', 'success');
      } else {
          addPlan(planObj);
          toast('New subscription plan published.', 'success');
      }
      setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Subscription Plans</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage pricing tiers and assign standard roles to plans.</p>
        </div>
        <button 
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30"
        >
          <Plus size={18} />
          Create New Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <div key={index} className={`relative bg-white dark:bg-slate-800 rounded-2xl shadow-sm border ${plan.isPopular ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-gray-200 dark:border-slate-700'} p-6 flex flex-col transition-colors group`}>
            {plan.isPopular && (
              <div className="absolute top-0 right-0 -mt-3 mr-4 px-3 py-1 bg-indigo-500 text-white text-xs font-bold rounded-full shadow-sm">
                POPULAR
              </div>
            )}
            
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                    <div className="flex items-baseline mt-1">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">{plan.price === 0 ? 'Free' : `Rp ${plan.price.toLocaleString()}`}</span>
                        {plan.price > 0 && <span className="text-sm text-slate-500 dark:text-slate-400 ml-1">/mo</span>}
                    </div>
                </div>
                <div className="flex gap-1">
                    <button 
                        onClick={() => openEditModal(plan)}
                        className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                        title="Edit Plan"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button 
                        onClick={() => handleDeletePlan(plan.id)}
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                        title="Delete Plan"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <div className="flex-1 space-y-4 mb-6">
                <div className="h-px bg-gray-100 dark:bg-slate-700"></div>
                {toPlanFeatures(plan).map((feature, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-300">{feature.name}</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                            {typeof feature.value === 'boolean' ? (
                                feature.value ? <Check size={16} className="text-green-500" /> : <X size={16} className="text-slate-300" />
                            ) : (
                                feature.value
                            )}
                        </span>
                    </div>
                ))}
                
                {/* Display Included Roles */}
                <div className="pt-2 border-t border-gray-100 dark:border-slate-700">
                    <p className="text-xs text-slate-500 mb-2 uppercase font-bold flex items-center gap-1">
                        <UserCog size={12}/> Included Staff Roles
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {plan.includedRoles && plan.includedRoles.length > 0 ? (
                            plan.includedRoles.map(roleId => {
                                const roleName = tenantRoles.find(r => r.id === roleId)?.name || roleId;
                                return (
                                    <span key={roleId} className="text-[10px] px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded border border-indigo-100 dark:border-indigo-800">
                                        {roleName}
                                    </span>
                                )
                            })
                        ) : (
                            <span className="text-[10px] text-slate-400 italic">Owner only (No sub-accounts)</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="w-full py-2 rounded-lg text-sm font-medium text-center bg-gray-50 text-gray-500 dark:bg-slate-900 dark:text-slate-400 border border-gray-100 dark:border-slate-700">
                Plan ID: {plan.id}
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Plan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white">
                        {editingId ? 'Edit Plan Configuration' : 'Define New Package'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Plan Name</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Enterprise" 
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Price (Rp)</label>
                            <input 
                                type="number" 
                                placeholder="0" 
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={formData.price}
                                onChange={(e) => setFormData({...formData, price: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="border-t border-gray-100 dark:border-slate-700 pt-4">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">System Limits (0 = Unlimited)</h4>
                        <div className="grid grid-cols-3 gap-4">
                             <div>
                                <label className="block text-xs text-slate-500 mb-1">Max Routers</label>
                                <input 
                                    type="number" 
                                    className="w-full px-2 py-1.5 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-sm"
                                    value={formData.limitRouter}
                                    onChange={(e) => setFormData({...formData, limitRouter: e.target.value})}
                                />
                             </div>
                             <div>
                                <label className="block text-xs text-slate-500 mb-1">Max Sites</label>
                                <input 
                                    type="number" 
                                    className="w-full px-2 py-1.5 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-sm"
                                    value={formData.limitSite}
                                    onChange={(e) => setFormData({...formData, limitSite: e.target.value})}
                                />
                             </div>
                             <div>
                                <label className="block text-xs text-slate-500 mb-1">Voucher/mo</label>
                                <input 
                                    type="number" 
                                    className="w-full px-2 py-1.5 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-sm"
                                    value={formData.limitVoucher}
                                    onChange={(e) => setFormData({...formData, limitVoucher: e.target.value})}
                                />
                             </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-100 dark:border-slate-700 pt-4">
                         <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Core Features</h4>
                         <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input type="checkbox" checked={formData.hasPPPoE} onChange={(e) => setFormData({...formData, hasPPPoE: e.target.checked})} className="rounded text-indigo-600" /> PPPoE User Management
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input type="checkbox" checked={formData.hasWallet} onChange={(e) => setFormData({...formData, hasWallet: e.target.checked})} className="rounded text-indigo-600" /> Financial Wallet (Payments)
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input type="checkbox" checked={formData.hasPrioritySupport} onChange={(e) => setFormData({...formData, hasPrioritySupport: e.target.checked})} className="rounded text-indigo-600" /> Priority Support
                            </label>
                         </div>
                    </div>

                    {/* Role Restrictions / Plan Capabilities */}
                    <div className="border-t border-gray-100 dark:border-slate-700 pt-4 bg-indigo-50 dark:bg-indigo-900/10 p-3 rounded-lg">
                         <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-3 flex items-center gap-2">
                             <ShieldCheck size={16}/> Tenant Capabilities & Roles
                         </h4>
                         <div className="space-y-2 mb-4">
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input type="checkbox" checked={formData.allowApi} onChange={(e) => setFormData({...formData, allowApi: e.target.checked})} className="rounded text-indigo-600" /> 
                                Allow Developer API Access
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input type="checkbox" checked={formData.allowWhiteLabel} onChange={(e) => setFormData({...formData, allowWhiteLabel: e.target.checked})} className="rounded text-indigo-600" /> 
                                Allow White-labeling / Branding
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input type="checkbox" checked={formData.allowSubAccounts} onChange={(e) => setFormData({...formData, allowSubAccounts: e.target.checked})} className="rounded text-indigo-600" /> 
                                Allow Sub-Accounts / Staff Roles
                            </label>
                         </div>

                         {/* SUB-SECTION: Included Standard Roles */}
                         {formData.allowSubAccounts && (
                             <div className="bg-white dark:bg-slate-800 p-3 rounded border border-indigo-100 dark:border-indigo-800 animate-in fade-in slide-in-from-top-1">
                                 <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
                                     <UserCog size={12} /> Assignable Standard Roles
                                 </h5>
                                 <p className="text-[10px] text-slate-500 mb-2">Select which role templates (defined in Master Settings) are available to tenants on this plan.</p>
                                 <div className="grid grid-cols-2 gap-2">
                                     {tenantRoles.map(role => (
                                         <label key={role.id} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                                             <input 
                                                type="checkbox" 
                                                checked={formData.selectedRoles.includes(role.id)} 
                                                onChange={() => handleRoleToggle(role.id)}
                                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                             />
                                             {role.name}
                                         </label>
                                     ))}
                                 </div>
                             </div>
                         )}
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button 
                        onClick={handleSavePlan} 
                        disabled={!formData.name}
                        className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {editingId ? 'Save Changes' : 'Publish Plan'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};