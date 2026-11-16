import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Trash2, Shield, User as UserIcon, Phone, MapPin } from 'lucide-react';

export default function UserManager() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Lấy ID của Admin đang đăng nhập để tránh tự xóa chính mình
  const currentAdmin = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/users');
      setUsers(res.data);
      setLoading(false);
    } catch (error) {
      console.error('Lỗi tải danh sách khách hàng:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${userId}/role`, { role: newRole });
      fetchUsers();
    } catch (error) {
      alert('Lỗi cập nhật vai trò!');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${userName}"? Toàn bộ đơn hàng liên quan cũng sẽ bị xóa.`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
      fetchUsers();
    } catch (error) {
      alert('Lỗi khi xóa tài khoản!');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone && u.phone.includes(searchTerm))
  );

  if (loading) {
    return <div className="bg-white h-80 rounded-2xl border border-gray-100 animate-pulse" />;
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Thanh công cụ tìm kiếm */}
      <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-2.5 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Tìm theo tên, email, SĐT..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
          Tổng cộng: {filteredUsers.length} tài khoản
        </span>
      </div>

      {/* Bảng danh sách người dùng */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100 text-xs uppercase text-gray-500 font-bold">
              <th className="p-4">Khách Hàng</th>
              <th className="p-4">Liên Hệ & Địa Chỉ</th>
              <th className="p-4">Lịch Sử Mua</th>
              <th className="p-4">Vai Trò</th>
              <th className="p-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredUsers.map((u) => {
              const isSelf = u.id === currentAdmin.id;
              return (
                <tr key={u.id} className="hover:bg-gray-50/80 transition">
                  {/* Tên & Avatar */}
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {isSelf && (
                            <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full">
                              Bạn
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* SĐT & Địa chỉ */}
                  <td className="p-4 space-y-1 text-xs text-gray-600">
                    <p className="flex items-center gap-1.5">
                      <Phone size={13} className="text-gray-400" />
                      <span>{u.phone || 'Chưa cập nhật'}</span>
                    </p>
                    <p className="flex items-center gap-1.5 max-w-xs truncate">
                      <MapPin size={13} className="text-gray-400 shrink-0" />
                      <span>{u.address || 'Chưa có địa chỉ'}</span>
                    </p>
                  </td>

                  {/* Tổng đơn & Tổng chi tiêu */}
                  <td className="p-4">
                    <p className="font-extrabold text-indigo-600">
                      {Number(u.total_spent).toLocaleString()}đ
                    </p>
                    <p className="text-xs text-gray-400">{u.total_orders} đơn đã đặt</p>
                  </td>

                  {/* Phân quyền */}
                  <td className="p-4">
                    <select
                      disabled={isSelf}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className={`border text-xs font-bold px-3 py-1.5 rounded-full focus:outline-none ${
                        u.role === 'admin'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      } disabled:opacity-60`}
                    >
                      <option value="customer">Khách hàng</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                  </td>

                  {/* Nút xóa */}
                  <td className="p-4 text-right">
                    {!isSelf && (
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        title="Xóa tài khoản"
                        className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
