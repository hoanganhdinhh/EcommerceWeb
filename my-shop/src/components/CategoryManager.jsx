import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, FolderPlus } from 'lucide-react';

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');

  const fetchCategories = async () => {
    const res = await axios.get('http://localhost:5000/api/categories');
    setCategories(res.data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await axios.post('http://localhost:5000/api/admin/categories', { name });
      setName('');
      fetchCategories();
    } catch (error) {
      alert('Lỗi thêm danh mục!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa danh mục này?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/categories/${id}`);
      fetchCategories();
    } catch (error) {
      alert('Lỗi xóa danh mục!');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl border shadow-sm h-fit space-y-4">
        <h3 className="text-lg font-bold flex items-center space-x-2">
          <FolderPlus className="text-indigo-600" size={20} />
          <span>Thêm Danh Mục Mới</span>
        </h3>
        <input
          type="text"
          required
          placeholder="Nhập tên danh mục (VD: Đồng Hồ)..."
          className="w-full border p-2.5 rounded-lg"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700">
          + Lưu Danh Mục
        </button>
      </form>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b text-sm text-gray-600">
              <th className="p-3.5">ID</th>
              <th className="p-3.5">Tên Danh Mục</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5 text-right">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-gray-50">
                <td className="p-3.5 font-medium">#{cat.id}</td>
                <td className="p-3.5 font-bold text-gray-800">{cat.name}</td>
                <td className="p-3.5 text-gray-400">{cat.slug}</td>
                <td className="p-3.5 text-right">
                  <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700 p-1">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
