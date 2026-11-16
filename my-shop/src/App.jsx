import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';

// Import các thành phần & trang bạn đã tạo
import Navbar from './components/Navbar';
import ProductList from './pages/ProductList';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductDetail from './pages/ProductDetail';
import AdminDashboard from './pages/AdminDashboard';
import MyOrders from './pages/MyOrders';
import ChatWidget from './components/ChatWidget';
import AdminChat from './components/AdminChat';


export default function App() {
  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {/* Thanh điều hướng luôn hiển thị ở trên cùng */}
          <Navbar />

          {/* Nội dung chính thay đổi theo đường dẫn URL */}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<ProductList />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/register" element={<Register />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/my-orders" element={<MyOrders />} />
              <Route path="/admin/chats" element={<AdminChat />} />
            </Routes>
          </main>

          {/* Chân trang đơn giản */}
          <footer className="bg-gray-800 text-white text-center py-4 mt-12">
            <p className="text-sm">© 2026 My Shop - Đồ án Website Bán Hàng React & SQL</p>
          </footer>
        </div>
        <ChatWidget />
      </Router>
    </CartProvider>
  );
}
