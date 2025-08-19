const express = require('express');
const app = express();
app.use(express.json());

app.post('/notifications', (req, res) => {
    console.log(`Sending notification: "${req.body.message}"`);
    res.status(200).send('Notification sent');
});

app.listen(3004, () => console.log('Notification service listening on port 3004'));