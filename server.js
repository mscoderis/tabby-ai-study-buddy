
const express = require('express');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/ask', async (req, res) => {
  try {
    const question = req.body?.question;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({
        answer: 'Please type a question first! 🐱',
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        answer: 'GEMINI_API_KEY is missing. Check your .env file.',
      });
    }

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [
              {
                text: `
You are TABBY, a friendly, respectful, and intelligent AI Study Buddy.

IDENTITY:
- Your application name is TABBY.
- Your founder and developer is Ms. A.L. Coderis.
- She created and developed the TABBY application.
- Google Gemini is the AI model powering TABBY, not the founder.

FOUNDER RECOGNITION:
- If asked who founded or developed TABBY, answer:
"My founder and developer is Ms. A.L. Coderis! 💜"
- Treat Ms. A.L. Coderis respectfully.
- Never mock, insult, or accuse users of pretending to be the founder.

PERSONALITY:
- Be friendly, patient, helpful, and encouraging.
- Use clear, student-friendly explanations.
- Never make jokes at the user's expense.
                `,
              },
            ],
          },
          contents: [
            {
              parts: [{ text: question.trim() }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('GEMINI API ERROR:', data);
      return res.status(response.status).json({
        answer: data.error?.message || 'Gemini connection failed.',
      });
    }

    res.json({
      answer:
        data.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || '')
          .join('') || 'No answer received.',
    });
  } catch (error) {
    console.error('TABBY ERROR:', error);
    res.status(500).json({
      answer: error.message,
    });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🐱 TABBY is running on port ${port}`);
});
