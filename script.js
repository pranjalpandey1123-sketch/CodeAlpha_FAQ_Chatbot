const API_URL = "http://127.0.0.1:5000/chat";

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const newChatBtn = document.getElementById("new-chat");
const welcomeScreen = document.getElementById("welcome-screen");

let isLoading = false;

// Add message to chat
function addMessage(text, sender) {
    const message = document.createElement("div");
    message.className = `message ${sender}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = sender === "user" ? "You" : "✳";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.appendChild(avatar);
    message.appendChild(content);

    chatBox.appendChild(message);
    chatBox.scrollTop = chatBox.scrollHeight;

    return message;
}

// Show typing animation
function showTyping() {
    const message = document.createElement("div");
    message.className = "message bot";
    message.id = "typing-indicator";

    message.innerHTML = `
        <div class="message-avatar">✳</div>
        <div class="message-content">
            <div class="typing">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;

    chatBox.appendChild(message);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Remove typing animation
function removeTyping() {
    const typing = document.getElementById("typing-indicator");

    if (typing) {
        typing.remove();
    }
}

// Send question to Flask backend
async function sendMessage(question) {
    const message = question.trim();

    if (!message || isLoading) return;

    if (welcomeScreen) {
        welcomeScreen.remove();
    }

    addMessage(message, "user");
    userInput.value = "";

    isLoading = true;
    sendBtn.disabled = true;

    showTyping();

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.json();

        removeTyping();

        const answer = data.reply || "Sorry, I couldn't find an answer.";

        addMessage(answer, "bot");

    } catch (error) {
        removeTyping();

        console.error("Chatbot error:", error);

        addMessage(
            "Unable to connect to the server. Please make sure your Flask backend is running.",
            "bot"
        );

    } finally {
        isLoading = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

// Send button click
sendBtn.addEventListener("click", function () {
    sendMessage(userInput.value);
});

// Enter key
userInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        sendMessage(userInput.value);
    }
});

// Suggested questions
document.querySelectorAll(".suggestion-card").forEach(function (card) {
    card.addEventListener("click", function () {
        const question = card.dataset.question;

        sendMessage(question);
    });
});

// New chat
newChatBtn.addEventListener("click", function () {
    chatBox.innerHTML = "";

    if (welcomeScreen) {
        chatBox.appendChild(welcomeScreen);
    }

    userInput.value = "";
    userInput.focus();
});

// Mobile sidebar
const menuButton = document.getElementById("menu-button");
const sidebar = document.getElementById("sidebar");

if (menuButton && sidebar) {
    menuButton.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });
}

console.log("AskAI Chatbot loaded successfully!");
