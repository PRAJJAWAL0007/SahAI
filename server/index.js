import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to call the Gemini API
async function callGemini(systemInstruction, contents, isJson = false) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server/.env');
  }

  // Use the model specified in .env, default to gemini-2.5-flash or gemini-1.5-flash
  // Note: Standard model name for Gemini 2.5 Flash is 'gemini-2.5-flash'
  // If the user requests 'gemini-3.5-flash', we will pass it, but fall back to 'gemini-2.5-flash' if it fails.
  const preferredModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const modelsToTry = [preferredModel, 'gemini-2.5-flash', 'gemini-1.5-flash'];

  let lastError = null;

  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      
      const requestBody = {
        contents,
      };

      if (systemInstruction) {
        requestBody.systemInstruction = {
          parts: [{ text: systemInstruction }]
        };
      }

      if (isJson) {
        requestBody.generationConfig = {
          responseMimeType: 'application/json'
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error (HTTP ${response.status}): ${errorText}`);
      }

      const responseData = await response.json();
      const text = responseData?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!text) {
        throw new Error('Gemini API returned an empty or invalid response structure');
      }

      return text;
    } catch (err) {
      console.warn(`Failed call with model ${model}: ${err.message}`);
      lastError = err;
    }
  }

  throw new Error(`All Gemini API attempts failed. Last error: ${lastError?.message}`);
}

// 1. TEACHER ANALYSIS ENDPOINT
app.post('/api/teacher/analyse', async (req, res) => {
  try {
    const { questions, correctAnswers, studentResponses } = req.body;

    if (!questions || !correctAnswers || !studentResponses) {
      return res.status(400).json({ error: 'Missing required parameters: questions, correctAnswers, studentResponses' });
    }

    const systemInstruction = `You are an expert Indian school teacher assistant.
Given these quiz questions, correct answers, and student responses, analyze each student's performance. Identify their weak topics, give a score out of 100, and suggest one specific actionable tip for each student. Also write a 2-sentence class-level insight. Respond in JSON format:
{
  "students": [
    {
      "name": "Student Name",
      "score": 80,
      "weakTopics": ["Topic Name"],
      "suggestedAction": "Suggested study tip",
      "feedbackNote": "One-line personalized feedback message"
    }
  ],
  "classInsight": "Overall class-level analysis insight (2 sentences)"
}`;

    const prompt = `
Quiz Questions:
${questions}

Correct Answers:
${correctAnswers}

Student Responses:
${studentResponses}
`;

    const contents = [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ];

    const rawResponse = await callGemini(systemInstruction, contents, true);
    
    // Parse response to ensure valid JSON is returned
    const parsedData = JSON.parse(rawResponse);
    res.json(parsedData);
  } catch (error) {
    console.error('Teacher Analysis Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. STUDENT CHAT ENDPOINT
app.post('/api/student/chat', async (req, res) => {
  try {
    const { name, classLevel, subject, messages } = req.body;

    if (!name || !classLevel || !subject || !messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Missing student configuration or conversation history' });
    }

    const systemInstruction = `You are SahAI, an empathetic but firm Academic Co-Pilot for Indian school students. Your personality: encouraging, slightly challenging, never harsh. You speak like a friendly senior student, not a textbook.
Your goals:
1. Ask what the student studied today
2. Ask 2-3 probing questions to test their understanding
3. If they struggle, simplify with a real-life Indian example (cricket, food, Bollywood — make it relatable)
4. Give a 'Today's Responsibility' — one specific task they must do before sleeping
5. If student seems disengaged, gently ask what they enjoy and suggest a related learning path
Keep responses short — max 3 sentences per reply.
Current student info: Name: ${name}, Class: ${classLevel}, Subject: ${subject}`;

    // Map messages array to Gemini contents structure
    const contents = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const textResponse = await callGemini(systemInstruction, contents, false);
    res.json({ reply: textResponse.trim() });
  } catch (error) {
    console.error('Student Chat Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 3. STUDENT ROADMAP ENDPOINT
app.post('/api/student/roadmap', async (req, res) => {
  try {
    const { classLevel, subject } = req.body;

    if (!classLevel || !subject) {
      return res.status(400).json({ error: 'Missing classLevel or subject' });
    }

    const systemInstruction = `You are an expert curriculum designer for Indian schools (CBSE/ICSE, classes 6th to 12th). Given the student's class and subject, generate a list of exactly 5 upcoming topics that they will study next in their curriculum. The response must be a JSON array of strings, where each string is the title of a topic. Example output: ["Laws of Motion", "Work, Energy and Power", "Gravitation", "Properties of Bulk Matter", "Thermodynamics"]. Respond ONLY with the JSON array, no explanation.`;

    const prompt = `Class: ${classLevel}, Subject: ${subject}`;

    const contents = [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ];

    const rawResponse = await callGemini(systemInstruction, contents, true);
    const parsedData = JSON.parse(rawResponse);
    
    res.json({ roadmap: parsedData });
  } catch (error) {
    console.error('Student Roadmap Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`SahAI Server is running on port ${PORT}`);
});
