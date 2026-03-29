import { state } from '../app.js';

export function setupChatUI() {
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const message = chatInput.value.trim();
        if (!message) return;
        
        addUserMessage(message);
        chatInput.value = '';
        
        // Show typing indicator
        document.querySelector('.status-indicator').style.background = '#FFD166';
        
        try {
            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: message,
                    history: state.chatHistory.slice(-5) // Send last 5 msgs for context
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                addAiMessage(data.reply);
                state.chatHistory.push({ role: "user", content: message });
                state.chatHistory.push({ role: "assistant", content: data.reply });
            } else {
                addAiMessage("Sorry, I am having trouble connecting to my servers: " + (data.error || "Unknown Error"));
            }
        } catch (error) {
            console.error(error);
            addAiMessage("⚠️ Network error preventing connection.");
        } finally {
            document.querySelector('.status-indicator').style.background = '#00FF88';
        }
    });
}

export function addUserMessage(text) {
    const chatWindow = document.getElementById('chatWindow');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user';
    msgDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-user"></i></div>
        <div class="content">${escapeHtml(text)}</div>
    `;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

export function addAiMessage(markdownText) {
    const chatWindow = document.getElementById('chatWindow');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message ai';
    
    // Very simple Markdown to HTML parser for Basic formatting
    let formattedText = escapeHtml(markdownText)
        .replace(/\*\*(.*?)\*\*/g, '<span class="markdown-bold">$1</span>')
        .replace(/\*(.*?)\*/g, '<span class="markdown-italic">$1</span>')
        .replace(/\n/g, '<br>');

    msgDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-leaf"></i></div>
        <div class="content">${formattedText}</div>
    `;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
