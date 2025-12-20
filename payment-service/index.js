const express = require('express');
const amqp = require('amqplib');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let channel;
async function connectRabbitMQ() {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://rabbitmq');
        channel = await connection.createChannel();
        await channel.assertQueue('payment_events', { durable: true });
        console.log('Payment service connected to RabbitMQ');
    } catch (err) {
        console.error('RabbitMQ Error:', err.message);
        setTimeout(connectRabbitMQ, 5000);
    }
}

// Endpoint to simulate "Completing a Payment"
app.post('/api/payments', async (req, res) => {
    const { orderId, userId, amount } = req.body;

    console.log(`Processing payment for Order ${orderId} - Amount: $${amount}`);

    // Simulation: 2-second delay for processing
    setTimeout(async () => {
        const eventData = { 
            orderId, 
            userId, 
            status: 'PAID',
            timestamp: new Date()
        };

        // Emit event to Order Service and Notification Service
        channel.sendToQueue('payment_events', Buffer.from(JSON.stringify(eventData)), { persistent: true });
        
        console.log(`Payment confirmed for Order ${orderId}`);
    }, 2000);

    res.status(202).json({ message: 'Payment processing initiated' });
});

app.listen(3006, () => {
    console.log('Payment service listening on port 3006');
    connectRabbitMQ();
});