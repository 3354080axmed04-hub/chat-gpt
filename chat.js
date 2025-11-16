import {apikey} from "./confi.js"

const chatBox= document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('sendbtn');
const clearBtn = document.getElementById('clearBtn');

clearBtn.onclick = () => {
    // Clear the chat box
    chatBox.innerHTML = '';
    
    // Clear from localStorage
    localStorage.removeItem('chatHistory');
    
    // Optional: Add a welcome message
    addMessage('Chat cleared! How can I help you?', 'bot-message');
};


window.onload = () => {
    const savedChat = localStorage.getItem('chatHistory');
    console.log(savedChat);

    if(savedChat) chatBox.innerHTML = savedChat;
    chatBox.scrollTop = chatBox.scrollHeight;
    
}

function addMessage(message, className){
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', className);
    msgDiv.textContent = message;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.classList.add('message', 'bot-message');
    typingDiv.textContent = 'AI is typing...';
    chatBox.appendChild(typingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return typingDiv;
}

async function getBotReplay(userMessage){
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apikey}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'},
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: userMessage }
                        ]
                    }
                ]
            })
        });

        const data = await response.json();
     

        if (!response.ok) {
            console.error('API error:', data);
            return data?.error?.message || 'error fething responce.'
        }

        
        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text || 'i caouldnot get that'
        )

      

    } 
    
    catch (error) {
        console.error(error);
        return "Network error!";
    }
}

sendBtn.onclick = async () => {
    const message = userInput.value.trim();
    if (message === "") return;

    addMessage(message, "user-message");
    userInput.value = '';

    const typingDiv = showTyping();
    const botReplay = await getBotReplay(message);

    typingDiv.remove();
    addMessage(botReplay, 'bot-message');

    localStorage.setItem('chatHistory', chatBox.innerHTML);
}

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendBtn.click();
});




