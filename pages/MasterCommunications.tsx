import React, { useState } from 'react';
import { Mail, MessageCircle, Send, Users, History, Inbox, Megaphone, Search, Paperclip, Phone, MoreVertical, CheckCheck, Plus, X } from 'lucide-react';
import { MOCK_TENANTS } from '../constants';
import { useFeedback } from '../components/FeedbackProvider';

interface MasterCommunicationsProps {
    channel: 'email' | 'whatsapp';
}

interface ChatMessage {
    sender: 'user' | 'me';
    text: string;
    time: string;
}

interface ChatThread {
    id: number;
    user: string;
    platform: 'whatsapp' | 'email';
    lastMessage: string;
    time: string;
    unread: number;
    avatar: string;
    color: string;
    history: ChatMessage[];
}

interface BroadcastEntry {
    id: number;
    channel: 'email' | 'whatsapp';
    title: string;
    audience: string;
    recipients: number;
    time: string;
}

// Mock Data for Inbox
const INITIAL_CHATS: ChatThread[] = [
  { 
    id: 1, 
    user: 'Budi Santoso (CyberNet)', 
    platform: 'whatsapp', 
    lastMessage: 'Siang min, mau tanya soal invoice bulan ini kok belum masuk ya?', 
    time: '10:30', 
    unread: 2,
    avatar: 'BS',
    color: 'bg-green-100 text-green-600',
    history: [
        { sender: 'user', text: 'Halo min', time: '10:28' },
        { sender: 'user', text: 'Siang min, mau tanya soal invoice bulan ini kok belum masuk ya?', time: '10:30' }
    ]
  },
  { 
    id: 2, 
    user: 'support@desaconnect.com', 
    platform: 'email', 
    lastMessage: 'Re: Maintenance Notification - Server Upgrade', 
    time: '09:15', 
    unread: 1,
    avatar: 'DC',
    color: 'bg-indigo-100 text-indigo-600',
    history: [
        { sender: 'me', text: 'Dear Tenant, we will have maintenance tomorrow.', time: 'Yesterday' },
        { sender: 'user', text: 'Oke min, kira-kira down berapa lama ya?', time: '09:15' }
    ]
  },
  { 
    id: 3, 
    user: 'Warkop WiFi Owner', 
    platform: 'whatsapp', 
    lastMessage: 'Sudah saya transfer ya min, tolong dicek.', 
    time: 'Yesterday', 
    unread: 0,
    avatar: 'WW',
    color: 'bg-orange-100 text-orange-600',
    history: [
        { sender: 'user', text: 'Sudah saya transfer ya min, tolong dicek.', time: 'Yesterday' },
        { sender: 'me', text: 'Baik kak, segera kami proses.', time: 'Yesterday' }
    ]
  },
];

const INITIAL_BROADCAST_HISTORY: BroadcastEntry[] = [
    { id: 1, channel: 'whatsapp', title: 'Maintenance Notice', audience: 'All Active Tenants', recipients: 1240, time: '2 days ago' },
    { id: 2, channel: 'whatsapp', title: 'Payment Gateway Update', audience: 'Premium Plan Users Only', recipients: 420, time: '5 days ago' },
    { id: 3, channel: 'email', title: 'Monthly Invoice Summary', audience: 'All Active Tenants', recipients: 1150, time: '1 week ago' },
    { id: 4, channel: 'email', title: 'Maintenance Notice', audience: 'All Active Tenants', recipients: 1240, time: '2 days ago' },
];

const getInitials = (label: string) => {
    const clean = label.trim().replace(/[^a-zA-Z0-9\s]/g, '');
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (clean.slice(0, 2) || 'TN').toUpperCase();
};

export const MasterCommunications: React.FC<MasterCommunicationsProps> = ({ channel }) => {
  const { toast } = useFeedback();
  const [viewMode, setViewMode] = useState<'inbox' | 'broadcast'>('inbox');
  const [isNewMsgModalOpen, setIsNewMsgModalOpen] = useState(false);
  
  // Inbox State
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  // New Message Modal State
  const [newMsgTenantId, setNewMsgTenantId] = useState('');
  const [newMsgContact, setNewMsgContact] = useState('');

  // Broadcast State
  const [broadcastAudience, setBroadcastAudience] = useState('All Active Tenants');
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastHistory, setBroadcastHistory] = useState<BroadcastEntry[]>(INITIAL_BROADCAST_HISTORY);

  // Filter chats by channel and search term
  const filteredChats = chats.filter((chat) => {
      const matchesChannel = chat.platform === channel;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
          !q ||
          chat.user.toLowerCase().includes(q) ||
          chat.lastMessage.toLowerCase().includes(q);
      return matchesChannel && matchesSearch;
  });

  const channelBroadcasts = broadcastHistory.filter((b) => b.channel === channel);
  const activeChat = filteredChats.find(c => c.id === selectedChatId);

  const Title = channel === 'email' ? 'Email Manager' : 'WhatsApp Center';
  const Icon = channel === 'email' ? Mail : MessageCircle;

  const handleSelectChat = (chatId: number) => {
      setSelectedChatId(chatId);
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)));
  };

  const handleSendReply = () => {
      if (!activeChat || !replyText.trim()) return;
      const messageText = replyText.trim();
      setChats((prev) =>
          prev.map((c) =>
              c.id === activeChat.id
                  ? {
                        ...c,
                        lastMessage: messageText,
                        time: 'Now',
                        unread: 0,
                        history: [...c.history, { sender: 'me', text: messageText, time: 'Now' }],
                    }
                  : c
          )
      );
      setReplyText('');
  };

  const handleTenantSelect = (tenantId: string) => {
      setNewMsgTenantId(tenantId);
      const found = MOCK_TENANTS.find((t) => t.id === tenantId);
      if (found) {
          setNewMsgContact(channel === 'email' ? found.email : found.phone);
      } else {
          setNewMsgContact('');
      }
  };

  const handleStartNewMessage = () => {
      const tenant = MOCK_TENANTS.find((t) => t.id === newMsgTenantId);
      const contact = newMsgContact.trim();
      if (!tenant && !contact) {
          toast('Please select a tenant or enter contact details.', 'warning');
          return;
      }

      const displayName = tenant
          ? channel === 'email'
              ? `${tenant.email}`
              : `${tenant.owner} (${tenant.name})`
          : contact;

      const existing = chats.find(
          (c) => c.platform === channel && c.user.toLowerCase() === displayName.toLowerCase()
      );
      if (existing) {
          setSelectedChatId(existing.id);
      } else {
          const newThread: ChatThread = {
              id: Date.now(),
              user: displayName,
              platform: channel,
              lastMessage: 'New conversation started',
              time: 'Now',
              unread: 0,
              avatar: getInitials(tenant ? tenant.name : displayName),
              color: channel === 'email' ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600',
              history: [],
          };
          setChats((prev) => [newThread, ...prev]);
          setSelectedChatId(newThread.id);
      }

      setNewMsgTenantId('');
      setNewMsgContact('');
      setIsNewMsgModalOpen(false);
      setViewMode('inbox');
      toast(`Ready to message ${displayName}.`, 'success');
  };

  const handleSendBroadcast = () => {
      if (channel === 'email' && !broadcastSubject.trim()) {
          toast('Please enter an email subject line.', 'warning');
          return;
      }
      if (!broadcastBody.trim()) {
          toast('Please write a message body before sending.', 'warning');
          return;
      }

      const recipientCount =
          broadcastAudience === 'All Active Tenants'
              ? 1150
              : broadcastAudience === 'Premium Plan Users Only'
              ? 420
              : broadcastAudience === 'Suspended Users'
              ? 38
              : 1;

      const entry: BroadcastEntry = {
          id: Date.now(),
          channel,
          title: channel === 'email' ? broadcastSubject.trim() : broadcastBody.trim().slice(0, 36) + (broadcastBody.trim().length > 36 ? '...' : ''),
          audience: broadcastAudience,
          recipients: recipientCount,
          time: 'Just now',
      };

      setBroadcastHistory((prev) => [entry, ...prev]);
      setBroadcastSubject('');
      setBroadcastBody('');
      toast(`Broadcast queued for ${recipientCount.toLocaleString()} recipients (simulated).`, 'success');
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col relative">
      {/* Top Header & Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${channel === 'email' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
              <Icon size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{Title}</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage {channel} inbox and broadcasts.</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-1 rounded-lg border border-gray-200 dark:border-slate-700 inline-flex">
            <button 
                onClick={() => setViewMode('inbox')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    viewMode === 'inbox' 
                    ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
            >
                <Inbox size={16} /> Inbox
            </button>
            <button 
                onClick={() => setViewMode('broadcast')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    viewMode === 'broadcast' 
                    ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
            >
                <Megaphone size={16} /> Broadcast
            </button>
        </div>
      </div>

      {/* CONTENT AREA */}
      {viewMode === 'inbox' ? (
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex">
            {/* Chat Sidebar */}
            <div className="w-full md:w-1/3 lg:w-80 border-r border-gray-100 dark:border-slate-700 flex flex-col">
                <div className="p-4 border-b border-gray-100 dark:border-slate-700 space-y-3">
                    <button 
                        onClick={() => setIsNewMsgModalOpen(true)}
                        className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-white font-medium transition ${channel === 'email' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        <Plus size={18} /> New {channel === 'email' ? 'Email' : 'Chat'}
                    </button>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search messages..." 
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {filteredChats.length > 0 ? filteredChats.map(chat => (
                        <div 
                            key={chat.id}
                            onClick={() => handleSelectChat(chat.id)}
                            className={`p-4 border-b border-gray-50 dark:border-slate-700/50 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition ${selectedChatId === chat.id ? 'bg-slate-50 dark:bg-slate-700/50' : ''}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${chat.color}`}>
                                        {chat.avatar}
                                    </div>
                                    <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">{chat.user}</span>
                                </div>
                                <span className="text-xs text-slate-400 shrink-0">{chat.time}</span>
                            </div>
                            <div className="flex justify-between items-center pl-10">
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px]">{chat.lastMessage}</p>
                                <div className="flex gap-2 shrink-0">
                                    {chat.unread > 0 && (
                                        <span className="w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full">{chat.unread}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="p-8 text-center text-slate-400 text-sm">
                            No messages found.
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Main Area */}
            <div className="flex-1 flex flex-col bg-slate-50/50 dark:bg-slate-900/50">
                {activeChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${activeChat.color}`}>
                                    {activeChat.avatar}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white">{activeChat.user}</h3>
                                    <div className="flex items-center gap-1.5">
                                        {activeChat.platform === 'whatsapp' ? (
                                            <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400"><MessageCircle size={12}/> WhatsApp</span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400"><Mail size={12}/> Email</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={() => toast('Call simulation not available in preview.', 'info')} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><Phone size={18} /></button>
                                <button type="button" className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><MoreVertical size={18} /></button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-6 overflow-y-auto space-y-4">
                            {activeChat.history.length === 0 ? (
                                <p className="text-center text-sm text-slate-400 py-8">No messages yet. Say hello below!</p>
                            ) : activeChat.history.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] p-3 rounded-xl text-sm ${
                                        msg.sender === 'me' 
                                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                                        : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-none shadow-sm'
                                    }`}>
                                        <p>{msg.text}</p>
                                        <div className={`text-[10px] mt-1 flex justify-end items-center gap-1 ${msg.sender === 'me' ? 'text-indigo-200' : 'text-slate-400'}`}>
                                            {msg.time}
                                            {msg.sender === 'me' && activeChat.platform === 'whatsapp' && <CheckCheck size={12} />}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700">
                            <div className="flex items-center gap-2">
                                <button type="button" className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"><Paperclip size={20} /></button>
                                <input 
                                    type="text" 
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendReply();
                                        }
                                    }}
                                    placeholder={`Reply via ${activeChat.platform === 'whatsapp' ? 'WhatsApp' : 'Email'}...`}
                                    className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                                />
                                <button
                                    type="button"
                                    onClick={handleSendReply}
                                    disabled={!replyText.trim()}
                                    className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        <Icon size={48} className="mb-4 opacity-20" />
                        <p>Select a conversation to start chatting</p>
                    </div>
                )}
            </div>
        </div>
      ) : (
        /* BROADCAST VIEW */
        <div className="flex flex-col lg:flex-row gap-6 h-full overflow-y-auto pb-6">
            <div className="lg:w-2/3 space-y-6">
                <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 transition-colors border-t-4 ${channel === 'email' ? 'border-t-indigo-500' : 'border-t-green-500'}`}>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                        Compose {channel === 'email' ? 'Email' : 'WhatsApp Message'}
                    </h3>
                    
                    <form className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target Audience</label>
                            <select
                                value={broadcastAudience}
                                onChange={(e) => setBroadcastAudience(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                            >
                                <option>All Active Tenants</option>
                                <option>Premium Plan Users Only</option>
                                <option>Suspended Users</option>
                                <option>Specific Tenant (Select)</option>
                            </select>
                        </div>

                        {channel === 'email' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject Line</label>
                                <input
                                    type="text"
                                    value={broadcastSubject}
                                    onChange={(e) => setBroadcastSubject(e.target.value)}
                                    placeholder="e.g., Important System Maintenance"
                                    className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Message Body</label>
                            <textarea 
                                value={broadcastBody}
                                onChange={(e) => setBroadcastBody(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none h-48"
                                placeholder={channel === 'email' ? "Write your email content here..." : "Type your WhatsApp message here. Keep it concise."}
                            ></textarea>
                            {channel === 'whatsapp' && (
                                <p className="text-xs text-slate-500 mt-1">Note: Do not send promotional content to avoid number blocking.</p>
                            )}
                        </div>

                        <div className="pt-4 flex justify-end">
                            <button
                                type="button"
                                onClick={handleSendBroadcast}
                                className={`flex items-center gap-2 px-6 py-2.5 text-white font-medium rounded-lg transition shadow-lg ${
                                    channel === 'email' 
                                    ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20' 
                                    : 'bg-green-600 hover:bg-green-700 shadow-green-500/20'
                                }`}
                            >
                                <Send size={18} />
                                Send Broadcast
                            </button>
                        </div>
                    </form>
                </div>
            </div>
             {/* Right: History & Stats */}
             <div className="lg:w-1/3 space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 transition-colors">
                    <div className="flex items-center gap-2 mb-4 text-slate-800 dark:text-white">
                        <History size={20} />
                        <h3 className="font-bold">Recent History</h3>
                    </div>
                    <div className="space-y-4">
                        {channelBroadcasts.map((item) => (
                            <div key={item.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-gray-100 dark:border-slate-700">
                                <div className={`p-2 rounded-lg shrink-0 ${channel === 'whatsapp' ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                    {channel === 'whatsapp' ? <MessageCircle size={16} /> : <Mail size={16} />}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{item.title}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Sent to {item.recipients.toLocaleString()} users • {item.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg shadow-indigo-500/20 p-6 text-white">
                    <div className="flex items-center gap-2 mb-2">
                        <Users size={20} />
                        <h3 className="font-bold">Reach Potential</h3>
                    </div>
                    <p className="text-indigo-100 text-sm mb-4">Total verified {channel === 'email' ? 'email subscribers' : 'WhatsApp numbers'}.</p>
                    
                    <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-indigo-200">{channel === 'email' ? 'Emails' : 'Contacts'}</p>
                        <p className="text-xl font-bold">1,150</p>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* New Message Modal */}
      {isNewMsgModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsNewMsgModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        {channel === 'email' ? <Mail size={18}/> : <MessageCircle size={18}/>}
                        New {channel === 'email' ? 'Email' : 'WhatsApp Chat'}
                    </h3>
                    <button onClick={() => setIsNewMsgModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Tenant (Registered)</label>
                        <select
                            value={newMsgTenantId}
                            onChange={(e) => handleTenantSelect(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                            <option value="">-- Select Tenant --</option>
                            {MOCK_TENANTS.map(t => (
                                <option key={t.id} value={t.id}>{t.name} ({t.owner})</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 mt-1">Automatically fills contact info from database.</p>
                    </div>
                    
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200 dark:border-slate-700"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white dark:bg-slate-800 px-2 text-slate-500">Or Manual Input</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {channel === 'email' ? 'Destination Email' : 'Phone Number (with Country Code)'}
                        </label>
                        <input 
                            type={channel === 'email' ? 'email' : 'text'} 
                            value={newMsgContact}
                            onChange={(e) => setNewMsgContact(e.target.value)}
                            placeholder={channel === 'email' ? 'client@example.com' : '628123456789'}
                            className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
                        />
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsNewMsgModalOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button 
                        onClick={handleStartNewMessage} 
                        className={`px-4 py-2 text-white font-medium rounded-lg transition ${channel === 'email' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        Start {channel === 'email' ? 'Writing' : 'Chat'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};