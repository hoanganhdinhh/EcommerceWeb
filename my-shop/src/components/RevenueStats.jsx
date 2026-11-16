// import { useEffect, useState } from 'react';
// import axios from 'axios';
// import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
// import { DollarSign, ShoppingBag, Users } from 'lucide-react';

// export default function RevenueStats() {
//   const [stats, setStats] = useState({
//     total_revenue: 0,
//     total_orders: 0,
//     total_customers: 0,
//     daily_revenue: []
//   });
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     axios.get('http://localhost:5000/api/admin/stats')
//       .then((res) => {
//         const data = res.data || {};
//         setStats({
//           total_revenue: Number(data.total_revenue) || 0,
//           total_orders: Number(data.total_orders) || 0,
//           total_customers: Number(data.total_customers) || 0,
//           daily_revenue: Array.isArray(data.daily_revenue) ? data.daily_revenue : []
//         });
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error('Lỗi tải thống kê:', err);
//         setLoading(false);
//       });
//   }, []);

//   if (loading) return <div className="py-10 text-center">Đang tính toán số liệu...</div>;

//   return (
//     <div className="space-y-8">
//       {/* 3 THẺ TỔNG QUAN */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//         <div className="bg-white p-6 rounded-lg border shadow-sm flex items-center space-x-4">
//           <div className="p-3 bg-green-100 text-green-600 rounded-full">
//             <DollarSign size={28} />
//           </div>
//           <div>
//             <p className="text-sm text-gray-500">Tổng Doanh Thu (Đã hoàn thành)</p>
//             <p className="text-2xl font-bold text-gray-800">
//               {Number(stats.total_revenue).toLocaleString()} VNĐ
//             </p>
//           </div>
//         </div>

//         <div className="bg-white p-6 rounded-lg border shadow-sm flex items-center space-x-4">
//           <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
//             <ShoppingBag size={28} />
//           </div>
//           <div>
//             <p className="text-sm text-gray-500">Tổng Số Đơn Hàng</p>
//             <p className="text-2xl font-bold text-gray-800">{Number(stats.total_orders).toLocaleString()} đơn</p>
//           </div>
//         </div>

//         <div className="bg-white p-6 rounded-lg border shadow-sm flex items-center space-x-4">
//           <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
//             <Users size={28} />
//           </div>
//           <div>
//             <p className="text-sm text-gray-500">Khách Hàng Đăng Ký</p>
//             <p className="text-2xl font-bold text-gray-800">{Number(stats.total_customers).toLocaleString()} tài khoản</p>
//           </div>
//         </div>
//       </div>

//       {/* BIỂU ĐỒ DOANH THU THEO NGÀY */}
//       <div className="bg-white p-6 rounded-lg border shadow-sm">
//         <h3 className="text-lg font-bold text-gray-800 mb-6">
//           Biểu Đồ Doanh Thu Theo Ngày (VNĐ)
//         </h3>

//         {stats.daily_revenue.length === 0 ? (
//           <div className="text-center py-12 text-gray-500">
//             Chưa có đơn hàng nào ở trạng thái <b>"Đã hoàn thành"</b> để vẽ biểu đồ.
//           </div>
//         ) : (
//           <div className="h-80 w-full">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={stats.daily_revenue}>
//                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                 <XAxis dataKey="date" />
//                 <YAxis tickFormatter={(value) => `${(value / 1000).toLocaleString()}k`} />
//                 <Tooltip
//                   formatter={(value) => [`${Number(value).toLocaleString()} VNĐ`, 'Doanh thu']}
//                 />
//                 <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={50} />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import {
  DollarSign,
  ShoppingBag,
  Users,
  TrendingUp,
  Calendar,
  BarChart3
} from 'lucide-react';

export default function RevenueStats() {
  const [stats, setStats] = useState({
    total_revenue: 0,
    total_orders: 0,
    total_customers: 0,
    daily_revenue: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:5000/api/admin/stats')
      .then((res) => {
        const data = res.data || {};
        setStats({
          total_revenue: Number(data.total_revenue) || 0,
          total_orders: Number(data.total_orders) || 0,
          total_customers: Number(data.total_customers) || 0,
          daily_revenue: Array.isArray(data.daily_revenue) ? data.daily_revenue : []
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error('Lỗi tải thống kê:', err);
        setLoading(false);
      });
  }, []);

  // Giao diện khung xương (Skeleton) khi đang tải dữ liệu
  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white h-32 rounded-2xl border border-gray-100" />
          ))}
        </div>
        <div className="bg-white h-96 rounded-2xl border border-gray-100" />
      </div>
    );
  }

  // Tính giá trị trung bình mỗi đơn hàng
  const avgOrderValue = stats.total_orders > 0
    ? Math.round(stats.total_revenue / stats.total_orders)
    : 0;

  return (
    <div className="space-y-8">
      {/* 1. KHU VỰC 3 THẺ CHỈ SỐ TỔNG QUAN (KPI CARDS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Thẻ 1: Tổng Doanh Thu */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Tổng Doanh Thu
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
                {Number(stats.total_revenue).toLocaleString()}đ
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs">
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
              <TrendingUp size={12} /> Thực thu
            </span>
            <span className="text-gray-400">Tính trên đơn đã hoàn thành</span>
          </div>
        </div>

        {/* Thẻ 2: Tổng Số Đơn Hàng */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Tổng Đơn Hàng
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
                {Number(stats.total_orders).toLocaleString()} <span className="text-base font-semibold text-gray-400">đơn</span>
              </h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <ShoppingBag size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs">
            <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full">
              TB: {avgOrderValue.toLocaleString()}đ/đơn
            </span>
            <span className="text-gray-400">Tất cả trạng thái</span>
          </div>
        </div>

        {/* Thẻ 3: Khách Hàng */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Khách Hàng Thành Viên
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
                {Number(stats.total_customers).toLocaleString()} <span className="text-base font-semibold text-gray-400">người</span>
              </h3>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <Users size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs">
            <span className="bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-full">
              Đang hoạt động
            </span>
            <span className="text-gray-400">Tài khoản đã đăng ký</span>
          </div>
        </div>
      </div>

      {/* 2. KHU VỰC BIỂU ĐỒ DOANH THU */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <BarChart3 size={22} />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-gray-900">
                Biểu Đồ Tăng Trưởng Doanh Thu
              </h3>
              <p className="text-xs text-gray-400">
                Thống kê doanh thu theo từng ngày (7 ngày gần nhất có phát sinh giao dịch)
              </p>
            </div>
          </div>

          <div className="inline-flex items-center space-x-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-600">
            <Calendar size={14} className="text-indigo-600" />
            <span>Đơn vị: VNĐ</span>
          </div>
        </div>

        {stats.daily_revenue.length === 0 ? (
          <div className="text-center py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
            <BarChart3 size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-600 font-semibold">Chưa có dữ liệu doanh thu để hiển thị</p>
            <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
              Hãy vào mục <b>Quản Lý Đơn Hàng</b> và chuyển trạng thái một vài đơn hàng sang{' '}
              <span className="text-emerald-600 font-bold">"Đã hoàn thành"</span> để biểu đồ tự động cập nhật.
            </p>
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.daily_revenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                {/* Tạo hiệu ứng màu Gradient cho cột biểu đồ */}
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity={1} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0.8} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(value) => `${(value / 1000).toLocaleString()}k`}
                />
                
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}
                  formatter={(value) => [`${Number(value).toLocaleString()} VNĐ`, 'Doanh thu']}
                />
                
                <Bar
                  dataKey="revenue"
                  fill="url(#colorRevenue)"
                  radius={[8, 8, 0, 0]}
                  barSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
