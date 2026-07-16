const express = require('express');
const amqp = require('amqplib');
const { Pool } = require('pg');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

const PORT = 3001;
const RABBITMQ_URL = 'amqp://guest:guest@localhost:5673';
const QUEUE_NAME = 'orders_queue';

const pool = new Pool({
  user: 'admin', host: 'localhost', database: 'geodispatch', password: 'password', port: 5433,
});

pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    address VARCHAR(255),
    lat DECIMAL,
    lon DECIMAL
  );
  
  INSERT INTO users (name, address, lat, lon) 
  SELECT 'José Emilio Fonseca Paz', 'La Carolina, Quito, Ecuador', -0.1793, -78.4839
  WHERE NOT EXISTS (SELECT 1 FROM users WHERE name = 'José Emilio Fonseca Paz');
  
  INSERT INTO users (name, address, lat, lon) 
  SELECT 'María Gómez', 'Parque de la 93, Bogotá, Colombia', 4.6766, -74.0483
  WHERE NOT EXISTS (SELECT 1 FROM users WHERE name = 'María Gómez');

  CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer VARCHAR(100),
    destination VARCHAR(255),
    status VARCHAR(50)
  );
`).catch(console.error);

app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM users ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

app.post('/api/orders', async (req, res) => {
    const { customer, destination } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO orders (customer, destination, status) VALUES ($1, $2, $3) RETURNING *',
            [customer, destination, 'CREATED']
        );
        const order = result.rows[0];

        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        
        channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(order)));
        setTimeout(() => connection.close(), 500);
        res.status(201).json({ message: 'Orden generada', order });
    } catch (error) {
        res.status(500).json({ error: 'Error' });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM orders ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

app.listen(PORT, () => console.log(`📦 Orders Service en puerto ${PORT}`));
