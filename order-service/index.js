const express = require('express');
const { Pool } = require('pg');
const amqp = require('amqplib');
const jwt = require('jsonwebtoken');
const cors = require('cors'); 
const app = express();

app.use(cors()); 
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

let channel;
async function connectRabbitMQ() {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertQueue('order_notifications', { durable: true });
        console.log('Order service connected to RabbitMQ');
    } catch (err) {
        console.error('Failed to connect to RabbitMQ', err);
        setTimeout(connectRabbitMQ, 5000);
    }
}
async function initDb() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                user_id INT,
                restaurant_id INT,
                items TEXT[],
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Order table initialized.');
    } catch (err) {
        console.error('Error initializing order database:', err);
        setTimeout(initDb, 5000);
    }
}

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

app.post('/orders', verifyToken, async (req, res) => {
    const { restaurantId, items } = req.body;
    const userId = req.user.userId;
    try {
        await pool.query(
            'INSERT INTO orders (user_id, restaurant_id, items) VALUES ($1, $2, $3)',
            [userId, restaurantId, items]
        );
        const message = { userId, message: `Your order has been placed successfully!` };
        channel.sendToQueue('order_notifications', Buffer.from(JSON.stringify(message)), { persistent: true });
        res.status(201).send('Order created');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.get('/orders', verifyToken, async (req, res) => {
    const userId = req.user.userId;
    try {
        const result = await pool.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.listen(3003, () => {
    console.log('Order service listening on port 3003');
    initDb();
    connectRabbitMQ();
});