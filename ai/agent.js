const fs = require('fs');
const path = require('path');
const { generateCompletion } = require('../services/aiService');

const loadPrompt = (filename) => {
    return fs.readFileSync(path.join(__dirname, 'prompts', filename), 'utf8');
};

const SYSTEM_PROMPT = loadPrompt('systemPrompt.txt');
const DISEASE_PROMPT = loadPrompt('diseasePrompt.txt');
const CARE_PROMPT = loadPrompt('carePrompt.txt');
const MARKET_PROMPT = loadPrompt('marketplacePrompt.txt');

const evaluateDisease = async (plantDescription) => {
    const customizedPrompt = DISEASE_PROMPT.replace('{plant_description}', plantDescription);
    return await generateCompletion(SYSTEM_PROMPT, [{ role: "user", content: customizedPrompt }]);
};

const recommendCare = async (plantType, weatherInfo) => {
    let customizedPrompt = CARE_PROMPT
        .replace('{plant}', plantType)
        .replace('{temperature}', weatherInfo.temperature)
        .replace('{humidity}', weatherInfo.humidity)
        .replace('{rain}', weatherInfo.rain ? "raining" : "dry conditions");
    
    return await generateCompletion(SYSTEM_PROMPT, [{ role: "user", content: customizedPrompt }]);
};

const generalChat = async (messageHistory) => {
    return await generateCompletion(SYSTEM_PROMPT, messageHistory);
};

const suggestMarketplace = async (plantType, location) => {
    const customizedPrompt = MARKET_PROMPT
        .replace('{plant}', plantType)
        .replace('{location}', location || "Unknown Region");
    return await generateCompletion(SYSTEM_PROMPT, [{ role: "user", content: customizedPrompt }]);
};

module.exports = {
    evaluateDisease,
    recommendCare,
    generalChat,
    suggestMarketplace
};
