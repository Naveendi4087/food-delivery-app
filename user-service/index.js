const express = require('express');
const { Pool } = require('pg');
const app = express();
app.use(express.json());

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Function to initialize the database
async function initDb() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100),
                email VARCHAR(100) UNIQUE
            );
        `);
        // Insert sample data if table is empty
        const res = await pool.query('SELECT COUNT(*) FROM users');
        if (res.rows[0].count === '0') {
            await pool.query("INSERT INTO users (name, email) VALUES ('John Doe', 'john.doe@example.com');");
            console.log('User table initialized and sample data inserted.');
        }
    } catch (err) {
        console.error('Error initializing user database:', err);
        // Retry connection after a delay
        setTimeout(initDb, 5000);
    }
}

// API endpoint to get a user
app.get('/users/:id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
        if (result.rows.length > 0) {
            res.json(result.rows[0]);
        } else {
            res.status(404).send('User not found');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

app.listen(3001, () => {
    console.log('User service listening on port 3001');
    initDb();
});
