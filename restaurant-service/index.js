const express = require('express');
const { Pool } = require('pg');
const app = express();
app.use(express.json());

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Initialize DB (No changes to this function)
async function initDb() {
    try {
        await pool.query(`CREATE TABLE IF NOT EXISTS restaurants (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, cuisine VARCHAR(50));`);
        await pool.query(`CREATE TABLE IF NOT EXISTS menu_items (id SERIAL PRIMARY KEY, restaurant_id INTEGER REFERENCES restaurants(id), name VARCHAR(100) NOT NULL, description TEXT, price NUMERIC(5, 2));`);
        const res = await pool.query('SELECT COUNT(*) FROM restaurants');
        if (res.rows[0].count === '0') {
            console.log('Populating database with sample data...');
            await pool.query("INSERT INTO restaurants (name, cuisine) VALUES ('Pizza Palace', 'Italian'), ('Burger Barn', 'American'), ('Sushi Spot', 'Japanese');");
            await pool.query(`
                INSERT INTO menu_items (restaurant_id, name, description, price) VALUES
                (1, 'Margherita Pizza', 'Classic cheese and tomato pizza', 9.99),
                (1, 'Pepperoni Pizza', 'Pizza with pepperoni and extra cheese', 11.50),
                (2, 'Classic Burger', 'Beef patty with lettuce, tomato, and cheese', 8.99),
                (2, 'Fries', 'Crispy golden fries', 3.00),
                (3, 'California Roll', 'Crab, avocado, and cucumber', 7.50),
                (3, 'Spicy Tuna Roll', 'Tuna with spicy mayo', 8.50);
            `);
            console.log('Database initialized and sample data inserted.');
        }
    } catch (err) {
        console.error('Error initializing restaurant database:', err);
        setTimeout(initDb, 5000);
    }
}

// --- API ENDPOINTS ---

// ** NEW **: Get all restaurants
app.get('/restaurants', async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM restaurants ORDER BY name");
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// Search for restaurants by name
app.get('/restaurants/search', async (req, res) => {
    const searchQuery = req.query.name;
    if (!searchQuery) {
        return res.status(400).send('A search query name is required.');
    }
    try {
        const result = await pool.query("SELECT * FROM restaurants WHERE name ILIKE $1", [`%${searchQuery}%`]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// Get a specific restaurant and its full menu
app.get('/restaurants/:id/menu', async (req, res) => {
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

app.listen(3002, () => {
    console.log('Restaurant service listening on port 3002');
    initDb();
});
