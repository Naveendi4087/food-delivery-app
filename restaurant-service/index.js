const express = require('express');
const { Pool } = require('pg');
const cors = require('cors'); 
const app = express();

app.use(cors()); 
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initDb() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS restaurants (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                cuisine VARCHAR(50),
                image_url TEXT
            );
        `);
        await pool.query(`
            CREATE TABLE IF NOT EXISTS menu_items (
                id SERIAL PRIMARY KEY,
                restaurant_id INTEGER REFERENCES restaurants(id),
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price NUMERIC(5, 2),
                image_url TEXT
            );
        `);
        
        const res = await pool.query('SELECT COUNT(*) FROM restaurants');
        if (res.rows[0].count === '0') {
            console.log('Populating database with sample data...');
            await pool.query(`
                INSERT INTO restaurants (name, cuisine, image_url) VALUES 
                ('Pizza Palace', 'Italian', 'https://placehold.co/600x400/E91E63/FFFFFF?text=Pizza+Palace'),
                ('Burger Barn', 'American', 'https://placehold.co/600x400/FF9800/FFFFFF?text=Burger+Barn'),
                ('Sushi Spot', 'Japanese', 'https://placehold.co/600x400/4CAF50/FFFFFF?text=Sushi+Spot');
            `);
            await pool.query(`
                INSERT INTO menu_items (restaurant_id, name, description, price, image_url) VALUES
                (1, 'Margherita Pizza', 'Classic cheese and tomato pizza', 9.99, 'https://placehold.co/100x100/E91E63/FFFFFF?text=Pizza'),
                (1, 'Pepperoni Pizza', 'Pizza with pepperoni and extra cheese', 11.50, 'https://placehold.co/100x100/E91E63/FFFFFF?text=Pizza'),
                (2, 'Classic Burger', 'Beef patty with lettuce, tomato, and cheese', 8.99, 'https://placehold.co/100x100/FF9800/FFFFFF?text=Burger'),
                (2, 'Fries', 'Crispy golden fries', 3.00, 'https://placehold.co/100x100/FF9800/FFFFFF?text=Fries'),
                (3, 'California Roll', 'Crab, avocado, and cucumber', 7.50, 'https://placehold.co/100x100/4CAF50/FFFFFF?text=Sushi'),
                (3, 'Spicy Tuna Roll', 'Tuna with spicy mayo', 8.50, 'https://placehold.co/100x100/4CAF50/FFFFFF?text=Sushi');
            `);
            console.log('Database initialized and sample data inserted.');
        }
    } catch (err) {
        console.error('Error initializing restaurant database:', err);
        setTimeout(initDb, 5000);
    }
}

app.get('/api/restaurants', async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM restaurants ORDER BY name");
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.get('/api/restaurants/:id/menu', async (req, res) => {
    const { id } = req.params;
    try {
        const restaurantRes = await pool.query('SELECT * FROM restaurants WHERE id = $1', [id]);
        if (restaurantRes.rows.length === 0) {
            return res.status(404).send('Restaurant not found');
        }
        const menuRes = await pool.query('SELECT * FROM menu_items WHERE restaurant_id = $1 ORDER BY name', [id]);
        const response = { ...restaurantRes.rows[0], menu: menuRes.rows };
        res.json(response);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.use((err, req, res, next) => {
    console.error(`[Error] ${req.method} ${req.url}:`, err.message);
    res.status(500).json({ 
        error: 'Internal Server Error', 
        message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message 
    });
});

app.listen(3002, () => {
    console.log('Restaurant service listening on port 3002');
    initDb();
});
