import React, { useState } from 'react';
import { Search, Filter, ArrowUpRight, ArrowDownLeft, Wallet, RotateCcw, CheckCircle2, XCircle, FileText, X, Clock } from 'lucide-react';
import { useFeedback } from '../components/FeedbackProvider';
import { UnifiedTransaction, useAppData } from '../context/AppDataContext';

export const MasterFinance: React.FC = () => {
  const { toast } = useFeedback();
  const { transactions: txList, resolveTransaction } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Payout' | 'Subscription' | 'Voucher Sales' | 'Top Up'>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const selectedTx = selectedTxId ? txList.find((t) => t.id === selectedTxId) || null : null;
  const [resolutionAction, setResolutionAction] = useState<'retry' | 'refund' | 'manual'>('retry');
  const [refundReason, setRefundReason] = useState('');

  const pendingPayoutsTotal = txList
      .filter((tx) => tx.category === 'Payout' && (tx.status === 'Pending' || tx.status === 'Failed'))
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  const filteredTransactions = txList.filter((tx) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
          !q ||
          tx.id.toLowerCase().includes(q) ||
          tx.refId.toLowerCase().includes(q) ||
          tx.tenant.toLowerCase().includes(q) ||
          tx.gateway.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || tx.category === typeFilter;
      return matchesSearch && matchesType;
  });

  const handleActionClick = (tx: UnifiedTransaction) => {
    setSelectedTxId(tx.id);
    if (tx.status === 'Failed' || (tx.status === 'Pending' && tx.category === 'Payout')) {
        setResolutionAction(tx.status === 'Pending' ? 'manual' : 'retry');
        setRefundReason('');
        setRefundModalOpen(true);
    } else {
        setDetailModalOpen(true);
    }
  };

  const processRefund = () => {
    if (!selectedTx) return;
    resolveTransaction(selectedTx.id, resolutionAction, refundReason);

    const actionLabel =
        resolutionAction === 'retry'
            ? 'Retry Auto-Payout queued'
            : resolutionAction === 'refund'
            ? 'Balance refunded to tenant wallet'
            : 'Transaction marked manually settled';

    setRefundModalOpen(false);
    setRefundReason('');
    toast(`${selectedTx.id}: ${actionLabel} (synced with Client Wallet).`, 'success');
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Financial Ledger</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Automated transaction recording and reconciliation.</p>
        </div>
        <div className="flex gap-2">
            <button
                type="button"
                onClick={() => toast('Top Up Liquidity is simulated in prototype mode.', 'info')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 text-sm font-medium"
            >
                <Wallet size={16} /> Top Up Liquidity
            </button>
        </div>
      </div>

      {/* Platform Liquidity Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-xl p-6 text-white shadow-xl flex items-center justify-between col-span-2">
            <div>
                <p className="text-slate-400 text-xs font-bold uppercase mb-1">Platform Liquidity (Xendit/Midtrans)</p>
                <h2 className="text-3xl font-bold tracking-tight">Rp 245.500.000</h2>
                <div className="flex gap-4 mt-4">
                    <div className="text-xs">
                        <span className="text-slate-400 block">Pending Payouts</span>
                        <span className="font-semibold text-yellow-400">Rp {pendingPayoutsTotal.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="text-xs">
                        <span className="text-slate-400 block">Projected Revenue</span>
                        <span className="font-semibold text-green-400">+Rp 15.000.000</span>
                    </div>
                </div>
            </div>
            <div className="p-4 bg-white/10 rounded-xl">
                <Wallet size={32} className="text-white" />
            </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
             <h3 className="font-bold text-slate-800 dark:text-white mb-2">Auto-Payout Health</h3>
             <div className="flex items-center gap-2 mb-4">
                 <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                 <span className="text-sm text-green-600 font-medium">System Operational</span>
             </div>
             <p className="text-xs text-slate-500 dark:text-slate-400">
                 Automatic withdrawals are processed every day at 10:00 AM WIB. Failed transactions will be retried automatically once.
             </p>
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
            placeholder="Search TX ID, Ref ID, or Tenant..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
                    typeFilter !== 'All'
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
            >
                <Filter size={18} />
                {typeFilter === 'All' ? 'Filter Type' : `Type: ${typeFilter}`}
            </button>
            {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-20 py-1">
                    {(['All', 'Payout', 'Subscription', 'Voucher Sales', 'Top Up'] as const).map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => {
                                setTypeFilter(t);
                                setIsFilterOpen(false);
                            }}
                            className={`w-full text-left px-3 py-1.5 text-sm transition ${
                                typeFilter === t
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                        >
                            {t === 'All' ? 'All Types' : t}
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Ledger List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Transaction ID</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Tenant / Source</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Gateway</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Amount</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No transactions match your search or type filter.
                  </td>
                </tr>
              ) : filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                  <td className="px-6 py-4">
                    <p className="font-mono text-xs font-medium text-slate-900 dark:text-white">{tx.id}</p>
                    <p className="text-[10px] text-slate-400">Ref: {tx.refId}</p>
                    <p className="text-[10px] text-slate-400">{tx.date}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{tx.tenant}</p>
                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${tx.category === 'Payout' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                        {tx.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {tx.gateway}
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-1 font-bold text-sm ${tx.amount > 0 ? 'text-green-600' : 'text-slate-800 dark:text-slate-200'}`}>
                        {tx.amount > 0 ? <ArrowDownLeft size={14}/> : <ArrowUpRight size={14}/>}
                        {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('id-ID')}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {tx.status === 'Completed' && <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 px-2 py-1 rounded-full w-fit"><CheckCircle2 size={12}/> Completed</span>}
                    {tx.status === 'Failed' && <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 px-2 py-1 rounded-full w-fit"><XCircle size={12}/> Failed</span>}
                    {tx.status === 'Pending' && <span className="flex items-center gap-1 text-xs text-yellow-700 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400 px-2 py-1 rounded-full w-fit"><Clock size={12}/> Pending</span>}
                    {tx.status === 'Refunded' && <span className="flex items-center gap-1 text-xs text-purple-700 bg-purple-50 dark:bg-purple-900/20 dark:text-purple-400 px-2 py-1 rounded-full w-fit"><RotateCcw size={12}/> Refunded</span>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        {(tx.status === 'Failed' || (tx.status === 'Pending' && tx.category === 'Payout')) ? (
                            <button 
                                onClick={() => handleActionClick(tx)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium rounded transition"
                            >
                                <RotateCcw size={12} /> {tx.status === 'Pending' ? 'Process / Resolve' : 'Retry / Refund'}
                            </button>
                        ) : (
                            <button 
                                onClick={() => handleActionClick(tx)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium rounded transition"
                            >
                                <FileText size={12} /> Details
                            </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Detail Modal (Success/General) */}
      {detailModalOpen && selectedTx && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDetailModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        Transaction Details
                    </h3>
                    <button onClick={() => setDetailModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex justify-center mb-4">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                            selectedTx.status === 'Completed'
                                ? 'bg-green-100 text-green-600'
                                : selectedTx.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-600'
                                : 'bg-purple-100 text-purple-600'
                        }`}>
                            {selectedTx.status === 'Pending' ? <Clock size={32} /> : selectedTx.status === 'Refunded' ? <RotateCcw size={32} /> : <CheckCircle2 size={32} />}
                        </div>
                    </div>
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedTx.amount > 0 ? '+' : ''}{selectedTx.amount.toLocaleString('id-ID')}</h2>
                        <p className="text-slate-500 text-sm">{selectedTx.status} • {selectedTx.date}</p>
                    </div>

                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                            <span className="text-slate-500">Transaction ID</span>
                            <span className="font-mono text-slate-900 dark:text-white">{selectedTx.id}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                            <span className="text-slate-500">Gateway Ref</span>
                            <span className="font-mono text-slate-900 dark:text-white">{selectedTx.refId}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                            <span className="text-slate-500">Gateway Fee</span>
                            <span className="text-slate-900 dark:text-white">Rp {selectedTx.fee.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                            <span className="text-slate-500">Net Amount</span>
                            <span className="font-bold text-slate-900 dark:text-white">Rp {Math.abs(selectedTx.net).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between py-2">
                            <span className="text-slate-500">Tenant</span>
                            <span className="text-slate-900 dark:text-white">{selectedTx.tenant}</span>
                        </div>
                        {selectedTx.resolutionNote && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs text-slate-600 dark:text-slate-300 border border-gray-100 dark:border-slate-700">
                                <span className="font-semibold block mb-0.5">Resolution Note:</span>
                                {selectedTx.resolutionNote}
                            </div>
                        )}
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setDetailModalOpen(false)} className="w-full px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-medium hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg transition">Close</button>
                </div>
            </div>
        </div>
      )}

      {/* Refund/Retry Modal (Failed) */}
      {refundModalOpen && selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setRefundModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <RotateCcw className="text-orange-500" size={20} /> Resolve Transaction
                    </h3>
                </div>
                <div className="p-6 space-y-4">
                    <div className={`${selectedTx.status === 'Failed' ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/50' : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-100 dark:border-yellow-900/50'} p-3 rounded-lg text-sm border`}>
                        <p className={`${selectedTx.status === 'Failed' ? 'text-red-800 dark:text-red-300' : 'text-yellow-800 dark:text-yellow-300'} font-bold mb-1`}>
                            {selectedTx.status === 'Failed' ? 'Transaction Failed' : 'Pending Payout Request'}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                            {selectedTx.status === 'Failed'
                                ? `Error: ${selectedTx.errorMsg || 'Unknown Gateway Error'}`
                                : 'Choose whether to mark settled manually, keep retrying, or refund back to tenant wallet.'}
                        </p>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg text-sm">
                        <p className="text-slate-500">Transaction ID: <span className="font-mono text-slate-900 dark:text-white">{selectedTx.id}</span></p>
                        <p className="text-slate-500">Tenant: <span className="font-semibold text-slate-900 dark:text-white">{selectedTx.tenant}</span></p>
                        <p className="text-slate-500">Amount: <span className="font-bold text-slate-900 dark:text-white">{selectedTx.amount.toLocaleString('id-ID')}</span></p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Action Required</label>
                        <select
                            value={resolutionAction}
                            onChange={(e) => setResolutionAction(e.target.value as 'retry' | 'refund' | 'manual')}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                            <option value="retry">Retry Auto-Payout (System Retry)</option>
                            <option value="refund">Refund Balance to Tenant Wallet</option>
                            <option value="manual">Mark as Manually Settled</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Reason / Note</label>
                        <textarea 
                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white h-24"
                            placeholder="e.g., Bank service was down, retrying now..."
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                        ></textarea>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setRefundModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button 
                        onClick={processRefund} 
                        className="px-4 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition"
                    >
                        Execute Action
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};