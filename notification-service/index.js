const WebSocket = require('ws');
const amqp = require('amqplib');
const jwt = require('jsonwebtoken');

const wss = new WebSocket.Server({ port: 3005 });
const clients = new Map();
wss.on('connection', (ws, req) => {
    const token = new URLSearchParams(req.url.slice(1)).get('token');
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
        console.log(`Client connected: User ${userId}`);

        ws.on('close', () => {
            clients.delete(userId);
            console.log(`Client disconnected: User ${userId}`);
        });
    });
});

async function startConsumer() {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue('order_notifications', { durable: true });
        
        console.log("Notification service listening to RabbitMQ...");

        channel.consume('order_notifications', (msg) => {
            if (msg !== null) {
                const content = JSON.parse(msg.content.toString());
                const { userId, message } = content;

                const client = clients.get(userId);
                if (client && client.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify({ type: 'order_notification', message }));
                    console.log(`Sent notification to User ${userId}`);
                }
                
                channel.ack(msg);
            }
        });
    } catch (err) {
        console.error('Failed to connect to RabbitMQ', err);
        setTimeout(startConsumer, 5000);
    }
}

startConsumer();
console.log('Notification WebSocket server started on port 3005');