const express = require('express');
const axios = require('axios');
const { Pool } = require('pg');
const app = express();
app.use(express.json());

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Initialize DB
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

// API endpoint to create an order
app.post('/orders', async (req, res) => {
    const { userId, restaurantId, items } = req.body;
    try {
        // Save order to the database
        await pool.query(
            'INSERT INTO orders (user_id, restaurant_id, items) VALUES ($1, $2, $3)',
            [userId, restaurantId, items]
        );
        console.log('Order saved to database:', req.body);

        // Asynchronously call the notification service
        axios.post('http://notification-service:3004/notifications', {
            message: `New order created for user ${userId}`
        }).catch(err => console.error("Failed to send notification:", err.message));

        res.status(201).send('Order created');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.listen(3003, () => {
    console.log('Order service listening on port 3003');
    initDb();
});