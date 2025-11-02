const moon_Btn = document.getElementById("moon_btn");
const sun_btn = document.getElementById("sun_btn");
moon_Btn.addEventListener("click", () => {
    document.documentElement.classList.add("dark");
    moon_Btn.classList.add("hidden");
    sun_btn.classList.remove("hidden");
});
sun_btn.addEventListener("click", () => {
    document.documentElement.classList.remove("dark");
    sun_btn.classList.add("hidden");
    moon_Btn.classList.remove("hidden");
});

const hamburger = document.querySelector("#hamburger");
const menu = document.querySelector("#menu");
const body = document.querySelector("body");
const hlink = document.querySelectorAll("#hlink");
const chatBot = document.getElementById("chat-bot");
const chatWindow = document.getElementById("chat-window");
const chatSend = document.getElementById("chat-send");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

hamburger.addEventListener("click", () => {
    menu.classList.toggle("hidden");
    hamburger.classList.toggle("bg-white");
});

hlink.forEach((link) => {
    link.addEventListener("click", () => {
        menu.classList.add("hidden");
        hamburger.classList.remove("bg-white");
    });
});

// hamburger.addEventListener("mouseenter", () => {
// menu.classList.remove("hidden");
// hamburger.classList.add("bg-white");
// });

// hamburger.addEventListener("mouseleave", () => {
// menu.classList.add("hidden");
// hamburger.classList.remove("bg-white");
// });

// menu.addEventListener("mouseenter", () => {
// menu.classList.remove("hidden");
// hamburger.classList.add("bg-white");
// });

// menu.addEventListener("mouseleave", () => {
// menu.classList.add("hidden");
// hamburger.classList.remove("bg-white");
// });

body.addEventListener("click", (e) => {
    if (
        e.target.id != "menu" &&
        e.target.id != "hamburger" &&
        e.target.id != "line"
    ) {
        menu.classList.add("hidden");
        hamburger.classList.remove("bg-white");
    }
});

document.addEventListener("DOMContentLoaded", async () => {
    const chatBot = document.getElementById("chat-bot");
    const chatWindow = document.getElementById("chat-window");
    // chatWindow.classList.remove("hidden");
    const chatSend = document.getElementById("chat-send");
    const chatInput = document.getElementById("chat-input");
    const chatMessages = document.getElementById("chat-messages");
    const chatToggle = document.getElementById("chat-togglee");
    const suggestedQuestions = [
        "مين أحمد صلاح؟",
        "كيف يمكنني التواصل مع الدعم؟",
        "ما هي مواعيد العمل؟",
        "هل تقدمون خصومات؟",
        "ما هي خدماتك الرئيسية؟",
    ];

    const chatSuggestions = document.getElementById("chat-suggestions");

    suggestedQuestions.forEach((q) => {
        const btn = document.createElement("button");
        btn.textContent = q;
        btn.className = `
        bg-gray-100 dark:bg-gray-700 
        text-sm text-black dark:text-white 
        px-3 py-1 rounded-full 
        border border-gray-300 dark:border-gray-600 
        hover:bg-gray-200 dark:hover:bg-gray-600 
        transition duration-300
    `;
        btn.addEventListener("click", () => {
            chatInput.value = q;
            chatSend.click();
            chatSuggestions.classList.add();
        });
        chatSuggestions.appendChild(btn);
    });
    // تحميل JSON
    let referenceQA = {};
    try {
        const res = await fetch("reference.json");
        referenceQA = await res.json();
    } catch (err) {
        console.error("Error loading reference.json:", err);
    }

    // تنظيف النصوص
    function cleanText(text) {
        return text
            .toLowerCase()
            .replace(/[^\w\s\u0600-\u06ff]/gi, "")
            .trim();
    }

    // البحث بالكلمات المفتاحية
    function getBestMatchAnswer(question) {
        const q = cleanText(question);
        const qWords = q.split(/\s+/).filter((word) => word.length > 2);
        const MIN_MATCH_THRESHOLD = Math.ceil(qWords.length * 0.5);
        if (qWords.length === 0) return null;

        let bestMatch = null;
        let maxMatchCount = 0;

        for (const key in referenceQA) {
            let keywords = referenceQA[key].keywords || key.split(/\s+/);
            keywords = keywords
                .map((k) => cleanText(k))
                .filter((k) => k.length > 2);
            let matchCount = keywords.filter((k) => qWords.includes(k)).length;

            if (matchCount > maxMatchCount) {
                maxMatchCount = matchCount;
                bestMatch = referenceQA[key].answer || referenceQA[key];
            }
        }

        return maxMatchCount >= MIN_MATCH_THRESHOLD ? bestMatch : null;
    }

    // فتح/إغلاق الدردشة
    chatToggle.addEventListener("click", () =>
        chatWindow.classList.toggle("hidden")
    );
    chatBot.addEventListener("click", () =>
        chatWindow.classList.toggle("hidden")
    );
    document.addEventListener("DOMContentLoaded", () => {
        chatToggle.addEventListener("click", () => {
            chatWindow.classList.toggle("hidden"); // يخفي أو يظهر الشات
        });
    });

    // إرسال Enter
    chatInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            chatSend.click();
        }
    });

    // دالة Gemini
    async function sendMessageToGemini(message) {
        const API_KEY = "AIzaSyCwewpMiruQh35RNwZWvzVXv0Phj3s9Noo";
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: message }] }],
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                return `Error: ${errorData.error.message}`;
            }
            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
        } catch (err) {
            console.error(err);
            return "Sorry, something went wrong with Gemini.";
        }
    }

    // إرسال الرسالة
    chatSend.addEventListener("click", async () => {
        const message = chatInput.value.trim();
        if (!message) return;

        const userMsg = document.createElement("div");
        userMsg.classList.add(
            "text-right",
            "text-black",
            "dark:text-white",
            "mb-2"
        );
        userMsg.textContent = message;
        chatMessages.appendChild(userMsg);
        chatInput.value = "";

        // رسالة انتظار
        const botMsg = document.createElement("div");
        botMsg.classList.add(
            "text-left",
            "text-gray-500",
            "mb-2",
            "flex",
            "items-center",
            "space-x-1"
        );

        // إضافة 3 نقاط متحركة
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement("span");
            dot.classList.add(
                "w-2",
                "h-2",
                "bg-gray-500",
                "rounded-full",
                "animate-bounce",
                "m-1"
            );
            dot.style.animationDelay = `${i * 0.1}s`; // تأخير كل نقطة
            botMsg.appendChild(dot);
        }

        chatMessages.appendChild(botMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        chatMessages.scrollTop = chatMessages.scrollHeight;

        let refAnswer =
            Object.keys(referenceQA).length > 0
                ? getBestMatchAnswer(message)
                : null;

        if (refAnswer) {
            botMsg.textContent = refAnswer;
        } else {
            const reply = await sendMessageToGemini(message);
            botMsg.textContent = reply;
        }
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
});
function submitData() {
    console.log(2);

    // Create the toast container (div)
    const toast = document.createElement("div");

    // Add a class for styling the toast
    toast.classList.add("toast");
    
    // Set the text content of the toast
    toast.textContent = "Email was sent successfully";

    // Append the toast to the body
    document.body.appendChild(toast);

    // Set a timeout to remove the toast after 5 seconds (5000 ms)
    setTimeout(() => {
        toast.remove();
    }, 5000);
}
