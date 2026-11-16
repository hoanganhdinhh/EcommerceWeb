// import { useState } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import { useCart } from '../context/CartContext';

// export default function Cart() {
//   const { cart, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
//   const [shippingAddress, setShippingAddress] = useState('');
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleCheckout = async (e) => {
//     e.preventDefault();

//     // Kiểm tra người dùng đã đăng nhập chưa
//     const userStr = localStorage.getItem('user');
//     if (!userStr) {
//       alert('Vui lòng đăng nhập trước khi đặt hàng!');
//       navigate('/login');
//       return;
//     }

//     const user = JSON.parse(userStr);
//     if (cart.length === 0) return;

//     setLoading(true);
//     try {
//       // Chuẩn bị dữ liệu đúng định dạng Backend SQL cần
//       const orderData = {
//         user_id: user.id,
//         total_amount: totalAmount,
//         shipping_address: shippingAddress,
//         items: cart.map((item) => ({
//           product_id: item.id,
//           quantity: item.quantity,
//           price: item.price
//         }))
//       };

//       const res = await axios.post('http://localhost:5000/api/orders', orderData);
      
//       alert(`Đặt hàng thành công! Mã đơn hàng của bạn là #${res.data.orderId}`);
//       clearCart(); // Xóa giỏ hàng sau khi đặt
//       navigate('/'); // Quay về trang chủ
//     } catch (error) {
//       console.error(error);
//       alert('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (cart.length === 0) {
//     return (
//       <div className="text-center py-20">
//         <h2 className="text-2xl font-bold mb-4">Giỏ hàng của bạn đang trống</h2>
//         <button
//           onClick={() => navigate('/')}
//           className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
//         >
//           Tiếp tục mua sắm
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
//       {/* Cột trái: Danh sách sản phẩm trong giỏ */}
//       <div className="md:col-span-2 space-y-4">
//         <h2 className="text-2xl font-bold mb-4">Giỏ Hàng Của Bạn</h2>
//         {cart.map((item) => (
//           <div key={item.id} className="flex items-center justify-between border p-4 rounded bg-white shadow-sm">
//             <div className="flex items-center space-x-4">
//               <img src={item.image_url} alt={item.name} className="w-20 h-20 object-cover rounded" />
//               <div>
//                 <h3 className="font-bold">{item.name}</h3>
//                 <p className="text-red-500 font-semibold">{Number(item.price).toLocaleString()} VNĐ</p>
//               </div>
//             </div>

//             {/* Nút tăng giảm số lượng */}
//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={() => updateQuantity(item.id, -1)}
//                 className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200"
//               >
//                 -
//               </button>
//               <span className="px-2 font-semibold">{item.quantity}</span>
//               <button
//                 onClick={() => updateQuantity(item.id, 1)}
//                 className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200"
//               >
//                 +
//               </button>
//             </div>

//             <button
//               onClick={() => removeFromCart(item.id)}
//               className="text-red-500 hover:underline text-sm"
//             >
//               Xóa
//             </button>
//           </div>
//         ))}
//       </div>

//       {/* Cột phải: Thông tin thanh toán */}
//       <div className="border p-6 rounded bg-white shadow-sm h-fit">
//         <h3 className="text-xl font-bold mb-4">Thông Tin Đặt Hàng</h3>
//         <div className="flex justify-between text-lg font-bold border-b pb-4 mb-4">
//           <span>Tổng cộng:</span>
//           <span className="text-red-600">{totalAmount.toLocaleString()} VNĐ</span>
//         </div>

//         <form onSubmit={handleCheckout} className="space-y-4">
//           <div>
//             <label className="block text-sm font-medium mb-1">Địa chỉ nhận hàng *</label>
//             <textarea
//               required
//               rows="3"
//               className="w-full border p-2 rounded"
//               placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
//               value={shippingAddress}
//               onChange={(e) => setShippingAddress(e.target.value)}
//             />
//           </div>
//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-green-600 text-white py-3 rounded font-bold hover:bg-green-700 disabled:bg-gray-400"
//           >
//             {loading ? 'Đang xử lý...' : 'XÁC NHẬN ĐẶT HÀNG (COD)'}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }


import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, MapPin, ShieldCheck, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Miễn phí ship cho đơn từ 500k
  const shippingFee = totalAmount >= 500000 || totalAmount === 0 ? 0 : 30000;
  const finalTotal = totalAmount + shippingFee;

  const handleCheckout = async (e) => {
    e.preventDefault();

    const userStr = localStorage.getItem('user');
    if (!userStr) {
      alert('Vui lòng đăng nhập trước khi đặt hàng!');
      navigate('/login');
      return;
    }

    const user = JSON.parse(userStr);
    if (cart.length === 0) return;

    setLoading(true);
    try {
      const orderData = {
        user_id: user.id,
        total_amount: finalTotal,
        shipping_address: shippingAddress,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price
        }))
      };

      const res = await axios.post('http://localhost:5000/api/orders', orderData);
      alert(`Đặt hàng thành công! Mã đơn hàng của bạn là #${res.data.orderId}`);
      clearCart();
      navigate('/my-orders');
    } catch (error) {
      console.error(error);
      alert('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={44} />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Giỏ hàng của bạn đang trống</h2>
        <p className="text-gray-500 mb-8">
          Có vẻ như bạn chưa thêm sản phẩm nào vào giỏ. Hãy khám phá các bộ sưu tập mới nhất của chúng tôi nhé!
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3.5 rounded-full shadow-lg shadow-indigo-600/20 transition"
        >
          <span>Khám phá sản phẩm</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Giỏ Hàng Của Bạn</h1>
          <p className="text-sm text-gray-500 mt-1">Bạn đang có {cart.length} loại sản phẩm trong giỏ</p>
        </div>
        <Link
          to="/"
          className="flex items-center space-x-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft size={18} />
          <span>Tiếp tục mua sắm</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Cột trái: Danh sách sản phẩm */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 hover:shadow-md transition"
            >
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <Link to={`/product/${item.id}`} className="shrink-0">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-xl border border-gray-100"
                  />
                </Link>
                <div>
                  <Link
                    to={`/product/${item.id}`}
                    className="font-bold text-gray-900 hover:text-indigo-600 text-base line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-indigo-600 font-extrabold mt-1">
                    {Number(item.price).toLocaleString()}đ
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Còn lại: {item.stock} sản phẩm</p>
                </div>
              </div>

              {/* Bộ điều chỉnh số lượng & Nút xóa */}
              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full p-1">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-gray-600 transition"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-gray-800">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-gray-600 transition"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="text-right min-w-[90px]">
                  <p className="font-bold text-gray-900">
                    {(item.price * item.quantity).toLocaleString()}đ
                  </p>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  title="Xóa sản phẩm"
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cột phải: Tóm tắt đơn hàng & Thanh toán */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-24">
          <h3 className="text-lg font-extrabold text-gray-900 mb-5">Tóm Tắt Đơn Hàng</h3>

          <div className="space-y-3 text-sm border-b border-gray-100 pb-5 mb-5">
            <div className="flex justify-between text-gray-600">
              <span>Tạm tính:</span>
              <span className="font-semibold text-gray-900">{totalAmount.toLocaleString()}đ</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Phí vận chuyển:</span>
              {shippingFee === 0 ? (
                <span className="text-emerald-600 font-semibold">Miễn phí</span>
              ) : (
                <span className="font-semibold text-gray-900">{shippingFee.toLocaleString()}đ</span>
              )}
            </div>
            {shippingFee > 0 && (
              <p className="text-xs text-indigo-600 bg-indigo-50 p-2 rounded-lg">
                Mua thêm <b>{(500000 - totalAmount).toLocaleString()}đ</b> để được miễn phí vận chuyển!
              </p>
            )}
          </div>

          <div className="flex justify-between items-baseline mb-6">
            <span className="font-bold text-gray-900">Tổng thanh toán:</span>
            <span className="text-2xl font-extrabold text-indigo-600">
              {finalTotal.toLocaleString()}đ
            </span>
          </div>

          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <label className="flex items-center space-x-1.5 text-sm font-semibold text-gray-700 mb-2">
                <MapPin size={16} className="text-indigo-600" />
                <span>Địa chỉ nhận hàng *</span>
              </label>
              <textarea
                required
                rows="3"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                placeholder="Nhập số nhà, tên đường, phường/xã, quận/huyện..."
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </div>

            <div className="flex items-center space-x-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-xl">
              <CreditCard size={16} className="text-gray-600 shrink-0" />
              <span>Phương thức: <b>Thanh toán khi nhận hàng (COD)</b></span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 hover:bg-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-gray-900/10 transition disabled:bg-gray-300"
            >
              {loading ? 'Đang xử lý đơn hàng...' : 'XÁC NHẬN ĐẶT HÀNG'}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-center space-x-1.5 text-xs text-gray-400">
            <ShieldCheck size={15} className="text-emerald-500" />
            <span>Bảo mật thông tin thanh toán 100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
