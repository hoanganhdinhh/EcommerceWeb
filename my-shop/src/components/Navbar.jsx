import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, LogOut, ShieldCheck, Package, Store } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
        {/* Logo thương hiệu */}
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="bg-indigo-600 text-white p-2 rounded-xl group-hover:bg-indigo-700 transition">
            <Store size={22} />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-gray-900">
            LUXE<span className="text-indigo-600">STORE</span>
          </span>
        </Link>

        {/* Menu điều hướng */}
        <div className="flex items-center space-x-6">
          <Link
            to="/"
            className="text-sm font-semibold text-gray-600 hover:text-indigo-600 transition"
          >
            Khám phá
          </Link>

          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center space-x-1.5 bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-purple-100 transition"
            >
              <ShieldCheck size={16} />
              <span>Quản trị viên</span>
            </Link>
          )}

          {/* Nút Giỏ hàng */}
          <Link
            to="/cart"
            className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-full transition"
          >
            <ShoppingBag size={22} />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Tài khoản */}
          {user ? (
            <div className="flex items-center space-x-4 border-l border-gray-200 pl-4">
              <Link
                to="/my-orders"
                className="flex items-center space-x-1 text-sm font-medium text-gray-600 hover:text-indigo-600 transition"
              >
                <Package size={18} />
                <span className="hidden sm:inline">Đơn mua</span>
              </Link>

              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-gray-800 hidden md:inline">
                  {user.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3 border-l border-gray-200 pl-4">
              <Link
                to="/login"
                className="text-sm font-semibold text-gray-700 hover:text-indigo-600 transition"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 shadow-sm hover:shadow transition"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
