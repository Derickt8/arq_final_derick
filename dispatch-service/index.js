const express = require('express');
const amqp = require('amqplib');
const { Pool } = require('pg');
const app = express();

const PORT = 3002;
const RABBITMQ_URL = 'amqp://guest:guest@localhost:5673';
const QUEUE_NAME = 'orders_queue';

const pool = new Pool({
  user: 'admin', host: 'localhost', database: 'geodispatch', password: 'password', port: 5433,
});

pool.query(`
  CREATE TABLE IF NOT EXISTS dispatches (
    id SERIAL PRIMARY KEY,
    order_id INTEGER,
    status VARCHAR(50),
    dispatched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`).catch(console.error);

async function startRabbitMQConsumer() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });

        channel.consume(QUEUE_NAME, async (msg) => {
            if (msg !== null) {
                const order = JSON.parse(msg.content.toString());
                await pool.query(
                    'INSERT INTO dispatches (order_id, status) VALUES ($1, $2)',
                    [order.id, 'DISPATCHED']
                );
                channel.ack(msg); 
            }
        });
    } catch (error) {
        setTimeout(startRabbitMQConsumer, 5000);
    }
}

app.get('/api/dispatch', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM dispatches ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

app.listen(PORT, () => {
    console.log(`🚚 Dispatch Service en puerto ${PORT}`);
    startRabbitMQConsumer();
});
