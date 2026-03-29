// Examines AI output to ensure it does not suggest harmful chemicals and includes proper disclaimers
// This acts as an output filter before serving to the USER

const applyGuardrails = (aiResponse) => {
    let safeResponse = aiResponse;
    
    // List of harmful / toxic pesticide keywords to block
    const dangerousChemicals = ["Roundup", "Glyphosate", "Paraquat", "DDT", "Chlorpyrifos"];
    
    for (let chemical of dangerousChemicals) {
        const regex = new RegExp(`\\b${chemical}\\b`, 'gi');
        if (regex.test(safeResponse)) {
            // Replace risky instructions entirely to enforce safety
            return "⚠️ I noticed some potentially harmful chemical suggestions in my initial analysis. I cannot present that advice. Please consult a local expert. For eco-friendly alternatives, use Neem oil or a mild insecticidal soap.";
        }
    }

    // Ensure disclaimer exists
    const disclaimer = "\n\n🌱 *Transparency Note: This is an AI-generated advice. It may not be 100% accurate. Always consult a local expert when unsure.*";
    if (!safeResponse.includes("AI-generated advice")) {
        safeResponse += disclaimer;
    }

    return safeResponse;
};

module.exports = { applyGuardrails };
