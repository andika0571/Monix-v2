import React, { useState } from 'react';
import { Search, Plus, MessageSquare, CheckCircle2, Clock, X, Send } from 'lucide-react';
import { useFeedback } from '../components/FeedbackProvider';
import { UnifiedTicket, useAppData } from '../context/AppDataContext';

export const Support: React.FC = () => {
  const { toast } = useFeedback();
  const { activeTenantTickets: tickets, createTicket, replyToTicket } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [viewingTicketId, setViewingTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [newTicket, setNewTicket] = useState<{
    subject: string;
    priority: UnifiedTicket['priority'];
    description: string;
  }>({ subject: '', priority: 'Medium', description: '' });

  const viewingTicket = viewingTicketId ? tickets.find((t) => t.id === viewingTicketId) || null : null;

  const filteredTickets = tickets.filter((ticket) => {
    const q = searchTerm.trim().toLowerCase();
    return !q || ticket.subject.toLowerCase().includes(q) || ticket.id.toLowerCase().includes(q);
  });

  const openCount = tickets.filter((t) => t.status !== 'Closed').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Closed').length;

  const handleSubmitTicket = () => {
    if (!newTicket.subject.trim() || !newTicket.description.trim()) {
      toast('Please enter both subject and description.', 'warning');
      return;
    }
    const created = createTicket({
      subject: newTicket.subject,
      priority: newTicket.priority,
      description: newTicket.description,
    });
    setNewTicket({ subject: '', priority: 'Medium', description: '' });
    setIsNewTicketOpen(false);
    toast(`Support ticket #${created.id} submitted.`, 'success');
  };

  const handleSendReply = () => {
    if (!viewingTicket || !replyText.trim()) return;
    replyToTicket(viewingTicket.id, 'tenant', replyText.trim());
    setReplyText('');
    toast(`Reply sent on #${viewingTicket.id}.`, 'success');
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Help & Support</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Contact the Master Administrator for technical issues.</p>
        </div>
        <button 
            onClick={() => setIsNewTicketOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition"
        >
          <Plus size={18} />
          Create New Ticket
        </button>
      </div>

      {/* Ticket Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Open Tickets</p>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{openCount}</h3>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                    <Clock size={24} />
                </div>
           </div>
           <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Resolved</p>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{resolvedCount}</h3>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">
                    <CheckCircle2 size={24} />
                </div>
           </div>
      </div>

      {/* Ticket List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h3 className="font-bold text-slate-800 dark:text-white">My Tickets</h3>
            <div className="relative w-full sm:w-auto">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search subject..."
                  className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
            </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">ID</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Subject</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Last Reply</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Date</th>
                <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No tickets match your search.
                  </td>
                </tr>
              ) : filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                  <td className="px-6 py-4 text-sm font-mono text-brand-600 dark:text-brand-400">#{ticket.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">
                      {ticket.subject}
                      {ticket.priority === 'High' && <span className="ml-2 text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">HIGH</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        ticket.status === 'Open' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        ticket.status === 'Closed' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                        {ticket.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{ticket.lastReply}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{ticket.created}</td>
                  <td className="px-6 py-4">
                     <button onClick={() => { setViewingTicketId(ticket.id); setReplyText(''); }} className="text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 font-medium">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Ticket Modal */}
      {viewingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewingTicketId(null)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800 shrink-0">
                    <div>
                        <span className="text-xs font-mono text-brand-600 dark:text-brand-400">#{viewingTicket.id}</span>
                        <h3 className="font-bold text-slate-800 dark:text-white">{viewingTicket.subject}</h3>
                    </div>
                    <button onClick={() => setViewingTicketId(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto flex-1">
                    <div className="flex items-center gap-3 text-xs">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">Priority: {viewingTicket.priority}</span>
                        <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium">Status: {viewingTicket.status}</span>
                        <span className="text-slate-500">{viewingTicket.created}</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-gray-100 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300">
                        {viewingTicket.description || 'No description provided.'}
                    </div>
                    {viewingTicket.messages.length > 0 && (
                      <div className="space-y-3 pt-2">
                        {viewingTicket.messages.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.sender === 'tenant' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-3 rounded-xl text-sm ${
                              msg.sender === 'tenant'
                                ? 'bg-brand-600 text-white rounded-tr-none'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-none'
                            }`}>
                              <p>{msg.text}</p>
                              <div className={`text-[10px] mt-1 ${msg.sender === 'tenant' ? 'text-blue-100 text-right' : 'text-slate-500 dark:text-slate-400'}`}>
                                {msg.sender === 'admin' ? 'Admin' : 'You'} • {msg.time}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
                {viewingTicket.status !== 'Closed' && (
                  <div className="px-6 py-3 border-t border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex gap-2 shrink-0">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                      placeholder="Write a reply..."
                      className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={handleSendReply}
                      disabled={!replyText.trim()}
                      className="px-3 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition disabled:opacity-50"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                )}
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end bg-gray-50 dark:bg-slate-800 shrink-0">
                    <button onClick={() => setViewingTicketId(null)} className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition">Close</button>
                </div>
            </div>
        </div>
      )}

       {/* Create Ticket Modal */}
       {isNewTicketOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsNewTicketOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <MessageSquare className="text-brand-600 dark:text-brand-400" size={20} /> New Support Ticket
                    </h3>
                    <button onClick={() => setIsNewTicketOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                        <input
                          type="text"
                          value={newTicket.subject}
                          onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                          placeholder="Briefly describe the issue..."
                          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
                         <select
                           value={newTicket.priority}
                           onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value as 'Low' | 'Medium' | 'High' })}
                           className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                         >
                             <option value="Low">Low - General Inquiry</option>
                             <option value="Medium">Medium - Minor Issue</option>
                             <option value="High">High - System Down / Critical</option>
                         </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                        <textarea 
                            value={newTicket.description}
                            onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white h-32"
                            placeholder="Please provide details about the problem..."
                        ></textarea>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsNewTicketOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button onClick={handleSubmitTicket} className="px-4 py-2 bg-brand-600 text-white font-medium hover:bg-brand-700 rounded-lg transition flex items-center gap-2">
                        <Send size={16} /> Submit Ticket
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};