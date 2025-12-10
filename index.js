const port = process.env.PORT || 4010;
const express = require('express');
const app = express();
const mongoose = require('mongoose');

const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://juhuh3001_db_user:Espe123@cluster0.olchaay.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongoUri);

const db = mongoose.connection;
db.on('error', (error) => console.error('Mongo connection error:', error));
db.once('open', () => console.log('System connected to MongoDb Database'));
app.use(express.json());

// Public routes (no auth required)
const publicRoutes = require('./routes/public');
app.use('/', publicRoutes);

// Protected API routes (auth required)
const productRoutes = require('./routes/products');
const userRoutes = require('./routes/users');
const orderRoutes = require('./routes/orders');
const authRoutes = require('./routes/auth');
const cartRoutes = require('./routes/cart');
const checkoutRoutes = require('./routes/checkout');
const categoriesRoutes = require('./routes/categories');
const invoicesRoutes = require('./routes/invoices');
const adminRoutes = require('./routes/admin');
const debugRoutes = require('./routes/debug');

app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/debug', debugRoutes);

app.listen(port, '0.0.0.0', () => {
    console.log(`Users service is running on port ${port}`);
});

module.exports = app;