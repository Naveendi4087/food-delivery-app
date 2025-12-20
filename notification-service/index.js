import WebSocket, { WebSocketServer } from 'ws';
import amqp from 'amqplib';
import jwt from 'jsonwebtoken';

const wss = new WebSocketServer({ port: 3005 });
const clients = new Map();

wss.on('connection', (ws, req) => {
    const token = new URLSearchParams(req.url.split('?')[1]).get('token');
    if (!token) {
        ws.close(1008, "Token required");
        return;
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            ws.close(1008, "Invalid token");
            return;
        }
        const userId = user.userId;
        clients.set(userId, ws);
        
        ws.on('close', () => clients.delete(userId));
    });
});

async function startConsumer() {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue('order_notifications', { durable: true });
        await channel.assertQueue('payment_events', { durable: true });
        
        console.log("Notification service listening for Order and Payment events...");

        channel.consume('order_notifications', (msg) => {
            if (msg !== null) {
                const { userId, message } = JSON.parse(msg.content.toString());
                const client = clients.get(userId);
                if (client?.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify({ type: 'order_notification', message }));
                }
                channel.ack(msg);
            }
        });

        channel.consume('payment_events', (msg) => {
            if (msg !== null) {
                const { userId, orderId, status } = JSON.parse(msg.content.toString());
                const client = clients.get(userId);
                if (client?.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify({ 
                        type: 'order_notification', 
                        message: `Payment ${status} for Order #${orderId}! Chef is starting your meal.` 
                    }));
                }
                channel.ack(msg);
            }
        });
    } catch (err) {
        console.error('RabbitMQ Error:', err.message);
        setTimeout(startConsumer, 5000);
    }
}

await startConsumer();
console.log('Notification WebSocket server started on port 3005');