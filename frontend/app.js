import { setupChatUI, addAiMessage, addUserMessage } from './components/chatUI.js';
import { setupPlantForm } from './components/plantForm.js';
import { setupImageUpload } from './components/imageUpload.js';

// Global State
export const state = {
    location: { lat: null, lon: null },
    chatHistory: [],
    plantImageFile: null
};

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
    
    // Check if geolocation is possible
    const locationBtn = document.getElementById("getLocationBtn");
    locationBtn.addEventListener("click", requestLocationAccess);

    // Initialize individual modules
    setupChatUI();
    setupPlantForm();
    setupImageUpload();
});

function requestLocationAccess() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                state.location.lat = position.coords.latitude;
                state.location.lon = position.coords.longitude;
                document.getElementById('getLocationBtn').innerHTML = '<i class="fa-solid fa-check"></i> Location Set';
                document.getElementById('getLocationBtn').style.color = '#00FF88';
                document.getElementById('getLocationBtn').style.borderColor = '#00FF88';
                addAiMessage("Great! I now have your general location. This helps me fetch accurate weather data for your plant care plans.");
            },
            (error) => {
                console.error("Location error", error);
                addAiMessage("No worries! If you don't want to share your location, I will just give generalized advice.");
            }
        );
    } else {
        addAiMessage("Geolocation is not supported by your browser.");
    }
}
