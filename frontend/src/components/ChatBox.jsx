import React, { useEffect, useRef, useState } from 'react';
import { chatAPI, socket } from '../services/api';

const ChatBox = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const userId = localStorage.getItem('userId');
  const userRole = localStorage.getItem('userRole');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (userRole === 'admin' || !userId) return; // admins use the dedicated inbox page
    if (!socket.connected) socket.connect();
    socket.emit('register', userId);

    const handler = ({ message }) => setMessages((prev) => [...prev, message]);
    socket.on('newMessage', handler);
    socket.on('messageSent', handler);
    return () => {
      socket.off('newMessage', handler);
      socket.off('messageSent', handler);
    };
  }, [userId, userRole]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (userRole === 'admin' || !userId) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await chatAPI.send({ text });
    if (res.success) {
      setMessages((prev) => [...prev, res.message]);
      setText('');
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 h-96 bg-white rounded-xl shadow-2xl border border-garden-100 flex flex-col overflow-hidden">
          <div className="bg-garden-700 text-white px-4 py-3 flex justify-between items-center">
            <span className="font-medium">💬 Ask Mitho Garden</span>
            <button onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-xs text-gray-400 text-center mt-6">
                Have a question about your order or the menu? Send us a message!
              </p>
            )}
            {messages.map((m, idx) => {
              const mine = (m.sender?._id || m.sender) === userId;
              return (
                <div key={m._id || idx} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${
                      mine ? 'bg-garden-700 text-white' : 'bg-garden-50 text-garden-900'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={handleSend} className="flex border-t border-garden-100">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 text-sm outline-none"
            />
            <button type="submit" className="px-4 text-garden-700 font-medium">Send</button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="h-14 w-14 rounded-full bg-garden-700 text-white shadow-lg flex items-center justify-center text-2xl hover:bg-garden-800"
        >
          💬
        </button>
      )}
    </div>
  );
};

export default ChatBox;
