import React, { useState, useEffect } from 'react';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Clock, Search, Filter, X, Banknote, Landmark } from 'lucide-react';
import { useFeedback } from '../components/FeedbackProvider';
import { useAppData } from '../context/AppDataContext';

interface WalletProps {
  onNavigateToPayouts?: () => void;
}

export const Wallet: React.FC<WalletProps> = ({ onNavigateToPayouts }) => {
  const { toast } = useFeedback();
  const {
    activeTenantTransactions: transactions,
    availableBalance,
    pendingBalance,
    bankAccounts,
    requestWithdrawal,
  } = useAppData();

  const [txSearch, setTxSearch] = useState('');
  const [txStatusFilter, setTxStatusFilter] = useState<'All' | 'Completed' | 'Pending' | 'Failed' | 'Refunded'>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [calcFee, setCalcFee] = useState(0);
  const [calcNet, setCalcNet] = useState(0);

  const [selectedBankId, setSelectedBankId] = useState<string>(String(bankAccounts[0]?.id ?? ''));

  useEffect(() => {
    if (!bankAccounts.some((b) => String(b.id) === selectedBankId)) {
      setSelectedBankId(String(bankAccounts[0]?.id ?? ''));
    }
  }, [bankAccounts, selectedBankId]);

  const totalBalance = availableBalance + pendingBalance;

  // Fee Calculation Logic
  // Rule: < 1 Juta = Flat 10k. >= 1 Juta = 2.5%
  useEffect(() => {
      const amount = parseFloat(withdrawalAmount) || 0;
      let fee = 0;
      if (amount > 0) {
          if (amount < 1000000) {
              fee = 10000; // Flat Fee Rp 10.000 for under 1 Mio
          } else {
              fee = amount * 0.025; // 2.5% for 1 Mio and above
          }
      }
      setCalcFee(fee);
      setCalcNet(amount - fee);
  }, [withdrawalAmount]);

  const filteredTransactions = transactions.filter((tx) => {
    const q = txSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tx.id.toLowerCase().includes(q) ||
      tx.description.toLowerCase().includes(q) ||
      tx.source.toLowerCase().includes(q) ||
      tx.user.toLowerCase().includes(q);
    const matchesStatus = txStatusFilter === 'All' || tx.status === txStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmitWithdrawal = () => {
    const amount = parseFloat(withdrawalAmount) || 0;
    if (amount < 50000) {
      toast('Minimum withdrawal amount is Rp 50.000.', 'warning');
      return;
    }
    if (amount > availableBalance) {
      toast('Insufficient available balance for this withdrawal.', 'warning');
      return;
    }
    const targetBank = bankAccounts.find((b) => String(b.id) === selectedBankId) || bankAccounts[0];
    if (!targetBank) {
      toast('Please configure a payout bank account first.', 'warning');
      return;
    }

    requestWithdrawal({
      amount,
      bankName: targetBank.bank,
      accountHolder: targetBank.holder,
    });
    setWithdrawalAmount('');
    setIsWithdrawOpen(false);
    toast(`Withdrawal request of Rp ${amount.toLocaleString()} submitted (synced with Master Finance).`, 'success');
  };

  return (
    <div className="space-y-6 relative">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Financial Wallet</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your revenue and request withdrawals.</p>
        </div>
      </div>

      {/* Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 dark:bg-slate-800 rounded-xl p-8 text-white relative overflow-hidden shadow-xl border border-transparent dark:border-slate-700">
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <WalletIcon size={120} />
            </div>
            <p className="text-slate-400 font-medium mb-1">Total Balance</p>
            <h2 className="text-4xl font-bold tracking-tight mb-6">Rp {totalBalance.toLocaleString()}</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide">Available</p>
                    <p className="text-xl font-semibold text-emerald-400">Rp {availableBalance.toLocaleString()}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide">Pending</p>
                    <p className="text-xl font-semibold text-yellow-400">Rp {pendingBalance.toLocaleString()}</p>
                </div>
            </div>

            <button 
                onClick={() => setIsWithdrawOpen(true)}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white font-medium py-3 rounded-lg transition shadow-lg shadow-brand-900/50"
            >
                Request Withdrawal
            </button>
            <p className="text-xs text-center text-slate-500 mt-3">Min. Withdrawal Rp 50.000 • Fee applies</p>
        </div>

        {/* Quick Info - Updated Rules */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col justify-center transition-colors">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Withdrawal Rules</h3>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div>
                    <span>Processing time: 1-3 business days.</span>
                </li>
                <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div>
                    <span>Bank Support: BCA, BRI, BNI, Mandiri.</span>
                </li>
                <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div>
                    <span><strong>Fee (Under 1 Juta):</strong> Flat Rp 10.000.</span>
                </li>
                <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div>
                    <span><strong>Fee (Above 1 Juta):</strong> 2.5% of total amount.</span>
                </li>
            </ul>
        </div>
      </div>

      {/* History */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h3 className="font-bold text-slate-800 dark:text-white">Transaction History</h3>
            <div className="flex gap-2 w-full sm:w-auto relative">
                <div className="relative flex-1 sm:flex-none">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder="Search Tx ID..."
                      className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white w-full focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                </div>
                <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen((prev) => !prev)}
                      title={`Filter Status: ${txStatusFilter}`}
                      className={`p-1.5 border rounded-lg transition flex items-center gap-1.5 ${
                        txStatusFilter !== 'All'
                          ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                          : 'border-gray-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                        <Filter size={18} />
                        {txStatusFilter !== 'All' && <span className="text-xs font-medium pr-1">{txStatusFilter}</span>}
                    </button>
                    {isFilterOpen && (
                      <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-20 py-1">
                        {(['All', 'Completed', 'Pending', 'Failed', 'Refunded'] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => {
                              setTxStatusFilter(status);
                              setIsFilterOpen(false);
                            }}
                            className={`w-full text-left px-3 py-1.5 text-sm transition ${
                              txStatusFilter === status
                                ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 font-medium'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50">
                    <tr>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Tx ID</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Date</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Description</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Source / User</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Amount</th>
                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {filteredTransactions.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                No transactions match your search or filter.
                            </td>
                        </tr>
                    ) : filteredTransactions.map(tx => (
                        <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                            <td className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-slate-400">{tx.id}</td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{tx.date}</td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                {tx.type === 'Credit' ? 
                                    <div className="p-1 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 rounded"><ArrowDownLeft size={14} /></div> : 
                                    <div className="p-1 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded"><ArrowUpRight size={14} /></div>
                                }
                                {tx.description}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                                <p className="font-medium text-slate-900 dark:text-white">{tx.source}</p>
                                <p className="text-xs text-slate-500">{tx.user}</p>
                            </td>
                            <td className={`px-6 py-4 text-sm font-bold ${tx.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                {tx.amount > 0 ? '+' : ''}Rp {Math.abs(tx.amount).toLocaleString()}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                    tx.status === 'Completed' 
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                    : tx.status === 'Pending' 
                                        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' 
                                        : tx.status === 'Refunded'
                                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                }`}>
                                    {tx.status === 'Pending' && <Clock size={12} />}
                                    {tx.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

       {/* Withdrawal Request Modal */}
       {isWithdrawOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsWithdrawOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Banknote className="text-brand-600 dark:text-brand-400" size={20} /> Request Withdrawal
                    </h3>
                    <button onClick={() => setIsWithdrawOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="bg-brand-50 dark:bg-brand-900/20 p-3 rounded-lg border border-brand-100 dark:border-brand-900/50 text-center">
                        <p className="text-xs text-brand-600 dark:text-brand-400 uppercase font-semibold">Withdrawable Balance</p>
                        <p className="text-2xl font-bold text-brand-700 dark:text-brand-300">Rp {availableBalance.toLocaleString()}</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Withdrawal Amount</label>
                        <input 
                            type="number" 
                            placeholder="Min Rp 50.000" 
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            value={withdrawalAmount}
                            onChange={(e) => setWithdrawalAmount(e.target.value)}
                        />
                    </div>

                    {/* Real-time Calculation Display */}
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-sm space-y-2 border border-slate-100 dark:border-slate-700">
                        <div className="flex justify-between text-slate-600 dark:text-slate-400">
                            <span>Requested Amount</span>
                            <span>Rp {parseInt(withdrawalAmount || '0').toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-red-600 dark:text-red-400">
                            <span>Platform Fee</span>
                            <span>- Rp {calcFee.toLocaleString()}</span>
                        </div>
                        <div className="border-t border-slate-200 dark:border-slate-600 pt-2 flex justify-between font-bold text-slate-900 dark:text-white">
                            <span>Net Received</span>
                            <span>Rp {calcNet > 0 ? calcNet.toLocaleString() : 0}</span>
                        </div>
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Destination Bank</label>
                         {bankAccounts.length > 0 ? (
                             <select
                                 value={selectedBankId}
                                 onChange={(e) => setSelectedBankId(e.target.value)}
                                 className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                             >
                                 {bankAccounts.map(acc => (
                                     <option key={acc.id} value={acc.id}>
                                         {acc.bank} - {acc.number} ({acc.holder})
                                     </option>
                                 ))}
                             </select>
                         ) : (
                             <div className="p-3 bg-red-50 dark:bg-red-900/20 text-sm text-red-700 dark:text-red-300 rounded-lg border border-red-100 dark:border-red-900/50">
                                 No bank accounts configured. Please add one in Account Settings first.
                             </div>
                         )}
                         <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                             <Landmark size={12} /> Manage accounts in{' '}
                             <button
                                 type="button"
                                 onClick={() => {
                                     setIsWithdrawOpen(false);
                                     onNavigateToPayouts?.();
                                 }}
                                 className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                             >
                                 Settings &gt; Payout Accounts
                             </button>
                         </p>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsWithdrawOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button 
                        disabled={!withdrawalAmount || bankAccounts.length === 0 || calcNet <= 0}
                        onClick={handleSubmitWithdrawal} 
                        className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Submit Request
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};