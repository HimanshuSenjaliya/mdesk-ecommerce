const path = require('path');
require('dotenv').config();

module.exports = {
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
  // Secret code required to create an admin account from the signup screen. Empty = admin signup is disabled.
  adminSignupCode: process.env.ADMIN_SIGNUP_CODE || '',
  frontendOrigins: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map(value => value.trim()).filter(Boolean),
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mdesk'
  },
  // Folder where uploaded product images are saved (served at /uploads). Override with UPLOAD_DIR in .env.
  uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads')
};
