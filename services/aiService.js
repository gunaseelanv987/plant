const { HfInference } = require('@huggingface/inference');
const Groq = require('groq-sdk');
require('dotenv').config();

// MOCK APIs initialized if keys are missing to ensure app runs in CodeSandbox
const MOCK_MODE = !process.env.GROQ_API_KEY;

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'mock_key' });
const hf = new HfInference(process.env.HF_ACCESS_TOKEN || 'mock_token');

const generateCompletion = async (systemPrompt, userMessages) => {
    if (MOCK_MODE) {
        return "This is a simulated AI response. Please add a GROQ_API_KEY to your .env file for real responses. Plant looks mostly healthy but needs more water given the recent climate. Organic compost is recommended.";
    }
    
    try {
        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant", // Updated to supported Groq model
            messages: [
                { role: "system", content: systemPrompt },
                ...userMessages
            ],
            temperature: 0.3, // keep it grounded and reliable
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error("Groq API Error:", error);
        throw new Error("Failed to communicate with AI.");
    }
};

const analyzeImageNet = async (imageBuffer) => {
    if (MOCK_MODE || !process.env.HF_ACCESS_TOKEN) {
        return [{ label: "healthy monstera", score: 0.95 }, { label: "spider mites", score: 0.03 }];
    }
    
    try {
        // Using the latest v4 SDK which correctly maps to the new router endpoints 
        // Adding the explicit image/jpeg MIME type fixes the "No content type" error
        const result = await hf.imageClassification({
            model: 'google/vit-base-patch16-224',
            data: new Blob([imageBuffer], { type: 'image/jpeg' })
        });
        return result;
    } catch (error) {
        console.error("HF Inference Error:", error);
        throw new Error("Failed to analyze image.");
    }
};

module.exports = {
    generateCompletion,
    analyzeImageNet
};
