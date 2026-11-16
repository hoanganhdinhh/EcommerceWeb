import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FolderTree,
  MessageSquare,
  Pencil,
  Trash2,
  Upload,
  X,
  Search,
  ShieldCheck,
  Users
} from 'lucide-react';
import RevenueStats from '../components/RevenueStats';
import CategoryManager from '../components/CategoryManager';
import AdminChat from '../components/AdminChat';

const emptyForm = {
  category_id: '1',
  name: '',
  price: '',
  stock: '',
  description: ''
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('stats');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [searchProduct, setSearchProduct] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const navigate = useNavigate();

  const fetchAllData = async () => {
    try {
      const [prodRes, catRes, orderRes] = await Promise.all([
        axios.get('http://localhost:5000/api/products'),
        axios.get('http://localhost:5000/api/categories'),
        axios.get('http://localhost:5000/api/admin/orders')
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setOrders(orderRes.data);
    } catch (error) {
      console.error('Lỗi tải dữ liệu Admin:', error);
    }
  };

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (!user || user.role !== 'admin') {
        alert('Bạn không có quyền truy cập trang Quản trị!');
        navigate('/');
        return;
      }
      fetchAllData();
    } catch {
      navigate('/');
    }
  }, [navigate]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ ...emptyForm, category_id: String(categories[0]?.id || 1) });
    setImageFile(null);
    setPreviewUrl('');
  };

  const handleEditClick = (product) => {
    setEditingId(product.id);
    setFormData({
      category_id: String(product.category_id || categories[0]?.id || 1),
      name: product.name,
      price: product.price,
      stock: product.stock,
      description: product.description || ''
    });
    setImageFile(null);
    setPreviewUrl(product.image_url || '');
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/admin/products/${editingId}`, {
          ...formData,
          image_url: previewUrl
        });
        alert('Cập nhật sản phẩm thành công!');
      } else {
        if (!imageFile) {
          alert('Vui lòng chọn hình ảnh sản phẩm!');
          return;
        }
        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => data.append(key, value));
        data.append('image', imageFile);
        await axios.post('http://localhost:5000/api/admin/products', data);
        alert('Thêm sản phẩm thành công!');
      }
      resetForm();
      fetchAllData();
    } catch (error) {
      console.error('Lỗi lưu sản phẩm:', error);
      alert('Có lỗi xảy ra khi lưu sản phẩm!');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/products/${id}`);
      fetchAllData();
    } catch (error) {
      console.error('Lỗi xóa sản phẩm:', error);
      alert('Lỗi khi xóa sản phẩm!');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/orders/${orderId}/status`, { status });
      fetchAllData();
    } catch (error) {
      console.error('Lỗi cập nhật trạng thái:', error);
      alert('Lỗi cập nhật trạng thái!');
    }
  };

  const getStatusStyle = (status) => ({
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    shipping: 'bg-blue-50 text-blue-700 border-blue-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200'
  }[status] || 'bg-gray-50 text-gray-700 border-gray-200');

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchProduct.toLowerCase())
  );
  const menuItems = [
    { id: 'stats', label: 'Thống Kê Doanh Thu', icon: LayoutDashboard },
    { id: 'products', label: 'Quản Lý Sản Phẩm', icon: Package, badge: products.length },
    { id: 'orders', label: 'Quản Lý Đơn Hàng', icon: ShoppingCart, badge: orders.length },
    { id: 'categories', label: 'Danh Mục Sản Phẩm', icon: FolderTree, badge: categories.length },
    { id: 'users', label: 'Quản Lý Khách Hàng', icon: Users },
    { id: 'chat', label: 'Hỗ Trợ Khách Hàng', icon: MessageSquare }
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="bg-indigo-600 text-white p-2 rounded-xl"><ShieldCheck size={22} /></div>
          <div>
            <h2 className="text-white font-extrabold text-base">ADMIN PANEL</h2>
            <p className="text-xs text-slate-400">Hệ thống quản trị</p>
          </div>
        </div>
        <nav className="p-4 space-y-1.5 flex md:block overflow-x-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap ${
                  activeTab === item.id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center space-x-3"><Icon size={18} /><span>{item.label}</span></span>
                {item.badge !== undefined && <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full">{item.badge}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {menuItems.find((item) => item.id === activeTab)?.label}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Quản lý hoạt động kinh doanh của LuxeStore</p>
        </div>

        {activeTab === 'stats' && <RevenueStats />}
        {activeTab === 'categories' && <CategoryManager />}
        {activeTab === 'chat' && <AdminChat />}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
            <form onSubmit={handleSaveProduct} className="bg-white p-6 rounded-2xl border shadow-sm space-y-4 sticky top-24">
              <div className="flex items-center justify-between border-b pb-3">
                <h2 className="text-lg font-extrabold">{editingId ? `Sửa Sản Phẩm #${editingId}` : 'Thêm Sản Phẩm Mới'}</h2>
                {editingId && <button type="button" onClick={resetForm} className="text-xs text-gray-500"><X size={14} /></button>}
              </div>
              <select value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} className="w-full border rounded-xl p-2.5">
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <input type="text" required placeholder="Tên sản phẩm" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border rounded-xl p-2.5" />
              <input type="number" min="0" required placeholder="Giá bán (VNĐ)" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full border rounded-xl p-2.5" />
              <input type="number" min="0" required placeholder="Số lượng kho" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} className="w-full border rounded-xl p-2.5" />
              <div>
                <label className="block text-sm font-medium mb-1">Hình ảnh sản phẩm {!editingId && '*'}</label>
                <label className="flex items-center justify-center gap-2 border border-dashed rounded-xl p-4 cursor-pointer text-sm text-gray-500">
                  <Upload size={18} /> Chọn hình ảnh
                  <input type="file" accept="image/*" required={!editingId} onChange={handleFileChange} className="hidden" />
                </label>
                {previewUrl && <img src={previewUrl} alt="Xem trước" className="mt-3 h-32 w-full object-cover rounded-lg" />}
              </div>
              <textarea rows="3" placeholder="Mô tả chi tiết" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full border rounded-xl p-2.5" />
              <button type="submit" className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-bold">{editingId ? 'Lưu Thay Đổi' : 'Đăng Sản Phẩm'}</button>
            </form>

            <div className="xl:col-span-2 bg-white rounded-2xl border shadow-sm overflow-hidden">
              <div className="p-4 border-b flex items-center justify-between gap-4">
                <h2 className="font-bold">Danh sách sản phẩm</h2>
                <div className="relative max-w-xs w-full">
                  <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                  <input type="search" placeholder="Tìm sản phẩm..." value={searchProduct} onChange={(e) => setSearchProduct(e.target.value)} className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead><tr className="bg-gray-50 border-b text-sm"><th className="p-3">Ảnh</th><th className="p-3">Sản phẩm</th><th className="p-3">Giá</th><th className="p-3">Kho</th><th className="p-3">Thao tác</th></tr></thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="border-b">
                        <td className="p-3"><img src={product.image_url} alt={product.name} className="w-12 h-12 object-cover rounded" /></td>
                        <td className="p-3 font-medium">{product.name}</td>
                        <td className="p-3 text-red-600">{Number(product.price).toLocaleString()}đ</td>
                        <td className="p-3">{product.stock}</td>
                        <td className="p-3 flex gap-2">
                          <button onClick={() => handleEditClick(product)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded"><Pencil size={16} /></button>
                          <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="overflow-x-auto bg-white rounded-2xl border shadow-sm">
            <table className="w-full text-left">
              <thead><tr className="bg-gray-50 border-b text-sm"><th className="p-3">Mã đơn</th><th className="p-3">Khách hàng</th><th className="p-3">Địa chỉ</th><th className="p-3">Tổng tiền</th><th className="p-3">Trạng thái</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b">
                    <td className="p-3 font-bold">#{order.id}</td>
                    <td className="p-3"><div>{order.customer_name}</div><div className="text-xs text-gray-500">{order.phone}</div></td>
                    <td className="p-3 text-sm">{order.shipping_address}</td>
                    <td className="p-3 font-semibold text-red-600">{Number(order.total_amount).toLocaleString()}đ</td>
                    <td className="p-3"><select value={order.status} onChange={(e) => handleStatusChange(order.id, e.target.value)} className={`border rounded p-1 ${getStatusStyle(order.status)}`}><option value="pending">Chờ xác nhận</option><option value="shipping">Đang giao hàng</option><option value="completed">Đã hoàn thành</option><option value="cancelled">Đã hủy</option></select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* {activeTab === 'users' && <UserManager />} */}

      </main>
    </div>
  );
}
