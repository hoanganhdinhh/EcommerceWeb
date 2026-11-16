const express = require('express');
const db = require('../config/db');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Image upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    // Generate a unique filename using the current timestamp and the original file extension
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// API adding a new product with image upload
router.post('/products', upload.single('image'), async (req, res) => {
  const { category_id, name, price, stock, description } = req.body;
  
  //create image_url based on whether a file was uploaded or not
  const image_url = req.file 
    ? `http://localhost:5000/uploads/${req.file.filename}` 
    : 'https://placeholder.com';

  try {
    await db.query(
      'INSERT INTO products (category_id, name, price, stock, description, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [category_id || 1, name, price, stock, description, image_url]
    );
    res.status(201).json({ message: 'Thêm sản phẩm thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm sản phẩm', error: error.message });
  }
});

router.put('/products/:id', async (req, res) => {
  const { category_id, name, price, stock, description, image_url } = req.body;
  try {
    await db.query(
      'UPDATE products SET category_id = ?, name = ?, price = ?, stock = ?, description = ?, image_url = ? WHERE id = ?',
      [category_id || 1, name, price, stock, description, image_url, req.params.id]
    );
    res.json({ message: 'Cập nhật sản phẩm thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật sản phẩm', error: error.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Đã xóa sản phẩm!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa sản phẩm', error: error.message });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT orders.*, users.name AS customer_name, users.phone 
      FROM orders 
      JOIN users ON orders.user_id = users.id 
      ORDER BY orders.created_at DESC
    `);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy đơn hàng', error: error.message });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ message: 'Cập nhật trạng thái thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái', error: error.message });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const [orderStats] = await db.query(`
      SELECT 
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) AS total_revenue
      FROM orders
    `);
    const [userStats] = await db.query(`SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'`);
    const [dailyRevenue] = await db.query(`
      SELECT DATE_FORMAT(created_at, '%d/%m') AS date, SUM(total_amount) AS revenue
      FROM orders WHERE status = 'completed'
      GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%d/%m')
      ORDER BY DATE(created_at) ASC LIMIT 7
    `);

    res.json({
      total_revenue: Number(orderStats.total_revenue),
      total_orders: orderStats.total_orders,
      total_customers: userStats.total_customers,
      daily_revenue: dailyRevenue.map(item => ({ date: item.date, revenue: Number(item.revenue) }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thống kê', error: error.message });
  }
});

// API adding a new category
router.post('/categories', async (req, res) => {
  const { name } = req.body;
  // create a slug from the category name for URL-friendly representation
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');
  try {
    await db.query('INSERT INTO categories (name, slug) VALUES (?, ?)', [name, slug]);
    res.status(201).json({ message: 'Thêm danh mục thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm danh mục', error: error.message });
  }
});

// API deleting a category
router.delete('/categories/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Đã xóa danh mục!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa danh mục', error: error.message });
  }
});

// API getting all categories
router.get('/users', async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT 
        users.id, users.name, users.email, users.phone, users.address, users.role, users.created_at,
        COUNT(orders.id) AS total_orders,
        COALESCE(SUM(CASE WHEN orders.status = 'completed' THEN orders.total_amount ELSE 0 END), 0) AS total_spent
      FROM users
      LEFT JOIN orders ON users.id = orders.user_id
      GROUP BY users.id
      ORDER BY users.created_at DESC
    `);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách người dùng', error: error.message });
  }
});

// API updating a user's role
router.put('/users/:id/role', async (req, res) => {
  const { role } = req.body;
  try {
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ message: 'Cập nhật quyền thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật quyền', error: error.message });
  }
});

// API deleting a user
router.delete('/users/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'Đã xóa tài khoản!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa tài khoản', error: error.message });
  }
});

module.exports = router;
