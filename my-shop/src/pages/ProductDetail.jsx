import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, ArrowLeft, Star, Send } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const fetchData = async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/products/${id}`),
        axios.get(`http://localhost:5000/api/products/${id}/reviews`)
      ]);
      // Lưu ý: API trả về mảng hoặc object tùy cấu hình của bạn
      setProduct(Array.isArray(prodRes.data) ? prodRes.data[0] : prodRes.data);
      setReviews(revRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Vui lòng đăng nhập để đánh giá!');
      return;
    }
    try {
      await axios.post(`http://localhost:5000/api/products/${id}/reviews`, {
        user_id: user.id,
        rating,
        comment
      });
      setComment('');
      setRating(5);
      fetchData(); // Tải lại danh sách đánh giá mới
    } catch (error) {
      alert('Lỗi khi gửi đánh giá!');
    }
  };

  if (loading) return <div className="text-center py-20">Đang tải thông tin...</div>;
  if (!product) return <div className="text-center py-20 text-red-500">Sản phẩm không tồn tại!</div>;

  // Tính điểm đánh giá trung bình
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-10">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600 font-medium"
      >
        <ArrowLeft size={20} />
        <span>Quay lại cửa hàng</span>
      </button>

      {/* KHUNG CHI TIẾT SẢN PHẨM */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-96 object-cover rounded-xl border border-gray-100"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">
                {product.category_name || 'Sản phẩm'}
              </span>
              <div className="flex items-center space-x-1 text-amber-400 text-sm font-bold">
                <Star size={16} fill="currentColor" />
                <span className="text-gray-800">{avgRating}</span>
                <span className="text-gray-400 font-normal">({reviews.length} đánh giá)</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900 mb-3">{product.name}</h1>
            <p className="text-3xl font-extrabold text-indigo-600 mb-4">
              {Number(product.price).toLocaleString()} VNĐ
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Tình trạng:{' '}
              {product.stock > 0 ? (
                <span className="text-emerald-600 font-bold">Còn hàng ({product.stock} sản phẩm)</span>
              ) : (
                <span className="text-red-600 font-bold">Hết hàng</span>
              )}
            </p>

            <div className="border-t border-gray-100 pt-4">
              <h3 className="font-bold text-gray-800 mb-2">Mô tả chi tiết:</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm">
                {product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className="mt-8 w-full flex items-center justify-center space-x-2 bg-gray-900 hover:bg-indigo-600 text-white py-3.5 px-6 rounded-xl font-bold transition disabled:bg-gray-300"
          >
            <ShoppingCart size={20} />
            <span>{product.stock > 0 ? 'THÊM VÀO GIỎ HÀNG' : 'HẾT HÀNG'}</span>
          </button>
        </div>
      </div>

      {/* KHU VỰC ĐÁNH GIÁ & BÌNH LUẬN */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Đánh Giá Từ Khách Hàng ({reviews.length})
        </h2>

        {/* Form viết đánh giá */}
        {user ? (
          <form onSubmit={handleReviewSubmit} className="mb-8 bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-semibold text-gray-700">Chọn số sao:</span>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-1 ${rating >= star ? 'text-amber-400' : 'text-gray-300'}`}
                  >
                    <Star size={22} fill="currentColor" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold text-sm flex items-center space-x-1.5"
              >
                <Send size={16} />
                <span>Gửi</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-gray-50 rounded-xl text-center text-sm text-gray-600">
            Vui lòng{' '}
            <Link to="/login" className="text-indigo-600 font-bold hover:underline">
              đăng nhập
            </Link>{' '}
            để viết đánh giá cho sản phẩm này.
          </div>
        )}

        {/* Danh sách bình luận */}
        {reviews.length === 0 ? (
          <p className="text-gray-400 text-center py-6 text-sm">Chưa có đánh giá nào. Hãy là người đầu tiên nhận xét!</p>
        ) : (
          <div className="space-y-4 divide-y divide-gray-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="pt-4 first:pt-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-800 text-sm">{rev.user_name}</span>
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} size={13} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(rev.created_at).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <p className="text-gray-600 text-sm">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
