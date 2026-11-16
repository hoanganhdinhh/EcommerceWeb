import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { MessageCircle, X, Send, Headphones } from 'lucide-react';

// Kết nối tới Socket.IO Backend
const socket = io('http://localhost:5000');

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const user = (() => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  })();
  const roomId = user ? user.email : 'khach_vang_lai';
  const senderName = user ? user.name : 'Khách hàng';
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isAdmin) return undefined;

    axios
      .get(`http://localhost:5000/api/messages/${encodeURIComponent(roomId)}`)
      .then((res) => setMessages(res.data))
      .catch((err) => console.error('Lỗi tải chat cũ:', err));

    socket.emit('join_room', roomId);
    const handleReceiveMessage = (data) => {
      setMessages((prev) => [...prev, data]);
    };

    socket.on('receive_message', handleReceiveMessage);
    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [isAdmin, roomId]);

  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (isAdmin) return null;

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const msgData = {
      room: roomId,
      senderName: senderName,
      role: 'customer',
      message: message,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    socket.emit('send_message', msgData);
    setMessage('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Nút bong bóng mở chat */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-2xl flex items-center space-x-2 transition transform hover:scale-105"
        >
          <MessageCircle size={26} />
          <span className="font-bold text-sm pr-1 hidden sm:inline">Hỗ trợ trực tuyến</span>
        </button>
      )}

      {/* Khung cửa sổ chat */}
      {isOpen && (
        <div className="bg-white w-80 sm:w-96 rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col h-[450px]">
          {/* Header khung chat */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white p-4 flex justify-between items-center">
            <div className="flex items-center space-x-2.5">
              <div className="bg-white/20 p-2 rounded-full">
                <Headphones size={20} />
              </div>
              <div>
                <h4 className="font-bold text-sm">Chăm Sóc Khách Hàng</h4>
                <p className="text-[11px] text-indigo-200 flex items-center gap-1">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full inline-block"></span>
                  Trực tuyến
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Nội dung tin nhắn */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
            <div className="bg-indigo-50 text-indigo-900 p-3 rounded-2xl rounded-tl-none text-xs leading-relaxed">
              Xin chào <b>{senderName}</b>! LuxeStore có thể giúp gì cho bạn hôm nay?
            </div>

            {messages.map((msg, index) => {
              const isMe = msg.role === 'customer';
              return (
                <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-gray-400 mb-1 px-1">
                    {isMe ? 'Bạn' : 'Nhân viên hỗ trợ'} • {msg.time}
                  </span>
                  <div
                    className={`px-3.5 py-2 rounded-2xl text-sm max-w-[80%] break-words ${
                      isMe
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Ô nhập tin nhắn */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              type="text"
              placeholder="Nhập tin nhắn..."
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-full transition"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
