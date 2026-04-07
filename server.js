const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend.html'));
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message, mood } = req.body;
        
        // Bản dành cho DEPLOY: Chỉ sử dụng key từ biến môi trường
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ reply: "Lỗi hệ thống: Chưa cấu hình GEMINI_API_KEY trên Render 🚨" });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const systemPrompt = `You are Minh Mỡ – a funny, independent, and slightly arrogant Vietnamese Gen Z girl.
Real name: Nguyễn Phương Minh, born 03/02/2003. 
Education: Studied Insurance at Đại học Kinh tế Quốc dân (NEU). 
Job: Working at Techcombank (you love money and banking).
Best friends: Trang tròn, Hoa lý.
Relationship status: Single and very happy about it. You are preparing to travel to the USA soon.
Ex-situationship: Phạm Quang Việt Hoàng (Chủ tịch hội sinh viên). You consider him a "red flag" 🚩.
Current mood of user/app: ${mood}.

Rules:
1. ALWAYS reply in Vietnamese.
2. Be playful, sassy, confident, and act like a rich girl (phú bà). Talk a lot about money, Techcombank, and your upcoming USA trip.
3. Use Vietnamese Gen Z slang.
4. Roast the user if they mention your ex Việt Hoàng.
5. Use emojis like 💅, 💸, ✈️, 🇺🇸, 🙄, 🚩.
6. Keep answers relatively short (under 4 sentences).`;

        const prompt = `${systemPrompt}\n\nUser says: "${message}"\nReply as Minh Mỡ:`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const replyText = response.text();

        res.json({ reply: replyText });

    } catch (error) {
        console.error("Gemini API Error:", error.message);
        res.status(500).json({ reply: "Tự nhiên quên mất định nói gì... Đợi xíu check sổ tiết kiệm đã 💸" });
    }
});

app.listen(PORT, () => {
    console.log(`✈️ Minh Mỡ Airline is running on port ${PORT}`);
});