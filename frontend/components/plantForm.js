import { state } from '../app.js';
import { addAiMessage } from './chatUI.js';

export function setupPlantForm() {
    const getCareBtn = document.getElementById('getCareBtn');
    const getMarketBtn = document.getElementById('getMarketBtn');
    const plantNameInput = document.getElementById('plantName');
    const careResults = document.getElementById('careResults');

    // Care Recommendation
    getCareBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const plantName = plantNameInput.value.trim();
        if (!plantName) return alert("Please enter a plant name.");
        
        showLoadingState(careResults, "Fetching local weather & generating care plan...");

        try {
            const response = await fetch('/api/weather/care', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    plantType: plantName,
                    lat: state.location.lat,
                    lon: state.location.lon
                })
            });
            const data = await response.json();
            
            if (response.ok) {
                renderCarePlan(data, careResults);
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            careResults.innerHTML = `<span style="color: #ff6b6b">Error: ${error.message}</span>`;
        }
    });

    // Market / Harvest Suggestion
    getMarketBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const plantName = plantNameInput.value.trim();
        if (!plantName) return alert("Please enter a plant name before searching markets.");
        
        showLoadingState(careResults, "Finding local harvest and market strategies...");

        try {
            const response = await fetch('/api/market/suggest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    plantType: plantName,
                    location: (state.location.lat && state.location.lon) ? "Local Region" : null
                })
            });
            const data = await response.json();
            
            if (response.ok) {
                renderMarkdown(data.marketplaceOptions, careResults);
                addAiMessage("I've analyzed market opportunities for " + plantName + " in your area! See the logistics panel.");
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            careResults.innerHTML = `<span style="color: #ff6b6b">Error: ${error.message}</span>`;
        }
    });
}

function showLoadingState(container, text) {
    container.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="color: var(--secondary)"></i> ${text}`;
    container.style.display = 'block';
}

function renderCarePlan(data, container) {
    let HTML = `<h4>🌤️ Local Weather Context</h4>`;
    HTML += `<p>Temp: <b>${data.weather.temperature || '--'}°C</b> | Humidity: <b>${data.weather.humidity || '--'}%</b></p><hr style="border:0; border-bottom:1px solid rgba(255,255,255,0.1); margin: 8px 0;">`;
    
    // Convert basic markdown to HTML
    let mdText = data.recommendation
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.*?)\*/g, '<i>$1</i>')
        .replace(/\n/g, '<br>');
        
    HTML += `<div style="margin-top:12px;">${mdText}</div>`;
    
    container.innerHTML = HTML;
    container.style.display = 'block';
}

function renderMarkdown(text, container) {
    let mdText = text
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.*?)\*/g, '<i>$1</i>')
        .replace(/\n/g, '<br>');
    container.innerHTML = `<h4>🛒 Market & Harvest Logistics</h4><div style="margin-top:12px;">${mdText}</div>`;
    container.style.display = 'block';
}
