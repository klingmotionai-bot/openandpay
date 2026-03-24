const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (the landing page)
app.use(express.static(path.join(__dirname)));

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail', // Assuming Gmail given the app password format
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// API Endpoint to handle offer submissions
app.post('/api/offer', async (req, res) => {
    const { name, email, offer, company, message } = req.body;

    if (!name || !email || !offer || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    if (Number(offer) < 1200) {
        return res.status(400).json({ error: 'Minimum offer price is $1,200.' });
    }

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'youremail@gmail.com', // sender address
            to: process.env.EMAIL_RECEIVER || 'youremail@gmail.com', // Your receiving email
            subject: `New Offer for Openandpay.com from ${name} - $${offer}`,
            text: `
You have received a new offer for Openandpay.com!

Name: ${name}
Email: ${email}
Company: ${company || 'N/A'}
Offer Amount: $${offer}

Message:
${message}
            `,
            html: `
            <h2>New Offer for Openandpay.com!</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Company:</strong> ${company || 'N/A'}</p>
            <p><strong>Offer Amount:</strong> <span style="color: green; font-weight: bold;">$${offer}</span></p>
            <br>
            <p><strong>Message:</strong></p>
            <p style="padding: 10px; background-color: #f4f4f4; border-left: 4px solid #ccc;">${message}</p>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Message sent: %s', info.messageId);
        res.status(200).json({ success: true, message: 'Offer sent successfully' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Failed to send offer. Please try again later.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
