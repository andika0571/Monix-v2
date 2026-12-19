import React, { useState } from 'react';
import { Mail, MessageCircle, Send, Search, Inbox, Plus, X } from 'lucide-react';
import { useFeedback } from '../components/FeedbackProvider';

interface TenantInboxProps {
    platformFilter?: 'whatsapp' | 'email';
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

const INITIAL_CHATS: ChatThread[] = [
  { 
    id: 1, 
    user: 'Pak RT 05', 
    platform: 'whatsapp', 
    lastMessage: 'Mas, internet di pos kamling mati lampu merah.', 
    time: '10:30', 
    unread: 1,
    avatar: 'RT',
    color: 'bg-green-100 text-green-600',
    history: [
        { sender: 'user', text: 'Mas, internet di pos kamling mati lampu merah.', time: '10:30' }
    ]
  },
  { 
    id: 2, 
    user: 'Asep Warnet', 
    platform: 'whatsapp', 
    lastMessage: 'Siap mas, sudah ditransfer via BCA ya.', 
    time: 'Yesterday', 
    unread: 0,
    avatar: 'AW',
    color: 'bg-blue-100 text-blue-600',
    history: [
        { sender: 'me', text: 'Halo Mas Asep, tagihan bulan ini sudah keluar ya.', time: 'Yesterday' },
        { sender: 'user', text: 'Siap mas, sudah ditransfer via BCA ya.', time: 'Yesterday' }
    ]
  },
  {
    id: 3,
    user: 'support@vendor.com',
    platform: 'email',
    lastMessage: 'Re: Router Warranty Inquiry',
    time: '2 days ago',
    unread: 0,
    avatar: 'VD',
    color: 'bg-indigo-100 text-indigo-600',
    history: [
        { sender: 'me', text: 'Hello, I have a faulty RB750Gr3.', time: '2 days ago' },
        { sender: 'user', text: 'Hi, please send the serial number.', time: '2 days ago' }
    ]
  }
];

const getInitials = (label: string) => {
    const clean = label.trim().replace(/[^a-zA-Z0-9\s]/g, '');
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (clean.slice(0, 2) || 'NW').toUpperCase();
};

export const TenantInbox: React.FC<TenantInboxProps> = ({ platformFilter }) => {
  const { toast } = useFeedback();
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeForm, setComposeForm] = useState({
      name: '',
      contact: '',
      subject: '',
      message: '',
  });
  
  // Filter chats by platformFilter and searchTerm
  const visibleChats = chats.filter((chat) => {
      const matchesPlatform = !platformFilter || chat.platform === platformFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
          !q ||
          chat.user.toLowerCase().includes(q) ||
          chat.lastMessage.toLowerCase().includes(q);
      return matchesPlatform && matchesSearch;
  });

  const activeChat = chats.find(c => c.id === selectedChatId);

  const getPageTitle = () => {
      if (platformFilter === 'whatsapp') return 'WhatsApp Center';
      if (platformFilter === 'email') return 'Email Manager';
      return 'Inbox & Chat';
  };

  const getPageIcon = () => {
      if (platformFilter === 'whatsapp') return <MessageCircle className="text-green-600" />;
      if (platformFilter === 'email') return <Mail className="text-indigo-600" />;
      return <Inbox className="text-brand-600"/>;
  };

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

  const handleStartChat = () => {
      const displayName = composeForm.name.trim() || composeForm.contact.trim();
      const messageText = composeForm.message.trim();
      if (!displayName || !composeForm.contact.trim()) {
          toast('Please provide customer name and contact details.', 'warning');
          return;
      }
      if (!messageText) {
          toast('Please enter an initial message.', 'warning');
          return;
      }

      const targetPlatform: 'whatsapp' | 'email' = platformFilter === 'email' ? 'email' : 'whatsapp';
      const formattedMessage =
          targetPlatform === 'email' && composeForm.subject.trim()
              ? `[${composeForm.subject.trim()}] ${messageText}`
              : messageText;

      const newThread: ChatThread = {
          id: Date.now(),
          user: targetPlatform === 'email' && !composeForm.name.trim() ? composeForm.contact.trim() : displayName,
          platform: targetPlatform,
          lastMessage: formattedMessage,
          time: 'Now',
          unread: 0,
          avatar: getInitials(displayName),
          color: targetPlatform === 'email' ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600',
          history: [{ sender: 'me', text: formattedMessage, time: 'Now' }],
      };

      setChats((prev) => [newThread, ...prev]);
      setSelectedChatId(newThread.id);
      setComposeForm({ name: '', contact: '', subject: '', message: '' });
      setIsComposeOpen(false);
      toast(`Started new ${targetPlatform === 'email' ? 'email' : 'WhatsApp'} conversation.`, 'success');
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {getPageIcon()} {getPageTitle()}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
                {platformFilter 
                    ? `Manage your ${platformFilter === 'whatsapp' ? 'chats' : 'emails'} efficiently.` 
                    : 'Reply to customer inquiries from WhatsApp & Email.'
                }
            </p>
        </div>
      </div>

      <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex">
            {/* Sidebar List */}
            <div className="w-full md:w-1/3 lg:w-80 border-r border-gray-100 dark:border-slate-700 flex flex-col">
                <div className="p-4 border-b border-gray-100 dark:border-slate-700 space-y-3">
                    {/* NEW CHAT BUTTON */}
                    <button 
                        onClick={() => setIsComposeOpen(true)}
                        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-white font-medium shadow-lg transition transform active:scale-95 ${
                            platformFilter === 'email' 
                            ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20' 
                            : 'bg-green-600 hover:bg-green-700 shadow-green-500/20'
                        }`}
                    >
                        <Plus size={18} /> New {platformFilter === 'email' ? 'Email' : 'Chat'}
                    </button>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search chats..."
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 dark:text-white"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {visibleChats.length > 0 ? visibleChats.map(chat => (
                        <div 
                            key={chat.id}
                            onClick={() => handleSelectChat(chat.id)}
                            className={`p-4 border-b border-gray-50 dark:border-slate-700/50 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition ${selectedChatId === chat.id ? 'bg-slate-50 dark:bg-slate-700/50' : ''}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <div className="flex items-center gap-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${chat.color}`}>{chat.avatar}</div>
                                    <span className="font-semibold text-sm text-slate-900 dark:text-white">{chat.user}</span>
                                </div>
                                <span className="text-xs text-slate-400">{chat.time}</span>
                            </div>
                            <div className="flex justify-between items-center pl-10">
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px]">{chat.lastMessage}</p>
                                {chat.unread > 0 && <span className="w-4 h-4 bg-brand-600 text-white text-[10px] flex items-center justify-center rounded-full">{chat.unread}</span>}
                            </div>
                        </div>
                    )) : (
                        <div className="p-8 text-center text-slate-400 text-sm">
                            No {platformFilter || ''} messages found.
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-slate-50/50 dark:bg-slate-900/50">
                {activeChat ? (
                    <>
                        <div className="p-4 border-b border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${activeChat.color}`}>{activeChat.avatar}</div>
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
                        </div>
                        <div className="flex-1 p-6 overflow-y-auto space-y-4">
                            {activeChat.history.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] p-3 rounded-xl text-sm ${msg.sender === 'me' ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 shadow-sm rounded-tl-none text-slate-700 dark:text-slate-200'}`}>
                                        <p>{msg.text}</p>
                                        <p className={`text-[10px] mt-1 text-right ${msg.sender === 'me' ? 'text-brand-100' : 'text-slate-400'}`}>{msg.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 flex gap-2">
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
                                placeholder="Type a reply..." 
                                className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 focus:ring-2 focus:ring-brand-500 outline-none dark:text-white"
                            />
                            <button
                                onClick={handleSendReply}
                                disabled={!replyText.trim()}
                                className="p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Send size={20}/>
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        {platformFilter === 'email' ? <Mail size={48} className="mb-4 opacity-20" /> : <MessageCircle size={48} className="mb-4 opacity-20" />}
                        <p>Select a chat to start messaging</p>
                    </div>
                )}
            </div>
      </div>

      {/* COMPOSE MODAL */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsComposeOpen(false)}></div>
            <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        {platformFilter === 'email' ? <Mail size={18}/> : <MessageCircle size={18}/>}
                        New {platformFilter === 'email' ? 'Email' : 'WhatsApp Chat'}
                    </h3>
                    <button onClick={() => setIsComposeOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Customer Name</label>
                        <input 
                            type="text" 
                            value={composeForm.name}
                            onChange={(e) => setComposeForm({ ...composeForm, name: e.target.value })}
                            placeholder="e.g. John Doe"
                            className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {platformFilter === 'email' ? 'Email Address' : 'Phone Number (with Country Code)'}
                        </label>
                        <input 
                            type={platformFilter === 'email' ? 'email' : 'text'} 
                            value={composeForm.contact}
                            onChange={(e) => setComposeForm({ ...composeForm, contact: e.target.value })}
                            placeholder={platformFilter === 'email' ? 'client@example.com' : '628123456789'}
                            className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
                        />
                    </div>

                    {platformFilter === 'email' && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                            <input 
                                type="text" 
                                value={composeForm.subject}
                                onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })}
                                placeholder="Re: Your Inquiry"
                                className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Message</label>
                        <textarea 
                            rows={3}
                            value={composeForm.message}
                            onChange={(e) => setComposeForm({ ...composeForm, message: e.target.value })}
                            placeholder="Type your first message..."
                            className="w-full px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-none" 
                        ></textarea>
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800">
                    <button onClick={() => setIsComposeOpen(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition">Cancel</button>
                    <button 
                        onClick={handleStartChat} 
                        className={`px-4 py-2 text-white font-medium rounded-lg transition flex items-center gap-2 ${platformFilter === 'email' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        <Send size={16} /> Send & Start
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};