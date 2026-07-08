// Global AI Chat Assistant for Ramji Tour and Travel
// Injects itself into any page where included.

document.addEventListener('DOMContentLoaded', () => {
    injectChatUI();
    initChatLogic();
});

function injectChatUI() {
    const chatHtml = `
        <!-- Floating Button -->
        <button id="ai-chat-btn" class="fixed bottom-6 right-6 z-[9999] bg-brand-orange hover:bg-orange-600 text-white rounded-full p-4 shadow-2xl transition-transform hover:scale-110 flex items-center justify-center gap-2">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            <span class="font-bold hidden md:inline">Ask AI</span>
        </button>

        <!-- Chat Window -->
        <div id="ai-chat-window" class="fixed bottom-24 right-6 z-[9999] w-80 md:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col overflow-hidden transition-all duration-300 transform scale-0 origin-bottom-right opacity-0 pointer-events-none">
            
            <!-- Header -->
            <div class="bg-gradient-to-r from-brand-blue to-blue-900 text-white p-4 flex justify-between items-center">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <svg class="w-5 h-5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <div>
                        <h3 class="font-bold text-sm">Ramji AI Travel Guide</h3>
                        <p class="text-[10px] text-blue-200 flex items-center gap-1"><span class="w-1.5 h-1.5 bg-green-400 rounded-full inline-block animate-pulse"></span> Online</p>
                    </div>
                </div>
                <button id="ai-chat-close" class="text-white/70 hover:text-white transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>

            <!-- Messages Area -->
            <div id="ai-chat-messages" class="flex-1 p-4 h-80 overflow-y-auto bg-gray-50 dark:bg-slate-900 space-y-4">
                <!-- Messages will be injected here -->
            </div>

            <!-- Input Area -->
            <div class="p-3 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700">
                <form id="ai-chat-form" class="flex gap-2">
                    <input type="text" id="ai-chat-input" placeholder="Ask about places, cabs, or planning..." class="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange bg-gray-50 dark:bg-slate-900 dark:text-white" autocomplete="off">
                    <button type="submit" class="bg-brand-blue hover:bg-blue-900 text-white p-2 rounded-xl transition-colors">
                        <svg class="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                    </button>
                </form>
                <div class="mt-2 text-center">
                    <p class="text-[10px] text-gray-400">AI can make mistakes. Verify important info.</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', chatHtml);
}

function initChatLogic() {
    const btn = document.getElementById('ai-chat-btn');
    const windowEl = document.getElementById('ai-chat-window');
    const closeBtn = document.getElementById('ai-chat-close');
    const form = document.getElementById('ai-chat-form');
    const input = document.getElementById('ai-chat-input');
    const messagesContainer = document.getElementById('ai-chat-messages');

    // Toggle Chat
    const toggleChat = () => {
        const isOpen = windowEl.classList.contains('scale-100');
        if (isOpen) {
            windowEl.classList.remove('scale-100', 'opacity-100', 'pointer-events-auto');
            windowEl.classList.add('scale-0', 'opacity-0', 'pointer-events-none');
        } else {
            windowEl.classList.remove('scale-0', 'opacity-0', 'pointer-events-none');
            windowEl.classList.add('scale-100', 'opacity-100', 'pointer-events-auto');
            input.focus();
            scrollToBottom();
        }
    };

    btn.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);

    // Load History
    let chatHistory = JSON.parse(sessionStorage.getItem('ramji_ai_chat')) || [
        { role: 'assistant', content: "Namaste! 🙏 I'm your Ramji AI Assistant. I can help you find destinations, book cabs, or even add activities directly to your itinerary if you're on the planning page! How can I help you today?" }
    ];

    const renderMessages = () => {
        messagesContainer.innerHTML = '';
        chatHistory.forEach(msg => {
            const isUser = msg.role === 'user';
            const bubbleHtml = `
                <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
                    <div class="max-w-[80%] ${isUser ? 'bg-brand-orange text-white' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-gray-200'} rounded-2xl px-4 py-2 text-sm shadow-sm">
                        ${msg.content}
                    </div>
                </div>
            `;
            messagesContainer.insertAdjacentHTML('beforeend', bubbleHtml);
        });
        scrollToBottom();
    };

    const scrollToBottom = () => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    renderMessages();

    // Handle Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;

        // Add user message
        chatHistory.push({ role: 'user', content: text });
        input.value = '';
        renderMessages();

        // Simulate typing
        const typingId = 'typing-' + Date.now();
        messagesContainer.insertAdjacentHTML('beforeend', `
            <div id="${typingId}" class="flex justify-start">
                <div class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm shadow-sm flex items-center gap-1">
                    <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
                    <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
                    <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
                </div>
            </div>
        `);
        scrollToBottom();

        // Generate Response
        setTimeout(async () => {
            document.getElementById(typingId)?.remove();
            const response = await generateAIResponse(text.toLowerCase());
            chatHistory.push({ role: 'assistant', content: response });
            sessionStorage.setItem('ramji_ai_chat', JSON.stringify(chatHistory));
            renderMessages();
        }, 1000 + Math.random() * 1000); // 1-2 second delay
    });
}

async function generateAIResponse(query) {
    // 1. Navigation / Tasks
    if (query.includes('cab') || query.includes('taxi')) {
        return "I can help with that! We offer Sedans, SUVs, and Minivans for local and outstation trips. You can book one right now on our <a href='cab-booking.html' class='text-brand-orange underline font-bold'>Cab Booking</a> page.";
    }
    if (query.includes('profile') || query.includes('loyalty') || query.includes('points')) {
        return "You can view your Travel Passport, badges, and active bookings on your <a href='profile.html' class='text-brand-orange underline font-bold'>Profile Dashboard</a>.";
    }
    if (query.includes('package') || query.includes('tour')) {
        return "We have amazing holiday packages for spiritual and leisure trips! Check them out on our <a href='packages.html' class='text-brand-orange underline font-bold'>Packages</a> page.";
    }

    // 2. Destination Knowledge (Fetch real data)
    if (query.includes('varanasi') || query.includes('kashi')) {
        return "Varanasi (Kashi) is one of the world's oldest living cities, known for its spiritual vibe, the Kashi Vishwanath Temple, and the mesmerizing Ganga Aarti. <br><br>💡 *Tip: If you're on the <a href='itinerary-builder.html' class='text-brand-orange font-bold'>Itinerary Builder</a>, just tell me 'add Ganga Aarti' and I'll add it to your plan!*";
    }
    if (query.includes('ayodhya')) {
        return "Ayodhya is the revered birthplace of Lord Rama. Key attractions include the Ram Janmabhoomi Temple, Hanuman Garhi, and Kanak Bhawan.";
    }

    // 3. Context-Aware Action (Itinerary Builder)
    const isItineraryPage = window.location.pathname.includes('itinerary-builder.html');
    
    if (query.includes('add') || (query.includes('suggest') && query.includes('activity'))) {
        if (!isItineraryPage) {
            return "I can dynamically build an itinerary for you! Please go to the <a href='itinerary-builder.html' class='text-brand-orange underline font-bold'>Itinerary Builder</a> page and ask me again.";
        } else {
            // Logic to dynamically inject an activity on the builder page
            let actName = "Guided Sightseeing Tour";
            let cost = 1500;
            if (query.includes('aarti')) { actName = "Evening Ganga Aarti"; cost = 0; }
            if (query.includes('boat')) { actName = "Morning Boat Ride"; cost = 500; }
            if (query.includes('temple')) { actName = "Temple Visit"; cost = 200; }

            const id = 'ai-' + Date.now();
            const actHtml = `
                <div class="activity-card bg-brand-light border border-brand-orange p-3 rounded-lg shadow-md cursor-grab active:cursor-grabbing transition dark:border-brand-orange dark:bg-slate-700" draggable="true" data-id="${id}" data-cost="${cost}" data-lat="25.3176" data-lng="83.0062" data-title="${actName}">
                    <div class="flex justify-between items-start mb-1">
                        <h4 class="font-bold text-brand-blue text-sm pr-1 leading-tight dark:text-white">${actName}</h4>
                        <span class="bg-brand-orange text-white text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide shadow-sm">AI Pick ✨</span>
                    </div>
                    <div class="text-xs text-gray-600 flex justify-between items-center mt-2 dark:text-gray-300">
                        <span class="flex items-center gap-1">2 hours</span>
                        <span class="font-bold text-brand-orange text-sm">₹${cost}</span>
                    </div>
                </div>
            `;
            
            const bank = document.getElementById('activity-bank');
            if (bank) {
                const emptyMsg = document.getElementById('empty-bank-msg');
                if (emptyMsg) emptyMsg.style.display = 'none';
                
                // Inject the HTML
                bank.insertAdjacentHTML('afterbegin', actHtml);
                
                // Trigger the drag and drop setup from itinerary.js
                if (window.setupDragAndDrop) {
                    window.setupDragAndDrop();
                }

                return `✅ I've added **${actName}** to your Activity Bank! You can now drag and drop it into your timeline.`;
            }
        }
    }

    // Default Fallback
    return "I'm not exactly sure about that, but I can help you plan an itinerary, book a cab, or give you information about our top destinations like Varanasi, Ayodhya, and Prayagraj! What would you like to do?";
}
