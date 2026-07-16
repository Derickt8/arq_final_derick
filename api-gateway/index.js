const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());

const swaggerDocument = JSON.parse(fs.readFileSync('./swagger.json', 'utf8'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/api/users', createProxyMiddleware({ target: 'http://localhost:3001', changeOrigin: true }));
app.use('/api/orders', createProxyMiddleware({ target: 'http://localhost:3001', changeOrigin: true }));
app.use('/api/dispatch', createProxyMiddleware({ target: 'http://localhost:3002', changeOrigin: true }));

app.listen(PORT, () => {
    console.log(`🚀 API Gateway en http://localhost:${PORT}`);
});
