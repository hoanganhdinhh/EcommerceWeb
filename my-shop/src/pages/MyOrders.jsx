import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Package, Clock, Truck, CheckCircle, XCircle } from 'lucide-react';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      alert('Vui lòng đăng nhập để xem lịch sử đơn hàng!');
      navigate('/login');
      return;
    }

    const user = JSON.parse(userStr);
    axios.get(`http://localhost:5000/api/orders/user/${user.id}`)
      .then((res) => {
        setOrders(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Lỗi tải đơn hàng:', err);
        setLoading(false);
      });
  }, [navigate]);

  // Hàm hiển thị nhãn trạng thái đơn hàng có màu sắc
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center space-x-1 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
            <Clock size={14} /> <span>Chờ xác nhận</span>
          </span>
        );
      case 'shipping':
        return (
          <span className="flex items-center space-x-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
            <Truck size={14} /> <span>Đang giao hàng</span>
          </span>
        );
      case 'completed':
        return (
          <span className="flex items-center space-x-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
            <CheckCircle size={14} /> <span>Đã hoàn thành</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="flex items-center space-x-1 bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold">
            <XCircle size={14} /> <span>Đã hủy</span>
          </span>
        );
      default:
        return status;
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-lg">Đang tải lịch sử đơn hàng...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Package className="text-blue-600" size={28} />
        <h1 className="text-2xl font-bold">Đơn Hàng Của Tôi</h1>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border shadow-sm">
          <p className="text-gray-500 mb-4">Bạn chưa có đơn hàng nào.</p>
          <Link
            to="/"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-medium"
          >
            Bắt đầu mua sắm
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border rounded-lg shadow-sm overflow-hidden">
              {/* Tiêu đề đơn hàng */}
              <div className="bg-gray-50 px-6 py-3 border-b flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-bold text-gray-800">Mã đơn: #{order.id}</span>
                  <span className="text-xs text-gray-500 ml-3">
                    Ngày đặt: {new Date(order.created_at).toLocaleString('vi-VN')}
                  </span>
                </div>
                {renderStatusBadge(order.status)}
              </div>

              {/* Danh sách sản phẩm trong đơn */}
              <div className="p-6 divide-y">
                {order.items && order.items.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded border"
                      />
                      <div>
                        <Link
                          to={`/product/${item.product_id}`}
                          className="font-semibold text-gray-800 hover:text-blue-600"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-gray-500">Số lượng: x{item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-medium text-gray-700">
                      {(Number(item.price) * item.quantity).toLocaleString()} VNĐ
                    </p>
                  </div>
                ))}
              </div>

              {/* Chân đơn hàng: Địa chỉ & Tổng tiền */}
              <div className="bg-gray-50 px-6 py-3 border-t flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-sm">
                <p className="text-gray-600">
                  <b>Địa chỉ giao:</b> {order.shipping_address}
                </p>
                <p className="text-base font-bold text-gray-800">
                  Tổng thanh toán:{' '}
                  <span className="text-red-600 text-lg">
                    {Number(order.total_amount).toLocaleString()} VNĐ
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
