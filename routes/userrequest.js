const express = require('express');
const router = express.Router();
const Request = require('../model/request');

// User sends a request for a trip
router.post('/send-request', async (req, res) => {
    try {
        const { userId, locationId } = req.body;

        if (!userId || !locationId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const newRequest = new Request({ userId, locationId });
        await newRequest.save();

        res.status(201).json({ message: 'Request sent successfully' });
    } catch (error) {
        console.error("Error sending request:", error);
        res.status(500).json({ error: 'Failed to send request' });
    }
});

module.exports = router;
