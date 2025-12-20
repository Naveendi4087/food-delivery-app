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
                prices NUMERIC(10, 2)[],
                status VARCHAR(20) DEFAULT 'PENDING',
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
    const token = authHeader?.split(' ')[1];
    
    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};
async function startPaymentConsumer() {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL);
        const channelLocal = await connection.createChannel();
        await channelLocal.assertQueue('payment_events', { durable: true });

        channelLocal.consume('payment_events', async (msg) => {
            if (msg !== null) {
                const { orderId, status } = JSON.parse(msg.content.toString());
                
                await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, orderId]);
                console.log(`Order ${orderId} updated to ${status}`);
                
                channelLocal.ack(msg);
            }
        });
    } catch (err) { 
        console.error('Payment Consumer Error:', err.message);
        setTimeout(startPaymentConsumer, 5000); 
    }
}
app.post('/api/orders', verifyToken, async (req, res) => {
    const { restaurantId, items } = req.body; 
    const userId = req.user.userId;
    const itemNames = items.map(i => i.name);
    const itemPrices = items.map(i => i.price);

    try {
        const result = await pool.query(
            'INSERT INTO orders (user_id, restaurant_id, items, prices) VALUES ($1, $2, $3, $4) RETURNING id',
            [userId, restaurantId, itemNames, itemPrices]
        );

        const orderId = result.rows[0].id;

        const message = { userId, message: `Order #${orderId} accepted! Total items: ${items.length}` };
        channel.sendToQueue('order_notifications', Buffer.from(JSON.stringify(message)), { persistent: true });

        res.status(201).json({ 
            message: 'Order created successfully', 
            orderId: orderId 
        });
    } catch (err) {
        console.error('Order creation error:', err);
        res.status(500).send('Server error');
    }
});
app.get('/api/orders', verifyToken, async (req, res) => {
    const userId = req.user.userId;
    try {
        const result = await pool.query(
            'SELECT id, restaurant_id, items, prices, status, created_at FROM orders WHERE user_id = $1 ORDER BY created_at DESC', 
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Order retrieval error:', err);
        res.status(500).send('Server error');
    }
});
app.use((err, req, res, next) => {
    console.error(`[Fatal Error] ${req.method} ${req.url}:`, err.message);
    res.status(500).json({ 
        error: 'Internal Server Error', 
        message: process.env.NODE_ENV === 'production' ? 'Internal processing error' : err.message 
    });
});

app.listen(3003, () => {
    console.log('Order service listening on port 3003');
    initDb();
    connectRabbitMQ();
    startPaymentConsumer();
});