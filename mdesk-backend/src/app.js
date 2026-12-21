const express = require('express');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();
app.use(express.json());
app.use(cookieParser());

// Uploaded product images are public files: customers' browsers load them from /uploads/...
app.use('/uploads', express.static(env.uploadDir, {
    index: false,
    maxAge: '30d',
    immutable: true,
    setHeaders: res => res.setHeader('X-Content-Type-Options', 'nosniff')
}));

app.use(routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;