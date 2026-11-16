import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Star, Truck, Shield, RotateCcw, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  const { addToCart } = useCart();

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:5000/api/products'),
      axios.get('http://localhost:5000/api/categories')
    ])
      .then(([prodRes, catRes]) => {
        setProducts(prodRes.data);
        setCategories(catRes.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Lỗi tải dữ liệu:', err);
        setLoading(false);
      });
  }, []);

  const filteredProducts = products
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === 'all' || item.category_id === Number(selectedCategory);
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
      return 0;
    });

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* 1. HERO BANNER HIỆN ĐẠI */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 rounded-full text-indigo-300 text-xs font-semibold">
              <Sparkles size={14} />
              <span>BỘ SƯU TẬP MỚI NHẤT 2026</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
              Nâng Tầm Phong Cách <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">
                Mua Sắm Thông Minh
              </span>
            </h1>
            <p className="text-gray-300 text-base md:text-lg max-w-lg">
              Khám phá hàng trăm sản phẩm chất lượng cao với mức giá ưu đãi nhất. Giao hàng nhanh toàn quốc trong 24h.
            </p>
            <div className="pt-2">
              <a
                href="#shop-section"
                className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-3.5 rounded-full shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
              >
                Mua Sắm Ngay
              </a>
            </div>
          </div>

          <div className="hidden md:block relative">
            <img
              src="https://unsplash.com"
              alt="Banner Store"
              className="rounded-2xl shadow-2xl border border-white/10 object-cover h-80 w-full"
            />
          </div>
        </div>
      </div>

      {/* 2. THANH CAM KẾT DỊCH VỤ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Truck size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Miễn Phí Vận Chuyển</h4>
              <p className="text-xs text-gray-500">Cho đơn hàng từ 500.000đ</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Shield size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Bảo Hành Chính Hãng</h4>
              <p className="text-xs text-gray-500">Cam kết 100% chất lượng</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <RotateCcw size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Đổi Trả Dễ Dàng</h4>
              <p className="text-xs text-gray-500">Trong vòng 7 ngày miễn phí</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. KHU VỰC TÌM KIẾM, LỌC & SẢN PHẨM */}
      <div id="shop-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Thanh công cụ lọc */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
          {/* Tabs Danh mục */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                selectedCategory === 'all'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              Tất cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                  Number(selectedCategory) === cat.id
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Tìm kiếm & Sắp xếp */}
          <div className="flex w-full md:w-auto gap-3">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="default">Mới nhất</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
            </select>
          </div>
        </div>

        {/* Lưới sản phẩm */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <p className="text-gray-500 text-lg font-medium">Không tìm thấy sản phẩm nào!</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="mt-4 text-indigo-600 font-semibold hover:underline text-sm"
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((item) => (
              <div
                key={item.id}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Khung ảnh có hiệu ứng Zoom */}
                  <Link to={`/product/${item.id}`} className="block relative overflow-hidden bg-gray-100">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-60 w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {item.stock <= 5 && item.stock > 0 && (
                      <span className="absolute top-3 left-3 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                        Sắp hết hàng
                      </span>
                    )}
                    {item.stock === 0 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-white text-gray-900 font-bold px-4 py-1.5 rounded-full text-xs">
                          HẾT HÀNG
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Thông tin sản phẩm */}
                  <div className="p-5 pb-2">
                    <div className="flex items-center space-x-1 text-amber-400 mb-1.5">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <Star key={rating} size={14} fill="currentColor" />
                      ))}
                      <span className="text-xs text-gray-400 ml-1">(5.0)</span>
                    </div>
                    <Link
                      to={`/product/${item.id}`}
                      className="block font-bold text-gray-900 line-clamp-2 min-h-12 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
                    <div className="flex items-end justify-between mt-3">
                      <span className="text-xl font-extrabold text-indigo-600">
                        {Number(item.price).toLocaleString()}đ
                      </span>
                      <span className="text-xs text-gray-500">Kho: {item.stock}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-3">
                  <button
                    onClick={() => addToCart(item)}
                    disabled={item.stock === 0}
                    className="w-full flex items-center justify-center space-x-2 bg-gray-900 hover:bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:bg-gray-200 disabled:text-gray-400"
                  >
                    <ShoppingCart size={17} />
                    <span>{item.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}