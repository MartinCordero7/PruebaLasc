const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { sendMail } = require('../utils/email');

function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]); });
}

// POST /api/checkout - purchase cart items atomically
router.post('/', async (req, res) => {
  const userId = req.body.userId;
  const { items, resumen, shipping } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const MAX_TX_RETRIES = 3;
  let attempt = 0;
  let finalErr = null;
  let committedOrder = null;
  let committedUser = null;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  while (attempt < MAX_TX_RETRIES) {
    attempt += 1;
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        for (const it of items) {
          const prodId = it.id;
          const qty = parseInt(it.cantidad || it.cant || it.quantity || it.cantidad, 10) || 0;
          if (qty <= 0) throw new Error('Invalid quantity');
          
          let product = null;
          try {
            if (mongoose.Types.ObjectId.isValid(prodId)) {
              product = await Product.findById(prodId).session(session);
            }
          } catch (e) {
            // ignore
          }

          if (!product) {
            product = await Product.findOne({ $or: [{ nombre: prodId }, { codigo: prodId }] }).session(session);
          }

          if (!product) throw new Error(`Product not found: ${prodId}`);
          if ((product.stock || 0) < qty) throw new Error(`Insufficient stock for ${product.nombre}`);

          product.stock = product.stock - qty;
          await product.save({ session });
        }

        const order = new Order({
          userId,
          items,
          resumen: resumen || {},
          estado: 'confirmado',
          fecha: new Date()
        });

        await order.save({ session });

        const user = await User.findById(userId).session(session);
        if (user) {
          user.orders = user.orders || [];
          user.orders.push({ orderId: order._id, codigo: order.id, fecha: order.fecha, resumen: order.resumen });
          user.cart = [];
          await user.save({ session });
        }

        committedOrder = order;
        committedUser = user;
      });

      session.endSession();

      (async () => {
        try {
          if (committedUser && committedUser.email) {
            const base = process.env.APP_BASE_URL || `http://localhost:${process.env.PORT||4000}`;
            const invoiceLink = `${base}/confirmacion.html?orderId=${committedOrder._id}`;
            const html = `<p>Hola ${escapeHtml(committedUser.nombre || committedUser.email)},</p>
              <p>Gracias por tu compra. Puedes ver tu factura en el siguiente enlace:</p>
              <p><a href="${invoiceLink}">Ver factura</a></p>`;
            await sendMail({ to: committedUser.email, subject: 'Tu compra en Tatylu - Factura', html });
          }
        } catch (e) {
          console.error('Error sending invoice email:', e);
        }
      })();

      return res.json({ success: true, orderId: committedOrder._id, orderCode: committedOrder.id });
    } catch (err) {
      try { await session.abortTransaction(); } catch (e) { /* ignore */ }
      session.endSession();
      finalErr = err;
      const isTransient = (err && typeof err.hasErrorLabel === 'function' && (err.hasErrorLabel('UnknownTransactionCommitResult') || err.hasErrorLabel('TransientTransactionError')))
        || (err && err.message && err.message.includes('Write conflict'));
      if (isTransient && attempt < MAX_TX_RETRIES) {
        const backoffMs = 100 * attempt;
        await sleep(backoffMs);
        continue;
      }
      break;
    }
  }

  res.status(400).json({ error: (finalErr && finalErr.message) || 'Checkout failed' });
});

module.exports = router;
