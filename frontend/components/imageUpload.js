import { addAiMessage } from './chatUI.js';

export function setupImageUpload() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const imagePreview = document.getElementById('imagePreview');
    const uploadSection = document.getElementById('uploadSection');
    const analysisResults = document.getElementById('analysisResults');
    const predictionBadges = document.getElementById('predictionBadges');

    // Click to upload
    dropZone.addEventListener('click', () => fileInput.click());

    // Drag and Drop Effects
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('drag-over'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('drag-over'), false);
    });

    // Handle Drop
    dropZone.addEventListener('drop', (e) => {
        let dt = e.dataTransfer;
        let files = dt.files;
        handleFiles(files);
    });

    // Handle Select
    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length === 0) return;
        const file = files[0];
        if (!file.type.startsWith('image/')) {
            addAiMessage("Please upload a valid image file.");
            return;
        }

        // Show Preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);

        // Upload and Analyze
        uploadAndAnalyzeImage(file);
    }

    async function uploadAndAnalyzeImage(file) {
        addAiMessage(`Recieved image: ${file.name}. Let me take a look... 🔍`);
        
        const formData = new FormData();
        formData.append('plantImage', file);

        try {
            const response = await fetch('/api/plants/upload', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            
            if (response.ok) {
                displayImageNetResults(data.predictions);
                
                // Further analyze disease via Groq
                if (data.predictions && data.predictions.length > 0) {
                    const topLabel = data.predictions[0].label;
                    addAiMessage(`The image algorithm detects **${topLabel}**. Let me analyze this for potential diseases and cures...`);
                    analyzeDiseaseViaGroq(topLabel);
                }
            } else {
                addAiMessage("Error analyzing image: " + data.error);
            }
        } catch (error) {
            console.error("Upload Error:", error);
            addAiMessage("Failed to connect to the vision service.");
        }
    }

    function displayImageNetResults(predictions) {
        predictionBadges.innerHTML = '';
        if (!predictions || predictions.length === 0) {
            predictionBadges.innerHTML = '<span>No confident matches found.</span>';
        } else {
            // Show top 3
            predictions.slice(0, 3).forEach(pred => {
                const confidence = Math.round(pred.score * 100);
                predictionBadges.innerHTML += `<span class="badge">${pred.label} (${confidence}%)</span>`;
            });
        }
        analysisResults.classList.remove('hidden');
    }

    async function analyzeDiseaseViaGroq(plantDescription) {
        try {
            const response = await fetch('/api/ai/disease', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: "Patient: " + plantDescription })
            });
            
            const data = await response.json();
            if (response.ok) {
                addAiMessage(data.result);
            } else {
                addAiMessage("Sorry, the detailed disease analysis failed.");
            }
        } catch (e) {
            console.error(e);
        }
    }
}
