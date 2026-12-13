const express = require('express');
const {GoogleGenAI} = require('@google/genai');
const app = express();
app.use(express.json());
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));
console.log(process.env.GEMINI_API_KEY)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

app.post('/api/chat', async (req, res) => {
    try {
        console.log('Received body:', req.body);
        const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: req.body.prompt,
        });
        res.json({ message: response.text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate response' });
    };
})
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});