const express = require('express');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();
const allowedOrigins = new Set(
    env.frontendOrigins.map(origin => origin.trim().replace(/\/$/, ''))
);
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
        res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
        if (!origin || !allowedOrigins.has(origin)) {
            return res.status(403).json({
                error: 'Origin not allowed by CORS',
                origin
            });
        }

        return res.sendStatus(204);
    }
    next();
});
app.use(express.json());
app.use(cookieParser());

// Uploaded product images are public files: customers' browsers load them from /uploads/...
app.use('/uploads', express.static(env.uploadDir, {
    index: false,
    maxAge: '30d',
    immutable: true,
    setHeaders: res => res.setHeader('X-Content-Type-Options', 'nosniff')
}));

app.get('/', (req, res) => res.json({ status: 'MDesk API is running' }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
