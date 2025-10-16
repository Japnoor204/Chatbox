// ChatBox Application JavaScript
class ChatBox {
    constructor() {
        this.messages = [];
        this.isTyping = false;
        this.pendingAttachments = [];
        this.isRecording = false;
        this.apiBase = this.detectApiBase();
        this.settings = {
            theme: 'light',
            fontSize: 'medium',
            soundEnabled: true
        };
        
        this.initializeElements();
        this.loadSettings();
        this.loadMessages();
        this.setupEventListeners();
        this.applySettings();
    }

    detectApiBase() {
        const fromEnv = window.CHATBOX_API_BASE;
        if (fromEnv) return fromEnv.replace(/\/$/, '');
        // assume local dev server if reachable
        const candidate = 'http://localhost:4000';
        return candidate;
    }

    initializeElements() {
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.clearChatBtn = document.getElementById('clearChat');
        this.settingsBtn = document.getElementById('settings');
        this.settingsModal = document.getElementById('settingsModal');
        this.closeSettingsBtn = document.getElementById('closeSettings');
        this.themeSelect = document.getElementById('themeSelect');
        this.fontSizeSelect = document.getElementById('fontSize');
        this.soundToggle = document.getElementById('soundToggle');
        this.emojiBtn = document.getElementById('emojiBtn');
        this.emojiPicker = document.getElementById('emojiPicker');
        this.attachFileBtn = document.getElementById('attachFile');
        this.fileInput = document.getElementById('fileInput');
        this.attachmentsPreview = document.getElementById('attachmentsPreview');
        this.exportChatBtn = document.getElementById('exportChat');
        this.importChatBtn = document.getElementById('importChatBtn');
        this.importChatInput = document.getElementById('importChat');
        this.voiceBtn = document.getElementById('voiceBtn');
    }

    setupEventListeners() {
        // Send message events
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Clear chat
        this.clearChatBtn.addEventListener('click', () => this.clearChat());

        // Settings modal
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeSettingsBtn.addEventListener('click', () => this.closeSettings());
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });

        // Settings changes
        this.themeSelect.addEventListener('change', (e) => this.updateTheme(e.target.value));
        this.fontSizeSelect.addEventListener('change', (e) => this.updateFontSize(e.target.value));
        this.soundToggle.addEventListener('change', (e) => this.updateSound(e.target.checked));

        // Auto-resize input
        this.messageInput.addEventListener('input', () => this.autoResizeInput());

        // Emoji picker toggle and selection
        this.emojiBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleEmojiPicker();
        });
        document.addEventListener('click', (e) => {
            if (this.emojiPicker.style.display === 'none') return;
            const within = this.emojiPicker.contains(e.target) || this.emojiBtn.contains(e.target);
            if (!within) this.hideEmojiPicker();
        });

        // Attachments
        this.attachFileBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFilesSelected(e.target.files));

        // Export / Import
        this.exportChatBtn.addEventListener('click', () => this.exportChat());
        this.importChatBtn.addEventListener('click', () => this.importChatInput.click());
        this.importChatInput.addEventListener('change', (e) => this.importChat(e.target.files[0]));

        // Voice input (Web Speech API)
        if (this.voiceBtn) {
            if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                this.voiceBtn.addEventListener('click', () => this.toggleVoiceInput());
            } else {
                this.voiceBtn.style.display = 'none';
            }
        }
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if ((!message && this.pendingAttachments.length === 0) || this.isTyping) return;

        // Add user message
        this.addMessage({ text: message, attachments: this.pendingAttachments.slice() }, 'user');
        this.messageInput.value = '';
        this.autoResizeInput();
        this.clearPendingAttachments();

        // Show typing indicator
        this.showTypingIndicator();

        // Try backend API; fallback to local generator
        this.fetchServerReply(message).then((reply) => {
            this.hideTypingIndicator();
            this.addMessage(reply || this.generateBotResponseText(message), 'bot');
        }).catch(() => {
            this.hideTypingIndicator();
            this.addMessage(this.generateBotResponseText(message), 'bot');
        });
    }

    addMessage(content, sender, timestamp = null) {
        const normalized = typeof content === 'string' ? { text: content, attachments: [] } : content;
        const message = {
            id: Date.now() + Math.random(),
            content: normalized.text || '',
            attachments: Array.isArray(normalized.attachments) ? normalized.attachments : [],
            sender,
            timestamp: timestamp || new Date()
        };

        this.messages.push(message);
        this.renderMessage(message);
        this.saveMessages();
        this.playNotificationSound();
    }

    renderMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sender}-message`;
        messageDiv.dataset.messageId = message.id;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = message.sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';

        const messageText = document.createElement('div');
        messageText.className = 'message-text';
        messageText.textContent = message.content;

        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = this.formatTime(message.timestamp);

        // Attachments render
        if (message.attachments && message.attachments.length) {
            const attachmentsContainer = document.createElement('div');
            attachmentsContainer.style.display = 'flex';
            attachmentsContainer.style.flexWrap = 'wrap';
            attachmentsContainer.style.gap = '8px';
            attachmentsContainer.style.marginTop = '6px';
            message.attachments.forEach((att) => {
                const img = document.createElement('img');
                img.src = att.dataUrl;
                img.alt = att.name || 'image';
                img.style.width = '160px';
                img.style.height = '120px';
                img.style.objectFit = 'cover';
                img.style.borderRadius = '12px';
                img.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                attachmentsContainer.appendChild(img);
            });
            messageContent.appendChild(attachmentsContainer);
        }

        // Actions (copy)
        const actionsRow = document.createElement('div');
        actionsRow.style.display = 'flex';
        actionsRow.style.gap = '8px';
        actionsRow.style.marginTop = '4px';
        const copyBtn = document.createElement('button');
        copyBtn.textContent = 'Copy';
        copyBtn.style.fontSize = '11px';
        copyBtn.style.padding = '4px 8px';
        copyBtn.style.border = '1px solid #e2e8f0';
        copyBtn.style.background = '#fff';
        copyBtn.style.borderRadius = '8px';
        copyBtn.style.cursor = 'pointer';
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(message.content);
                copyBtn.textContent = 'Copied!';
                setTimeout(() => (copyBtn.textContent = 'Copy'), 1200);
            } catch (_) {}
        });
        actionsRow.appendChild(copyBtn);

        // Edit/Delete for user messages
        if (message.sender === 'user') {
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.style.fontSize = '11px';
            editBtn.style.padding = '4px 8px';
            editBtn.style.border = '1px solid #e2e8f0';
            editBtn.style.background = '#fff';
            editBtn.style.borderRadius = '8px';
            editBtn.style.cursor = 'pointer';
            editBtn.addEventListener('click', () => this.startEditMessage(message.id));
            actionsRow.appendChild(editBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.style.fontSize = '11px';
            deleteBtn.style.padding = '4px 8px';
            deleteBtn.style.border = '1px solid #e2e8f0';
            deleteBtn.style.background = '#fff';
            deleteBtn.style.borderRadius = '8px';
            deleteBtn.style.cursor = 'pointer';
            deleteBtn.addEventListener('click', () => this.deleteMessage(message.id));
            actionsRow.appendChild(deleteBtn);
        }

        messageContent.appendChild(messageText);
        messageContent.appendChild(messageTime);
        messageContent.appendChild(actionsRow);

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);

        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    // Message utilities
    getMessageDomById(id) {
        return this.chatMessages.querySelector(`[data-message-id="${id}"]`);
    }

    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-indicator';
        typingDiv.id = 'typingIndicator';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';

        const typingContent = document.createElement('div');
        typingContent.className = 'message-content';

        const typingDots = document.createElement('div');
        typingDots.className = 'typing-dots';
        typingDots.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

        typingContent.appendChild(typingDots);
        typingDiv.appendChild(avatar);
        typingDiv.appendChild(typingContent);

        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
        this.isTyping = false;
    }

    generateBotResponse(userMessage) {
        const responses = [
            "That's an interesting question! Let me think about that...",
            "I understand what you're asking. Here's what I think:",
            "Great point! I'd like to add that...",
            "I'm here to help! Based on what you've said...",
            "That's a common concern. Here's my perspective:",
            "I appreciate you sharing that with me. In response...",
            "That's a fascinating topic! Let me elaborate...",
            "I see what you mean. From my experience...",
            "That's definitely worth discussing. My thoughts are...",
            "I'm glad you brought that up. Here's what I know..."
        ];

        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        const botMessage = `${randomResponse} ${this.generateContextualResponse(userMessage)}`;
        this.addMessage(botMessage, 'bot');
    }

    generateBotResponseText(userMessage) {
        const responses = [
            "That's an interesting question! Let me think about that...",
            "I understand what you're asking. Here's what I think:",
            "Great point! I'd like to add that...",
            "I'm here to help! Based on what you've said...",
            "That's a common concern. Here's my perspective:",
            "I appreciate you sharing that with me. In response...",
            "That's a fascinating topic! Let me elaborate...",
            "I see what you mean. From my experience...",
            "That's definitely worth discussing. My thoughts are...",
            "I'm glad you brought that up. Here's what I know..."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        return `${randomResponse} ${this.generateContextualResponse(userMessage)}`;
    }

    async fetchServerReply(text) {
        const url = `${this.apiBase}/api/messages`;
        try {
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            if (!resp.ok) throw new Error('bad response');
            const data = await resp.json();
            return data && data.message;
        } catch (e) {
            return null;
        }
    }

    generateContextualResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return "Nice to meet you! How can I assist you today?";
        } else if (lowerMessage.includes('help')) {
            return "I'm here to help! What specific assistance do you need?";
        } else if (lowerMessage.includes('weather')) {
            return "I don't have access to real-time weather data, but I'd recommend checking a weather app or website for current conditions.";
        } else if (lowerMessage.includes('time') || lowerMessage.includes('date')) {
            return `The current time is ${new Date().toLocaleTimeString()} and today's date is ${new Date().toLocaleDateString()}.`;
        } else if (lowerMessage.includes('thank')) {
            return "You're very welcome! I'm happy to help. Is there anything else you'd like to know?";
        } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
            return "Goodbye! It was great chatting with you. Feel free to come back anytime!";
        } else if (lowerMessage.includes('name')) {
            return "I'm ChatBot Assistant, your AI-powered chat companion. What's your name?";
        } else if (lowerMessage.includes('how are you')) {
            return "I'm doing great, thank you for asking! I'm here and ready to help with whatever you need.";
        } else {
            return "I find that topic quite interesting. Could you tell me more about what specifically you'd like to know?";
        }
    }

    formatTime(timestamp) {
        const now = new Date();
        const messageTime = new Date(timestamp);
        const diffInMinutes = Math.floor((now - messageTime) / (1000 * 60));

        if (diffInMinutes < 1) {
            return 'Just now';
        } else if (diffInMinutes < 60) {
            return `${diffInMinutes}m ago`;
        } else if (diffInMinutes < 1440) {
            return `${Math.floor(diffInMinutes / 60)}h ago`;
        } else {
            return messageTime.toLocaleDateString();
        }
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    autoResizeInput() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }

    toggleEmojiPicker() {
        if (this.emojiPicker.innerHTML.trim() === '') {
            this.buildEmojiPicker();
        }
        this.emojiPicker.style.display = this.emojiPicker.style.display === 'none' ? 'block' : 'none';
    }

    hideEmojiPicker() {
        this.emojiPicker.style.display = 'none';
    }

    buildEmojiPicker() {
        const emojis = '😀😃😄😁😆🥹😂🤣😊🙂🙃😉😍😘😗😙😚😋😛😜🤪🤨🧐🤓😎🥳🤩😏😒🙄😬🤯😴🤤🤒🤕🤧🤮🤢🥶🥵😵‍💫🤠🤡👻💩🤖🎃😺😸😹😻😼🙈🙉🙊💪👏👍👎🙏🤝🙌👀👋👌✌️🫶❤️🧡💛💚💙💜🖤🤍✨🔥⭐️🌟💫🎉🎊🍕🍔🍟🌮🍣🍩☕️🍵🍺🍷⚽️🏀🎮🎧💡🎯📚✏️🖊️📝🧠💻📱🖥️🗂️📎📌';
        const grid = document.createElement('div');
        grid.className = 'emoji-grid';
        for (const ch of emojis) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'emoji-item';
            btn.textContent = ch;
            btn.addEventListener('click', () => {
                const { selectionStart, selectionEnd, value } = this.messageInput;
                const before = value.slice(0, selectionStart || value.length);
                const after = value.slice(selectionEnd || value.length);
                this.messageInput.value = before + ch + after;
                const caret = (selectionStart || value.length) + ch.length;
                this.messageInput.focus();
                this.messageInput.setSelectionRange(caret, caret);
                this.autoResizeInput();
            });
            grid.appendChild(btn);
        }
        this.emojiPicker.appendChild(grid);
    }

    handleFilesSelected(fileList) {
        const files = Array.from(fileList || []);
        const imageFiles = files.filter(f => f.type.startsWith('image/'));
        if (imageFiles.length === 0) return;
        // If backend exists, upload immediately and keep URLs
        if (this.apiBase) {
            this.uploadImages(imageFiles).then((uploaded) => {
                uploaded.forEach(u => this.pendingAttachments.push({ name: u.filename, type: u.mime, url: this.apiBase + u.url }));
                this.renderAttachmentsPreview();
            }).catch(() => {
                // fallback to local dataUrl if upload fails
                const readers = imageFiles.map(f => this.readFileAsDataUrl(f));
                Promise.all(readers).then((results) => {
                    results.forEach(({ dataUrl, file }) => {
                        this.pendingAttachments.push({ name: file.name, type: file.type, dataUrl });
                    });
                    this.renderAttachmentsPreview();
                });
            });
        } else {
            const readers = imageFiles.map(f => this.readFileAsDataUrl(f));
            Promise.all(readers).then((results) => {
                results.forEach(({ dataUrl, file }) => {
                    this.pendingAttachments.push({ name: file.name, type: file.type, dataUrl });
                });
                this.renderAttachmentsPreview();
            });
        }
        // reset input so selecting the same file again works
        this.fileInput.value = '';
    }

    readFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ dataUrl: reader.result, file });
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    renderAttachmentsPreview() {
        this.attachmentsPreview.innerHTML = '';
        this.pendingAttachments.forEach((att, idx) => {
            const wrap = document.createElement('div');
            wrap.className = 'attachment-thumb';
            const img = document.createElement('img');
            img.src = att.url || att.dataUrl;
            img.alt = att.name;
            const rm = document.createElement('div');
            rm.className = 'attachment-remove';
            rm.innerHTML = '&times;';
            rm.addEventListener('click', () => {
                this.pendingAttachments.splice(idx, 1);
                this.renderAttachmentsPreview();
            });
            wrap.appendChild(img);
            wrap.appendChild(rm);
            this.attachmentsPreview.appendChild(wrap);
        });
    }

    async uploadImages(files) {
        const form = new FormData();
        files.forEach(f => form.append('files', f));
        const resp = await fetch(`${this.apiBase}/api/upload`, {
            method: 'POST',
            body: form
        });
        if (!resp.ok) throw new Error('upload failed');
        const data = await resp.json();
        return data.files || [];
    }

    clearPendingAttachments() {
        this.pendingAttachments = [];
        this.attachmentsPreview.innerHTML = '';
    }

    // Edit/Delete simple handlers
    startEditMessage(messageId) {
        const idx = this.messages.findIndex(m => m.id === messageId);
        if (idx === -1) return;
        const current = this.messages[idx].content;
        const updated = prompt('Edit your message:', current);
        if (updated !== null) {
            const trimmed = updated.trim();
            if (trimmed) {
                this.messages[idx].content = trimmed;
                this.saveMessages();
                this.renderAllMessages();
            }
        }
    }

    deleteMessage(messageId) {
        const idx = this.messages.findIndex(m => m.id === messageId);
        if (idx === -1) return;
        if (confirm('Delete this message?')) {
            this.messages.splice(idx, 1);
            this.saveMessages();
            this.renderAllMessages();
        }
    }

    // Voice input controls
    toggleVoiceInput() {
        if (this.isRecording) this.stopVoiceInput();
        else this.startVoiceInput();
    }

    startVoiceInput() {
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Recognition) return;
        if (this.recognition) try { this.recognition.abort(); } catch (_) {}
        const recognition = new Recognition();
        this.recognition = recognition;
        recognition.lang = navigator.language || 'en-US';
        recognition.interimResults = true;
        recognition.continuous = false;
        this.isRecording = true;
        if (this.voiceBtn) this.voiceBtn.classList.add('recording');
        recognition.start();

        let finalTranscript = '';
        recognition.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalTranscript += transcript;
                else interim += transcript;
            }
            this.messageInput.value = (finalTranscript || interim).trim();
            this.autoResizeInput();
        };
        recognition.onerror = () => this.stopVoiceInput();
        recognition.onend = () => this.stopVoiceInput();
    }

    stopVoiceInput() {
        this.isRecording = false;
        if (this.voiceBtn) this.voiceBtn.classList.remove('recording');
        if (this.recognition) {
            try { this.recognition.stop(); } catch (_) {}
            this.recognition = null;
        }
    }

    exportChat() {
        const blob = new Blob([JSON.stringify({ messages: this.messages, settings: this.settings }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'chatbox-export.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    importChat(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const data = JSON.parse(reader.result);
                if (Array.isArray(data.messages)) this.messages = data.messages;
                if (data.settings && typeof data.settings === 'object') this.settings = { ...this.settings, ...data.settings };
                this.saveMessages();
                this.saveSettings();
                this.applySettings();
                this.renderAllMessages();
                this.closeSettings();
            } catch (e) {
                alert('Invalid chat file.');
            }
        };
        reader.readAsText(file);
        this.importChatInput.value = '';
    }

    clearChat() {
        if (confirm('Are you sure you want to clear all messages?')) {
            this.messages = [];
            this.chatMessages.innerHTML = `
                <div class="message bot-message">
                    <div class="message-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="message-content">
                        <div class="message-text">
                            Hello! I'm your AI assistant. How can I help you today?
                        </div>
                        <div class="message-time">Just now</div>
                    </div>
                </div>
            `;
            this.saveMessages();
        }
    }

    openSettings() {
        this.settingsModal.classList.add('show');
    }

    closeSettings() {
        this.settingsModal.classList.remove('show');
    }

    updateTheme(theme) {
        this.settings.theme = theme;
        this.applyTheme();
        this.saveSettings();
    }

    updateFontSize(size) {
        this.settings.fontSize = size;
        this.applyFontSize();
        this.saveSettings();
    }

    updateSound(enabled) {
        this.settings.soundEnabled = enabled;
        this.saveSettings();
    }

    applyTheme() {
        const body = document.body;
        body.classList.remove('dark-theme');
        
        if (this.settings.theme === 'dark') {
            body.classList.add('dark-theme');
        } else if (this.settings.theme === 'auto') {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                body.classList.add('dark-theme');
            }
        }
    }

    applyFontSize() {
        const chatMessages = this.chatMessages;
        chatMessages.classList.remove('font-small', 'font-medium', 'font-large');
        chatMessages.classList.add(`font-${this.settings.fontSize}`);
    }

    applySettings() {
        this.themeSelect.value = this.settings.theme;
        this.fontSizeSelect.value = this.settings.fontSize;
        this.soundToggle.checked = this.settings.soundEnabled;
        
        this.applyTheme();
        this.applyFontSize();
    }

    playNotificationSound() {
        if (!this.settings.soundEnabled) return;
        
        // Create a simple notification sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    }

    saveMessages() {
        localStorage.setItem('chatbox-messages', JSON.stringify(this.messages));
    }

    loadMessages() {
        const saved = localStorage.getItem('chatbox-messages');
        if (saved) {
            this.messages = JSON.parse(saved);
            this.renderAllMessages();
        }
    }

    renderAllMessages() {
        this.chatMessages.innerHTML = '';
        this.messages.forEach(message => this.renderMessage(message));
    }

    saveSettings() {
        localStorage.setItem('chatbox-settings', JSON.stringify(this.settings));
    }

    loadSettings() {
        const saved = localStorage.getItem('chatbox-settings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
    }
}

// Initialize the chatbox when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.chatbox = new ChatBox();
});

// Handle system theme changes for auto theme
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (window.chatbox && window.chatbox.settings.theme === 'auto') {
        window.chatbox.applyTheme();
    }
});
