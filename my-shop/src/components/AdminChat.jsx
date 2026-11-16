import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { Send, User } from 'lucide-react';

const socket = io('http://localhost:5000');

export default function AdminChat() {
  const [rooms, setRooms] = useState({}); // Lưu danh sách phòng chat theo email/tên khách
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [reply, setReply] = useState('');

  useEffect(() => {
    axios
      .get('http://localhost:5000/api/admin/messages')
      .then((res) => {
        const groupedRooms = {};
        res.data.forEach((msg) => {
          if (!groupedRooms[msg.room]) {
            groupedRooms[msg.room] = {
              senderName: msg.role === 'customer' ? msg.senderName : msg.room,
              messages: []
            };
          }
          if (msg.role === 'customer') {
            groupedRooms[msg.room].senderName = msg.senderName;
          }
          groupedRooms[msg.room].messages.push(msg);
        });
        setRooms(groupedRooms);
      })
      .catch((err) => console.error('Lỗi tải lịch sử chat Admin:', err));

    // Lắng nghe thông báo tin nhắn mới từ bất kỳ khách nào
    const handleNotification = (data) => {
      setRooms((prev) => {
        const currentMsgs = prev[data.room]?.messages || [];
        // Tránh trùng lặp tin nhắn do chính Admin vừa gửi
        const isDuplicate = currentMsgs.some(
          (m) => m.time === data.time && m.message === data.message && m.role === data.role
        );
        if (isDuplicate) return prev;

        return {
          ...prev,
          [data.room]: {
            senderName: data.role === 'customer' ? data.senderName : prev[data.room]?.senderName || data.room,
            messages: [...currentMsgs, data]
          }
        };
      });
    };

    socket.on('admin_notification', handleNotification);
    return () => socket.off('admin_notification', handleNotification);
  }, []);

  const handleSelectRoom = (roomKey) => {
    setSelectedRoom(roomKey);
    socket.emit('join_room', roomKey); // Admin tham gia vào phòng của khách đó
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!reply.trim() || !selectedRoom) return;

    const msgData = {
      room: selectedRoom,
      senderName: 'Admin Hỗ Trợ',
      role: 'admin',
      message: reply,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    socket.emit('send_message', msgData);
    setReply('');
  };

  const roomKeys = Object.keys(rooms);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[500px]">
      {/* Cột trái: Danh sách khách đang nhắn tin */}
      <div className="border-r border-gray-200 flex flex-col">
        <div className="p-4 bg-gray-50 border-b font-bold text-gray-800">
          Khách Hàng Cần Hỗ Trợ ({roomKeys.length})
        </div>
        <div className="flex-1 overflow-y-auto divide-y">
          {roomKeys.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-10">Chưa có tin nhắn nào từ khách hàng.</p>
          ) : (
            roomKeys.map((key) => (
              <button
                key={key}
                onClick={() => handleSelectRoom(key)}
                className={`w-full p-4 text-left flex items-center space-x-3 hover:bg-indigo-50 transition ${
                  selectedRoom === key ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''
                }`}
              >
                <div className="bg-indigo-100 text-indigo-700 p-2 rounded-full">
                  <User size={18} />
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-sm text-gray-900 truncate">{rooms[key].senderName}</p>
                  <p className="text-xs text-gray-500 truncate">{key}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Cột phải: Khung hội thoại chi tiết */}
      <div className="md:col-span-2 flex flex-col bg-gray-50">
        {!selectedRoom ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            Chọn một khách hàng bên trái để bắt đầu trò chuyện
          </div>
        ) : (
          <>
            <div className="p-4 bg-white border-b font-bold text-gray-800">
              Đang hỗ trợ: <span className="text-indigo-600">{rooms[selectedRoom].senderName}</span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {rooms[selectedRoom].messages.map((msg, idx) => {
                const isAdmin = msg.role === 'admin';
                return (
                  <div key={idx} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-gray-400 mb-1">
                      {isAdmin ? 'Bạn (Admin)' : msg.senderName} • {msg.time}
                    </span>
                    <div
                      className={`px-4 py-2 rounded-2xl text-sm max-w-[75%] ${
                        isAdmin
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-white border text-gray-800 rounded-bl-none shadow-sm'
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendReply} className="p-3 bg-white border-t flex gap-2">
              <input
                type="text"
                placeholder="Nhập câu trả lời cho khách..."
                className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-full font-semibold text-sm flex items-center gap-1"
              >
                <Send size={15} /> Gửi
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
