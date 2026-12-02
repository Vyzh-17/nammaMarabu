require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { isSupabaseConfigured } = require('./config/supabase');
const { isRazorpayConfigured } = require('./services/razorpayService');

const authRoutes = require('./routes/auth');
const artisanRoutes = require('./routes/artisans');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const addressRoutes = require('./routes/addresses');
const orderRoutes = require('./routes/orders');
const reviewRoutes = require('./routes/reviews');
const enquiryRoutes = require('./routes/enquiries');
const adminRoutes = require('./routes/admin');
const aiRoutes = require('./routes/ai');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '6mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ArtisanConnect Marketplace API',
      database: 'Supabase PostgreSQL + PostGIS',
      supabaseConfigured: isSupabaseConfigured(),
      razorpayConfigured: isRazorpayConfigured(),
      geminiEnabled: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/artisans', artisanRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/addresses', addressRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/ai', aiRoutes);

  // Serve built React frontend in production if client/dist exists
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(
      `ArtisanConnect API listening on http://localhost:${PORT} (Supabase configured: ${isSupabaseConfigured()}, Razorpay configured: ${isRazorpayConfigured()})`
    );
  });
}

module.exports = { createApp };
