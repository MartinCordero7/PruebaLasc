const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/cart/:userId - get user's cart
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('cart');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ cart: user.cart || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/cart/:userId - replace user's cart
router.post('/:userId', async (req, res) => {
  try {
    const { cart } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.cart = Array.isArray(cart) ? cart : [];
    await user.save();
    res.json({ cart: user.cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
