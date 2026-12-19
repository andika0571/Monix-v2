import React, { useState } from 'react';
import { Search, Filter, MessageSquare, AlertCircle, Clock, X, Send } from 'lucide-react';
import { useFeedback } from '../components/FeedbackProvider';
import { UnifiedTicket, useAppData } from '../context/AppDataContext';

export const MasterSupport: React.FC = () => {
  const { toast } = useFeedback();
  const { tickets: ticketList, replyToTicket, updateTicketStatus } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'In Progress' | 'Closed'>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const selectedTicket = selectedTicketId ? ticketList.find((t) => t.id === selectedTicketId) || null : null;
  const [selectedStatus, setSelectedStatus] = useState<UnifiedTicket['status']>('Open');
  const [replyText, setReplyText] = useState('');

  const filteredTickets = ticketList.filter((ticket) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
          !q ||
          ticket.id.toLowerCase().includes(q) ||
          ticket.tenant.toLowerCase().includes(q) ||
          ticket.subject.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
      return matchesSearch && matchesStatus;
  });

  const highPriorityCount = ticketList.filter((t) => t.priority === 'High' && t.status !== 'Closed').length;
  const openCount = ticketList.filter((t) => t.status === 'Open').length;

  const openTicketModal = (ticket: UnifiedTicket) => {
      setSelectedTicketId(ticket.id);
      setSelectedStatus(ticket.status);
      setReplyText('');
  };

  const handleStatusChange = (nextStatus: UnifiedTicket['status']) => {
      setSelectedStatus(nextStatus);
      if (!selectedTicket) return;
      updateTicketStatus(selectedTicket.id, nextStatus);
      toast(`Ticket #${selectedTicket.id} status changed to ${nextStatus} (synced with Client).`, 'info');
  };

  const handleReplySubmit = () => {
    if (!selectedTicket || !replyText.trim()) return;
    replyToTicket(selectedTicket.id, 'admin', replyText.trim(), selectedStatus);
    setReplyText('');
    toast(`Reply sent to #${selectedTicket.id} (synced with Client).`, 'success');
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Support Tickets</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Helpdesk & Tenant Issue Tracking.</p>
        </div>
        <div className="flex gap-2">
             <div className="flex items-center gap-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm font-medium">
                <AlertCircle size={16} /> {highPriorityCount} High Priority
             </div>
             <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium">
                <Clock size={16} /> {openCount} Open
             </div>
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
            placeholder="Search tickets..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
                    statusFilter !== 'All'
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
            >
                <Filter size={18} />
                {statusFilter === 'All' ? 'Filter Status' : `Status: ${statusFilter}`}
            </button>
            {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-20 py-1">
                    {(['All', 'Open', 'In Progress', 'Closed'] as const).map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => {
                                setStatusFilter(st);
                                setIsFilterOpen(false);
                            }}
                            className={`w-full text-left px-3 py-1.5 text-sm transition ${
                                statusFilter === st
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                        >
                            {st === 'All' ? 'All Statuses' : st}
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Ticket List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Ticket ID</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Tenant</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Subject</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Priority</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Created</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No support tickets match your search or filter.
                  </td>
                </tr>
              ) : filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                  <td className="px-6 py-4 text-sm font-mono text-indigo-600 dark:text-indigo-400 font-medium">#{ticket.id}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 dark:text-white font-medium">{ticket.tenant}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {ticket.subject}
                    <div className="text-xs text-slate-400 mt-0.5">Last reply by: {ticket.lastReply}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold ${
                        ticket.priority === 'High' ? 'text-red-600 dark:text-red-400' :
                        ticket.priority === 'Medium' ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-green-600 dark:text-green-400'
                    }`}>
                        {ticket.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        ticket.status === 'Open' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                        ticket.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                        {ticket.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{ticket.created}</td>
                  <td className="px-6 py-4">
                    <button 
                        onClick={() => openTicketModal(ticket)}
                        className="flex items-center gap-2 px-3 py-1.5 border border-indigo-200 dark:border-indigo-900 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-sm font-medium transition"
                    >
                        <MessageSquare size={14} /> Reply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reply Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedTicketId(null)}></div>
             <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[85vh]">
                
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                {selectedTicket.subject}
                            </h3>
                            <span className="text-xs px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-mono">#{selectedTicket.id}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Reported by {selectedTicket.tenant} • {selectedTicket.created}</p>
                    </div>
                    <button onClick={() => setSelectedTicketId(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>

                {/* Messages Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
                    {/* Original Issue */}
                    <div className="flex justify-start">
                         <div className="max-w-[85%]">
                            <div className="p-4 bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900/30 rounded-xl rounded-tl-none shadow-sm">
                                <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-1 flex items-center gap-1"><AlertCircle size={12}/> Initial Report</p>
                                <p className="text-sm text-slate-700 dark:text-slate-200">{selectedTicket.description}</p>
                            </div>
                         </div>
                    </div>
                    
                    {/* Thread */}
                    {selectedTicket.messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[85%] p-3 rounded-xl text-sm ${
                                msg.sender === 'admin' 
                                ? 'bg-indigo-600 text-white rounded-tr-none' 
                                : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-none shadow-sm'
                             }`}>
                                <p>{msg.text}</p>
                                <div className={`text-[10px] mt-1 flex justify-end items-center gap-1 ${msg.sender === 'admin' ? 'text-indigo-200' : 'text-slate-400'}`}>
                                    {msg.time}
                                </div>
                             </div>
                        </div>
                    ))}
                </div>

                {/* Reply Input */}
                <div className="p-4 border-t border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800">
                    <div className="relative">
                        <textarea 
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleReplySubmit();
                                }
                            }}
                            className="w-full pl-4 pr-12 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white resize-none"
                            placeholder="Type your reply to the tenant..."
                            rows={2}
                        ></textarea>
                        <button 
                            onClick={handleReplySubmit}
                            disabled={!replyText.trim()}
                            className="absolute right-2 bottom-2.5 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                    <div className="flex justify-between items-center mt-2 px-1">
                        <span className="text-xs text-slate-400">Press Enter to send</span>
                        <select
                            value={selectedStatus}
                            onChange={(e) => handleStatusChange(e.target.value as UnifiedTicket['status'])}
                            className="text-xs border border-gray-200 dark:border-slate-600 rounded px-2 py-1 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 focus:outline-none"
                        >
                            <option value="Open">Status: Open</option>
                            <option value="In Progress">Status: In Progress</option>
                            <option value="Closed">Status: Closed</option>
                        </select>
                    </div>
                </div>
             </div>
        </div>
      )}
    </div>
  );
};