import React, { useState } from 'react';
import { Plus, Ticket, Printer, Download, Filter, X, QrCode, Wifi, Settings, Database, Clock, Ban, CheckCircle2, List, Layers, Search, MoreVertical } from 'lucide-react';
import { MOCK_BATCHES, MOCK_PACKAGES } from '../constants';
import { VoucherBatch, VoucherPackage } from '../types';
import { useFeedback } from '../components/FeedbackProvider';
import { useAppData } from '../context/AppDataContext';

interface BatchItem extends VoucherBatch {
  used: number;
}

const STABLE_MOCK_SINGLES = [
  'K7P2A', 'M9Q4X', 'T3N8B', 'R6W1C', 'D4H9Z',
  'L2V7F', 'P8J5M', 'B5Y3K', 'N1C6Q', 'X9G4T',
  'W7R2D', 'H3S8P', 'F6M1L', 'J4Z9V', 'C2K5N',
].map((suffix, i) => ({
  id: `v-${i}`,
  code: `MNX-${suffix}`,
  batch: i % 3 === 0 ? 'Batch-001' : 'Reseller-A-01',
  profile: i % 2 === 0 ? '1 Hour Regular' : '1 Day Unlimited',
  status: i < 5 ? 'Active' : (i < 10 ? 'Unused' : 'Expired'),
  duration: i % 2 === 0 ? '1h' : '24h',
}));

const PREVIEW_SUFFIXES = ['7A2K', '9M4P', '3N8B', '6W1C', '4H9Z', '2V7F', '8J5M', '5Y3K', '1C6Q', '9G4T', '7R2D', '3S8P'];

const INITIAL_BATCHES: BatchItem[] = [
  ...MOCK_BATCHES.map(b => ({ ...b, used: 25, status: 'Active' as const })),
  { id: 'b3', batchName: 'Reseller-B-02', createdDate: '2023-10-01', count: 100, packageId: 'p1', used: 100, status: 'Expired' as const },
  { id: 'b4', batchName: 'Promo-Weekend', createdDate: '2023-10-27', count: 50, packageId: 'p3', used: 0, status: 'Printed' as const },
];

export const VoucherManager: React.FC = () => {
  const { toast } = useFeedback();
  const { activePlan } = useAppData();
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false); 
  const [printBatch, setPrintBatch] = useState<BatchItem | null>(null);
  
  // Local CRUD State
  const [packages, setPackages] = useState<VoucherPackage[]>(MOCK_PACKAGES);
  const [batches, setBatches] = useState<BatchItem[]>(INITIAL_BATCHES);
  const [singles, setSingles] = useState(STABLE_MOCK_SINGLES);

  // View State: Batches vs Individual
  const [viewMode, setViewMode] = useState<'batches' | 'singles'>('batches');
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'expired'>('active');
  const [singleSearch, setSingleSearch] = useState('');

  // Create Package Form State
  const [newPackageForm, setNewPackageForm] = useState({
    name: '',
    duration: '',
    price: '',
    mode: 'upto',
    speed: '',
    quota: '',
  });

  // Generate Batch Form State
  const [batchForm, setBatchForm] = useState({
    packageId: MOCK_PACKAGES[0]?.id || 'p1',
    speedOverride: 'default',
    count: '50',
    usernameLength: '6',
  });

  // Filtering Logic for Batches
  const filteredBatches = batches.filter(batch => {
      if (statusFilter === 'active') return batch.status === 'Active';
      if (statusFilter === 'inactive') return batch.status === 'Printed'; 
      if (statusFilter === 'expired') return batch.status === 'Expired';
      return true;
  });

  // Filtering Logic for Singles
  const normalizedSingleQuery = singleSearch.trim().toLowerCase();
  const filteredSingles = singles.filter(v => {
      const matchesStatus =
        statusFilter === 'active'
          ? v.status === 'Active'
          : statusFilter === 'inactive'
            ? v.status === 'Unused'
            : v.status === 'Expired';
      if (!matchesStatus) return false;
      if (!normalizedSingleQuery) return true;
      return (
        v.code.toLowerCase().includes(normalizedSingleQuery) ||
        v.profile.toLowerCase().includes(normalizedSingleQuery) ||
        v.batch.toLowerCase().includes(normalizedSingleQuery)
      );
  });

  const handlePrintPreview = (batch: BatchItem) => {
    setPrintBatch(batch);
  };

  const handleSavePackage = () => {
    const parsedPrice = parseInt(newPackageForm.price, 10);
    if (!newPackageForm.name.trim() || !newPackageForm.duration.trim() || isNaN(parsedPrice) || parsedPrice <= 0) {
      toast('Please fill in package name, duration, and valid price.', 'warning');
      return;
    }
    const createdPkg: VoucherPackage = {
      id: `p-${Date.now()}`,
      name: newPackageForm.name.trim(),
      duration: newPackageForm.duration.trim(),
      price: parsedPrice,
      speedLimit: newPackageForm.speed.trim() ? `${newPackageForm.speed.trim()} Mbps` : 'Unlimited',
    };
    setPackages((prev) => [...prev, createdPkg]);
    setBatchForm((prev) => ({ ...prev, packageId: createdPkg.id }));
    setNewPackageForm({ name: '', duration: '', price: '', mode: 'upto', speed: '', quota: '' });
    setIsPackageModalOpen(false);
    toast(`Package "${createdPkg.name}" created.`, 'success');
  };

  const handleGenerateBatch = () => {
    const qty = parseInt(batchForm.count, 10);
    if (isNaN(qty) || qty <= 0) {
      toast('Please enter a valid voucher quantity.', 'warning');
      return;
    }
    const totalGeneratedCount = batches.reduce((sum, b) => sum + b.count, 0);
    if (activePlan.voucherLimit > 0 && totalGeneratedCount + qty > activePlan.voucherLimit) {
      toast(
        `${activePlan.name} limit is ${activePlan.voucherLimit.toLocaleString()} vouchers/mo (currently ${totalGeneratedCount.toLocaleString()}). Upgrade your plan to generate more.`,
        'warning'
      );
      return;
    }
    const selectedPkg = packages.find((p) => p.id === batchForm.packageId) || packages[0];
    const batchNumber = String(batches.length + 1).padStart(3, '0');
    const newBatch: BatchItem = {
      id: `b-${Date.now()}`,
      batchName: `Batch-${batchNumber}`,
      createdDate: new Date().toISOString().slice(0, 10),
      count: qty,
      packageId: selectedPkg.id,
      used: 0,
      status: 'Active',
    };
    setBatches((prev) => [newBatch, ...prev]);

    const len = batchForm.usernameLength === '4' ? 4 : 6;
    const generatedCount = Math.min(qty, 5);
    const seed = batches.length + 1;
    const newSingles = Array.from({ length: generatedCount }).map((_, idx) => ({
      id: `v-${Date.now()}-${idx}`,
      code: `MNX-${String(seed * 97 + idx * 13).padStart(len, 'X').slice(0, len)}`,
      batch: newBatch.batchName,
      profile: selectedPkg.name,
      status: 'Active',
      duration: selectedPkg.duration,
    }));
    setSingles((prev) => [...newSingles, ...prev]);

    setIsGenerateOpen(false);
    setPrintBatch(newBatch);
    toast(`Generated ${qty} vouchers in ${newBatch.batchName}.`, 'success');
  };

  const printPackage = printBatch
    ? packages.find((p) => p.id === printBatch.packageId) || null
    : null;

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Voucher Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Create, print, and track WiFi vouchers.</p>
        </div>
        
        {/* MAIN ACTION BUTTON */}
        <button 
            onClick={() => setIsGenerateOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-xl shadow-lg shadow-brand-500/30 hover:scale-105 transition transform font-bold z-10"
        >
          <Plus size={20} />
          GENERATE BATCH
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl p-6 text-white shadow-lg shadow-blue-500/20">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-blue-100 text-sm font-medium">Available Vouchers</p>
                    <h3 className="text-3xl font-bold mt-1">
                        {batches.reduce((sum, b) => sum + (b.count - b.used), 0).toLocaleString()}
                    </h3>
                </div>
                <div className="p-2 bg-white/20 rounded-lg">
                    <Ticket size={24} />
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-white/20 flex gap-4 text-sm">
                <span>
                    {activePlan.name} Limit: {activePlan.voucherLimit === 0 ? 'Unlimited' : `${activePlan.voucherLimit.toLocaleString()}/mo`}
                </span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Package List */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Packages</h3>
                {/* NEW PACKAGE BUTTON */}
                <button 
                    onClick={() => setIsPackageModalOpen(true)}
                    className="text-xs flex items-center gap-1 bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400 px-2 py-1 rounded hover:bg-brand-100 dark:hover:bg-brand-900/50 font-medium"
                >
                    <Plus size={12}/> New Package
                </button>
            </div>
            <div className="space-y-3">
                {packages.map(pkg => (
                    <div key={pkg.id} className="p-3 border border-gray-100 dark:border-slate-700 rounded-lg hover:border-brand-200 dark:hover:border-brand-600 hover:bg-brand-50/50 dark:hover:bg-brand-900/20 transition cursor-pointer group">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-brand-700 dark:group-hover:text-brand-400">{pkg.name}</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{pkg.duration} • {pkg.speedLimit}</p>
                            </div>
                            <span className="font-bold text-slate-700 dark:text-slate-300">Rp{pkg.price.toLocaleString()}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Dynamic Content Area (Batches or Singles) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors flex flex-col">
             
             {/* Header with View Switcher */}
             <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex flex-col xl:flex-row justify-between items-center gap-4">
                <div className="flex flex-col sm:flex-row gap-4 items-center w-full xl:w-auto">
                    <div className="flex gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg w-full sm:w-auto">
                        <button 
                            onClick={() => setViewMode('batches')}
                            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition ${viewMode === 'batches' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <Layers size={14} /> Batch View
                        </button>
                        <button 
                            onClick={() => setViewMode('singles')}
                            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition ${viewMode === 'singles' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <List size={14} /> Individual View
                        </button>
                    </div>

                    {/* Unified Status Tabs - Visible for both modes */}
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg w-full sm:w-auto overflow-x-auto">
                        <button 
                            onClick={() => setStatusFilter('active')}
                            className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center gap-1 ${statusFilter === 'active' ? 'bg-white dark:bg-slate-700 text-green-600 dark:text-green-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <CheckCircle2 size={12} /> Active
                        </button>
                        <button 
                            onClick={() => setStatusFilter('inactive')}
                            className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center gap-1 ${statusFilter === 'inactive' ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <Ticket size={12} /> Inactive
                        </button>
                        <button 
                            onClick={() => setStatusFilter('expired')}
                            className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center gap-1 ${statusFilter === 'expired' ? 'bg-white dark:bg-slate-700 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            <Clock size={12} /> Expired
                        </button>
                    </div>
                </div>

                {viewMode === 'singles' && (
                    <div className="relative w-full xl:w-auto">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                            type="text"
                            value={singleSearch}
                            onChange={(e) => setSingleSearch(e.target.value)}
                            placeholder="Search code..."
                            className="pl-8 pr-3 py-1.5 text-xs border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white w-full xl:w-48 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                    </div>
                )}
             </div>
             
             {/* CONTENT: BATCHES VIEW */}
             {viewMode === 'batches' && (
                 <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Batch Name</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Created</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Usage</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {filteredBatches.length > 0 ? filteredBatches.map((batch: any) => (
                            <tr key={batch.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">{batch.batchName}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{batch.createdDate}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                    <div className="flex items-center gap-2">
                                        <span className="text-brand-600 font-bold">{batch.used}</span>
                                        <span className="text-slate-400">/ {batch.count}</span>
                                    </div>
                                    <div className="w-16 h-1 bg-slate-200 rounded-full mt-1">
                                        <div className="h-1 bg-brand-500 rounded-full" style={{width: `${(batch.used/batch.count)*100}%`}}></div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        batch.status === 'Active' 
                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                        : batch.status === 'Expired'
                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                    }`}>
                                        {batch.status === 'Printed' ? 'Inactive' : batch.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-2 text-slate-400 dark:text-slate-500">
                                        <button onClick={() => handlePrintPreview(batch)} className="hover:text-brand-600 dark:hover:text-brand-400" title="Print"><Printer size={16} /></button>
                                        <button onClick={() => toast(`Exported CSV for ${batch.batchName} (simulation).`, 'info')} className="hover:text-brand-600 dark:hover:text-brand-400" title="Download CSV"><Download size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                    No {statusFilter} batches found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
             )}

             {/* CONTENT: INDIVIDUAL VIEW */}
             {viewMode === 'singles' && (
                 <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Voucher Code</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Profile</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Batch Origin</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {filteredSingles.length > 0 ? filteredSingles.map((v) => (
                            <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="px-6 py-4 font-mono font-bold text-slate-800 dark:text-white">{v.code}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{v.profile} ({v.duration})</td>
                                <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{v.batch}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        v.status === 'Active' 
                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                        : v.status === 'Expired'
                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                    }`}>
                                        {v.status === 'Unused' ? 'Inactive' : v.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                        <MoreVertical size={16} />
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                    No {statusFilter} vouchers found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
             )}
        </div>
      </div>

      {/* CREATE PACKAGE MODAL */}
      {isPackageModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsPackageModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white">Create New Package</h3>
                    <button onClick={() => setIsPackageModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Package Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Gaming 3 Hours"
                            value={newPackageForm.name}
                            onChange={(e) => setNewPackageForm({ ...newPackageForm, name: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Duration</label>
                            <input
                                type="text"
                                placeholder="e.g. 3 Hours"
                                value={newPackageForm.duration}
                                onChange={(e) => setNewPackageForm({ ...newPackageForm, duration: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Price (Rp)</label>
                            <input
                                type="number"
                                placeholder="5000"
                                value={newPackageForm.price}
                                onChange={(e) => setNewPackageForm({ ...newPackageForm, price: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bandwidth Mode</label>
                            <select
                                value={newPackageForm.mode}
                                onChange={(e) => setNewPackageForm({ ...newPackageForm, mode: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            >
                                <option value="upto">Up To (Shared)</option>
                                <option value="dedicated">Dedicated (Guaranteed)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Speed Limit</label>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    placeholder="e.g. 5"
                                    value={newPackageForm.speed}
                                    onChange={(e) => setNewPackageForm({ ...newPackageForm, speed: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                />
                                <span className="flex items-center text-sm text-slate-500">Mbps</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                            <Database size={14} /> Data Quota (Optional)
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. 5G (Leave empty for Unlimited)"
                            value={newPackageForm.quota}
                            onChange={(e) => setNewPackageForm({ ...newPackageForm, quota: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsPackageModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">Cancel</button>
                    <button onClick={handleSavePackage} className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg">Save Package</button>
                </div>
            </div>
          </div>
      )}

      {/* GENERATE BATCH MODAL */}
      {isGenerateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsGenerateOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white">Generate Voucher Batch</h3>
                    <button onClick={() => setIsGenerateOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Package</label>
                        <select
                            value={batchForm.packageId}
                            onChange={(e) => setBatchForm({ ...batchForm, packageId: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                            {packages.map(pkg => (
                                <option key={pkg.id} value={pkg.id}>{pkg.name} - Rp{pkg.price.toLocaleString()}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                            <Wifi size={14} /> Bandwidth Profile Override
                        </label>
                        <select
                            value={batchForm.speedOverride}
                            onChange={(e) => setBatchForm({ ...batchForm, speedOverride: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                            <option value="default">Use Package Default</option>
                            <option value="1M">Up to 1 Mbps</option>
                            <option value="5M">Up to 5 Mbps</option>
                            <option value="unlimited">Unlimited Speed</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Quantity</label>
                        <input
                            type="number"
                            min={1}
                            value={batchForm.count}
                            onChange={(e) => setBatchForm({ ...batchForm, count: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username Length</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <input
                                    type="radio"
                                    name="length"
                                    checked={batchForm.usernameLength === '4'}
                                    onChange={() => setBatchForm({ ...batchForm, usernameLength: '4' })}
                                    className="text-brand-600 focus:ring-brand-500"
                                /> 4 Chars
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <input
                                    type="radio"
                                    name="length"
                                    checked={batchForm.usernameLength === '6'}
                                    onChange={() => setBatchForm({ ...batchForm, usernameLength: '6' })}
                                    className="text-brand-600 focus:ring-brand-500"
                                /> 6 Chars
                            </label>
                        </div>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsGenerateOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button onClick={handleGenerateBatch} className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition">Generate & Print</button>
                </div>
            </div>
        </div>
      )}

      {/* Print Preview Modal */}
      {printBatch && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPrintBatch(null)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                 <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800 shrink-0">
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white">Print Preview: {printBatch.batchName}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {printPackage ? `${printPackage.name} • ` : ''}Total {printBatch.count} vouchers • Ready to print
                        </p>
                    </div>
                    <button onClick={() => setPrintBatch(null)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 bg-gray-100 dark:bg-slate-900">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {[...Array(Math.min(12, printBatch.count))].map((_, i) => (
                            <div key={i} className="bg-white text-slate-900 p-4 rounded border border-gray-300 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-2 bg-brand-500"></div>
                                <h4 className="font-bold text-sm uppercase mb-1">
                                    {printPackage ? printPackage.name : 'MONIX WIFI'}
                                </h4>
                                <div className="my-2 p-1 bg-white border-2 border-slate-900 rounded">
                                    <QrCode size={64} />
                                </div>
                                <div className="font-mono font-bold text-lg tracking-wider border-b border-dashed border-gray-300 w-full mb-1">
                                    CF-{printBatch.id.toUpperCase()}-{PREVIEW_SUFFIXES[i]}
                                </div>
                                <p className="text-xs font-semibold">
                                    {printPackage
                                        ? `${printPackage.duration} • Rp ${printPackage.price.toLocaleString()}`
                                        : 'Standard Voucher'}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800 shrink-0">
                    <button onClick={() => setPrintBatch(null)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Close</button>
                    <button
                        onClick={() => toast(`Print job sent for ${printBatch.batchName} (simulation).`, 'success')}
                        className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition flex items-center gap-2"
                    >
                        <Printer size={16} /> Print Now
                    </button>
                </div>
            </div>
         </div>
      )}
    </div>
  );
};