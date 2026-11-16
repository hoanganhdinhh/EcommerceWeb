const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// Tạo HTTP server bọc lấy Express app
const server = http.createServer(app);

// Khởi tạo Socket.IO và cho phép React (localhost:5173) kết nối
const io = new Server(server, {
  cors: {
    origin: '*', // Cho phép mọi nguồn kết nối trong lúc dev
    methods: ['GET', 'POST']
  }
});

// LẮNG NGHE SỰ KIỆN CHAT REAL-TIME
// 1. CẬP NHẬT SỰ KIỆN SOCKET.IO (Tự động lưu vào SQL)
io.on('connection', (socket) => {
  socket.on('join_room', (room) => {
    socket.join(room);
  });

  socket.on('send_message', async (data) => {
    try {
      // Lưu tin nhắn mới vào bảng messages trong SQL
      await db.query(
        'INSERT INTO messages (room, sender_name, role, message, time) VALUES (?, ?, ?, ?, ?)',
        [data.room, data.senderName, data.role, data.message, data.time]
      );

      // Phát tin nhắn real-time cho phòng chat và thông báo Admin
      io.to(data.room).emit('receive_message', data);
      io.emit('admin_notification', data);
    } catch (error) {
      console.error('Lỗi lưu tin nhắn SQL:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('Ngắt kết nối chat:', socket.id);
  });
});

// 2. THÊM API LẤY LỊCH SỬ CHAT CỦA 1 PHÒNG (Dùng cho khách hàng)
app.get('/api/messages/:room', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT room, sender_name AS senderName, role, message, time FROM messages WHERE room = ? ORDER BY id ASC',
      [req.params.room]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tải lịch sử chat', error: error.message });
  }
});

// 3. THÊM API LẤY TẤT CẢ CÁC PHÒNG CHAT & TIN NHẮN (Dùng cho Admin)
app.get('/api/admin/messages', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT room, sender_name AS senderName, role, message, time FROM messages ORDER BY id ASC'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tải danh sách chat Admin', error: error.message });
  }
});


// Gắn các file route con (Nếu bạn đã tạo 2 file này trong thư mục server/routes)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));

// 1. API Lấy tất cả danh mục (Sửa lỗi 404)
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories');
    res.json(rows);
  } catch (error) {
    console.error('Lỗi SQL categories:', error);
    res.status(500).json({ message: 'Lỗi lấy danh mục', error: error.message });
  }
});

// 2. API Lấy tất cả sản phẩm (Sửa lỗi 500)
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products');
    res.json(rows);
  } catch (error) {
    console.error('Lỗi SQL products:', error);
    res.status(500).json({ message: 'Lỗi lấy sản phẩm', error: error.message });
  }
});

// 3. API Lấy chi tiết 1 sản phẩm
app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT products.*, categories.name AS category_name 
      FROM products 
      LEFT JOIN categories ON products.category_id = categories.id 
      WHERE products.id = ?
    `, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Lỗi SQL product detail:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

// 4. API Tạo đơn hàng mới
app.post('/api/orders', async (req, res) => {
  const { user_id, total_amount, shipping_address, items } = req.body;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [orderResult] = await connection.query(
      'INSERT INTO orders (user_id, total_amount, shipping_address) VALUES (?, ?, ?)',
      [user_id, total_amount, shipping_address]
    );
    const orderId = orderResult.insertId;

    for (let item of items) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await connection.commit();
    res.status(201).json({ message: 'Đặt hàng thành công', orderId });
  } catch (error) {
    await connection.rollback();
    console.error('Lỗi SQL tạo đơn:', error);
    res.status(500).json({ message: 'Đặt hàng thất bại', error: error.message });
  } finally {
    connection.release();
  }
});

// 5. API Lấy lịch sử đơn hàng của 1 user
app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.params.userId]
    );

    for (let order of orders) {
      const [items] = await db.query(`
        SELECT order_items.*, products.name, products.image_url 
        FROM order_items 
        JOIN products ON order_items.product_id = products.id 
        WHERE order_items.order_id = ?
      `, [order.id]);
      order.items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error('Lỗi SQL lịch sử đơn:', error);
    res.status(500).json({ message: 'Lỗi lấy lịch sử đơn hàng', error: error.message });
  }
});

// 7. API Lấy danh sách đánh giá của 1 sản phẩm
app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const [reviews] = await db.query(`
      SELECT reviews.*, users.name AS user_name 
      FROM reviews 
      JOIN users ON reviews.user_id = users.id 
      WHERE reviews.product_id = ? 
      ORDER BY reviews.created_at DESC
    `, [req.params.id]);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy đánh giá', error: error.message });
  }
});

// 8. API Gửi đánh giá mới cho sản phẩm
app.post('/api/products/:id/reviews', async (req, res) => {
  const { user_id, rating, comment } = req.body;
  try {
    await db.query(
      'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [req.params.id, user_id, rating, comment]
    );
    res.status(201).json({ message: 'Cảm ơn bạn đã đánh giá sản phẩm!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi gửi đánh giá', error: error.message });
  }
});

server.listen(5000, () => console.log('Server đang chạy tại http://localhost:5000'));
