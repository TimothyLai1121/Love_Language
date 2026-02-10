// Import styles so Vite can bundle them
import './style.css';
import confetti from 'canvas-confetti';

// OPTIONAL: For better quality, get a free key from https://www.deepl.com/pro-api
const DEEPL_KEY = ''; // Paste key here, e.g. "xxxxx-xxxx:fx"

document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('send_btn');
    const resetBtn = document.getElementById('reset_btn');
    const nameInput = document.getElementById('name_field');
    const chatHistory = document.getElementById('chat-history');
    const clearChatBtn = document.getElementById('clear_chat_btn');
    
    const sidebar = document.getElementById('save-sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const saveNameInput = document.getElementById('save_name');
    const saveChatBtn = document.getElementById('save_chat_btn');
    const savedList = document.getElementById('saved_list');

    // 1. Load existing messages from LocalStorage
    let savedMessagesRaw = localStorage.getItem('love_notes');
    let savedMessages;

    if (savedMessagesRaw === null) {
        // Default messages for first visit
        savedMessages = [
            { text: "I love you more than all the pixels on this screen!", sender: 'wife' },
            { text: "You are my favorite person to co-op with.", sender: 'husband' }
        ];
        localStorage.setItem('love_notes', JSON.stringify(savedMessages));
    } else {
        savedMessages = JSON.parse(savedMessagesRaw);
    }
    savedMessages.forEach(msg => appendMessage(msg));

    // Helper function to create chat bubbles
    function appendMessage(data) {
        // Handle old messages (string) and new messages (object)
        const text = typeof data === 'string' ? data : data.text;
        const sender = typeof data === 'object' && data.sender ? data.sender : 'husband';

        const messageWrapper = document.createElement('div');
        messageWrapper.style.display = 'flex';
        messageWrapper.style.alignItems = 'flex-end';
        
        // Align: Wife on Left, Husband on Right
        messageWrapper.style.justifyContent = sender === 'wife' ? 'flex-start' : 'flex-end';

        const balloon = document.createElement('div');
        balloon.className = sender === 'wife'
            ? 'chat-bubble bubble-left'
            : 'chat-bubble bubble-right';
        balloon.innerHTML = `<p>${text}</p>`;

        const icon = document.createElement('img');
        icon.src = sender === 'wife' ? 'wife.png' : 'husband.png';
        icon.className = 'pixel-avatar';

        if (sender === 'wife') {
            // Left side: Icon first, then Balloon
            messageWrapper.appendChild(icon);
            messageWrapper.appendChild(balloon);
        } else {
            // Right side: Balloon first, then Icon
            messageWrapper.appendChild(balloon);
            messageWrapper.appendChild(icon);
        }
        
        chatHistory.appendChild(messageWrapper);
    }

    // Helper to detect Vietnamese input based on accents
    function isVietnamese(text) {
        const vietnameseRegex = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
        return vietnameseRegex.test(text);
    }

    // Helper to handle translation with DeepL (Better) -> MyMemory (Fallback)
    async function translateText(text, isVi) {
        // 1. Try DeepL (High Quality)
        if (DEEPL_KEY) {
            try {
                const targetLang = isVi ? 'EN-US' : 'VI';
                const response = await fetch(`https://api-free.deepl.com/v2/translate?auth_key=${DEEPL_KEY}&text=${encodeURIComponent(text)}&target_lang=${targetLang}`);
                const data = await response.json();
                if (data.translations && data.translations[0]) {
                    return data.translations[0].text;
                }
            } catch (err) {
                console.error("DeepL Error:", err);
            }
        }

        // 2. Fallback: MyMemory (Free, no key)
        try {
            const langPair = isVi ? 'vi|en' : 'en|vi';
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`);
            const data = await response.json();
            if (data.responseData?.translatedText) return data.responseData.translatedText;
        } catch (err) { console.error("MyMemory Error:", err); }

        return text; // Return original if both fail
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const message = nameInput.value.trim();
            
            if (message) {
                // Auto-detect role based on language
                const isVi = isVietnamese(message);
                const selectedCharacter = isVi ? 'wife' : 'husband';
                
                const finalMessage = await translateText(message, isVi);

                const messageData = { text: finalMessage, sender: selectedCharacter };
                appendMessage(messageData);

                // Trigger Confetti
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
                
                // 2. Save new message to LocalStorage
                const currentMessages = JSON.parse(localStorage.getItem('love_notes')) || [];
                currentMessages.push(messageData);
                localStorage.setItem('love_notes', JSON.stringify(currentMessages));
                
                // Clear the input field
                nameInput.value = '';
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if(confirm('Are you sure you want to clear your note?')) {
                nameInput.value = '';
            }
        });
    }

    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', () => {
            if(confirm('Are you sure you want to delete all chat history?')) {
                localStorage.setItem('love_notes', JSON.stringify([]));
                chatHistory.innerHTML = '';
            }
        });
    }

    // --- Sidebar & Save System ---

    // Toggle Sidebar
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Load Saved Sessions Dictionary
    let sessions = JSON.parse(localStorage.getItem('love_saves')) || {};

    function renderSessionList() {
        savedList.innerHTML = '';
        Object.keys(sessions).forEach(name => {
            const li = document.createElement('li');
            li.style.marginBottom = '10px';
            li.style.display = 'flex'; /* Align buttons side-by-side */
            
            // 1. Delete Button (X)
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'retro-btn btn-icon btn-danger';
            deleteBtn.textContent = 'X';
            deleteBtn.style.marginRight = '8px'; // Space between X and Load
            
            deleteBtn.addEventListener('click', () => {
                if(confirm(`Delete saved story "${name}"?`)) {
                    delete sessions[name];
                    localStorage.setItem('love_saves', JSON.stringify(sessions));
                    renderSessionList(); // Refresh the list
                }
            });
            
            // 2. Load Button
            const loadBtn = document.createElement('button');
            loadBtn.className = 'retro-btn btn-small btn-warning';
            loadBtn.textContent = name;
            loadBtn.style.flexGrow = '1'; // Fill remaining space
            
            loadBtn.addEventListener('click', () => {
                if(confirm(`Load story "${name}"? Current unsaved messages will be lost.`)) {
                    const messagesToLoad = sessions[name];
                    // Update current storage
                    localStorage.setItem('love_notes', JSON.stringify(messagesToLoad));
                    
                    // Clear UI and Reload
                    chatHistory.innerHTML = ''; 
                    messagesToLoad.forEach(msg => appendMessage(msg));
                    
                    // Close sidebar
                    sidebar.classList.remove('active');
                }
            });

            li.appendChild(deleteBtn);
            li.appendChild(loadBtn);
            savedList.appendChild(li);
        });
    }

    if (saveChatBtn) {
        saveChatBtn.addEventListener('click', () => {
            const name = saveNameInput.value.trim();
            if (!name) return alert("Please name your story!");
            
            const currentMessages = JSON.parse(localStorage.getItem('love_notes')) || [];
            sessions[name] = currentMessages;
            localStorage.setItem('love_saves', JSON.stringify(sessions));
            
            alert(`Story "${name}" saved!`);
            saveNameInput.value = '';
            renderSessionList();
        });
    }

    // Initial render of saved list
    renderSessionList();

    // --- Weather Logic ---
    async function fetchWeather() {
        // Coordinates: Update these to your specific cities!
        // Currently: San Jose (US) and Ho Chi Minh City (VN)
        const locations = [
            { id: 'weather-husband', lat: 37.3382, long: -121.8863, name: 'Husband (USA)' },
            { id: 'weather-wife', lat: 10.8231, long: 106.6297, name: 'Wife (VN)' }
        ];

        for (const loc of locations) {
            try {
                const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.long}&current_weather=true`);
                const data = await res.json();
                const temp = data.current_weather.temperature;
                const code = data.current_weather.weathercode;
                
                // Map WMO codes to simple emojis
                let icon = '☀️';
                if (code > 3) icon = '☁️';
                if (code > 50) icon = '🌧️';
                if (code > 70) icon = '❄️';
                if (code > 95) icon = '⚡';

                const el = document.getElementById(loc.id);
                if (el) {
                    el.innerHTML = `
                        <div style="display: flex; flex-direction: column; height: 100%;">
                            <div style="margin-bottom: 1rem; text-align: center;">
                                <span class="text-highlight">${loc.name}</span>
                            </div>
                            <div style="display: flex; align-items: center; justify-content: center; gap: 1rem; margin-bottom: 1rem;">
                                <div style="font-size: 3rem;">${icon}</div>
                                <div>
                                    <span style="font-size: 1.5rem; display: block;">${temp}°C</span>
                                </div>
                            </div>
                            <div style="text-align: right; border-top: 2px dashed #ff7675; padding-top: 10px; margin-top: auto;">
                                <a href="#" style="color: #ff7675; font-size: 0.6rem; text-decoration: none;">View more ></a>
                            </div>
                        </div>
                    `;
                }
            } catch (e) {
                console.error("Weather error:", e);
            }
        }
    }
    fetchWeather();
});