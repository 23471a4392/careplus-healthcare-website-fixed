import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useSocket } from '../context/SocketContext.tsx';
import { operationsApi } from '../services/operationsApi.ts';
import { Send, MessageSquare } from 'lucide-react';

export const ClinicalMessagingPanel: React.FC = () => {
  const { user, token } = useAuth();
  const { showToast, realtimeVersion } = useSocket();
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!token) return;
    operationsApi
      .getMessageContacts(token)
      .then((res) => {
        if (res.success && res.contacts?.length) {
          setContacts(res.contacts);
          setSelectedContact((prev: any) => prev || res.contacts[0]);
        }
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    if (!token || !selectedContact) return;
    operationsApi
      .getThread(selectedContact.id, token)
      .then((res) => {
        if (res.success) setMessages(res.messages || []);
      })
      .catch(console.error);
  }, [token, selectedContact, realtimeVersion]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedContact) return;
    try {
      const res = await operationsApi.sendMessage(selectedContact.id, draft.trim(), token);
      if (res.success) {
        setMessages((prev) => [...prev, res.message]);
        setDraft('');
      }
    } catch (err: any) {
      showToast('Message Error', err.message, 'alert');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#d6ebe7] dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 overflow-hidden min-h-[340px]">
      <div className="border-r border-[#e4f3f0] dark:border-slate-800 p-3 space-y-1 max-h-96 overflow-y-auto">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0c756e] px-2 py-1.5">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Clinical Directory</span>
        </div>
        {contacts.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedContact(c)}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition ${
              selectedContact?.id === c.id ? 'bg-[#e6f5f2] text-[#0c756e] font-bold' : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className="truncate">{c.name}</div>
            <div className="text-[10px] text-slate-400">{c.role}</div>
          </button>
        ))}
      </div>

      <div className="md:col-span-2 flex flex-col justify-between p-4">
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No clinical notes exchanged with {selectedContact?.name || 'contact'} yet.</p>
          ) : (
            messages.map((m) => {
              const mine = m.senderId === user?.id;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs ${mine ? 'bg-[#0c756e] text-white' : 'bg-[#f3f8f7] text-[#132e2b]'}`}>
                    <p>{m.content}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-2 pt-3 border-t border-slate-100 mt-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a clinical handoff message..."
            className="flex-1 px-3 py-2 rounded-lg border border-[#d6ebe7] text-xs outline-none focus:border-[#0c756e]"
          />
          <button type="submit" className="px-3.5 py-2 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-lg text-xs font-semibold flex items-center gap-1">
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
