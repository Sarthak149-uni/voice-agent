(function () {
    if (window.__elliraAIWidgetLoaded) return;
    window.__elliraAIWidgetLoaded = true;

    // ── Resolve base URLs from script tag ──
    const script = document.currentScript;
    const userId = script?.dataset?.userId;
    const BASE_URL = script?.src ? new URL(script.src, window.location.href).origin : window.location.origin;
    const API_URL = (script?.dataset?.apiUrl || (window.location.hostname === "localhost" ? "http://localhost:8000" : "")).replace(/\/+$/, "");

    const theme = "dark";
    let assistantConfig = null;
    let conversationHistory = [];


    // ── Load CSS ──
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${BASE_URL}/assistant.css`;
    document.head.appendChild(link);


    // ── Create Popup ──
    const popup = document.createElement("div");
    popup.className = `ellira-popup theme-${theme}`;
    popup.innerHTML = `
    <div class="ellira-overlay"></div>

    <div class="ellira-content" role="dialog" aria-label="ElliraAI voice assistant">

       <div class="ellira-top">

            <button class="ellira-close" aria-label="Close assistant">&times;</button>

            <div class="ellira-orb-wrap">

                <div class="ellira-orb-glow"></div>

                <div class="ellira-orb"></div>

            </div>

            <h2 class="ellira-title">
                Hello! I'm ellira AI
            </h2>

            <p class="ellira-sub">
                Your smart voice assistant.
                <br />
                Ask anything about your website.
            </p>


            <div class="ellira-status" role="status" aria-live="polite">
                Tap button to Speak
            </div>

            <div class="ellira-wave">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
            </div>

            <!-- User Text -->
            <div class="ellira-user-text">
            </div>

            <!-- AI Text -->
            <div class="ellira-ai-text">
            </div>
  
        </div>


        <div class="ellira-bottom">
            
            <button class="ellira-mic" type="button" aria-label="Start voice conversation">

               <img 
               src="${BASE_URL}/mic.svg"
               alt="mic"
               class="ellira-mic-icon"/>
            </button>
        </div>
    </div>
    
    `;

    document.body.appendChild(popup);

    // ── Floating Button ──
    const button = document.createElement("button");
    button.className = `ellira-btn theme-${theme}`;
    button.setAttribute("type", "button");
    button.setAttribute("aria-label", "Open ElliraAI voice assistant");
    button.innerHTML = `
    <img 
    src="${BASE_URL}/logo.png"
    alt="logo"
    />`;
    document.body.appendChild(button);


    // ── Toggle Popup ──
    let open = false;
    let activeRecognition = null;

    const togglePopup = (forceState) => {
        open = typeof forceState === 'boolean' ? forceState : !open;
        popup.style.display = open ? "flex" : "none";
        if (!open && activeRecognition) {
            try { activeRecognition.stop(); } catch { /* recognition may already be idle */ }
        }
    };

    button.onclick = () => togglePopup();

    // ── Close Button ──
    const closeBtn = popup.querySelector(".ellira-close");
    if (closeBtn) {
        closeBtn.onclick = () => togglePopup(false);
    }

    // ── Escape Key ──
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && open) {
            togglePopup(false);
        }
    });

    // ── Overlay Click to Close ──
    const overlay = popup.querySelector(".ellira-overlay");
    if (overlay) {
        overlay.onclick = () => togglePopup(false);
    }


    // ── Load Assistant Config ──
    const loadAssistant = async () => {
        if (!userId) {
            console.error("ElliraAI widget: missing data-user-id attribute.");
            status.innerText = "Assistant setup is incomplete. Please contact the website owner.";
            mic.disabled = true;
            return;
        }
        if (!API_URL) {
            console.error("ElliraAI widget: add the data-api-url attribute with your deployed API URL.");
            status.innerText = "Assistant setup is incomplete. Please contact the website owner.";
            mic.disabled = true;
            return;
        }
        try {
            const res = await fetch(`${API_URL}/api/assistant/config/${userId}`);

            if (!res.ok) {
                throw new Error(`Config fetch failed: ${res.status}`);
            }

            const data = await res.json();

            if (data?.success && data.user) {
                assistantConfig = data.user;
                applyConfig();
            } else {
                throw new Error("Assistant configuration was not returned by the API.");
            }

        } catch (error) {
            console.error("Assistant Load Error:", error.message);
            status.innerText = "Unable to load the assistant. Please refresh this page and try again.";
            mic.disabled = true;
        }
    };


    const applyConfig = () => {
        if (!assistantConfig) return;

        const title = popup.querySelector(".ellira-title");

        const safeTheme = ["dark", "light", "glass", "neon"].includes(assistantConfig.theme) ? assistantConfig.theme : "dark";
        popup.className = `ellira-popup theme-${safeTheme}`;
        button.className = `ellira-btn theme-${safeTheme}`;
        title.textContent = `Hello! I'm ${String(assistantConfig.assistantName || "Ellira").slice(0, 50)}`;

        const subTitle = popup.querySelector(".ellira-sub");
        subTitle.replaceChildren(
            document.createTextNode(`Welcome to ${String(assistantConfig.businessName || "our website").slice(0, 120)}.`),
            document.createElement("br"),
            document.createTextNode("Ask anything about this website.")
        );
        if (assistantConfig.enableVoice === false) {
            mic.disabled = true;
            mic.setAttribute("aria-label", "Voice conversations are disabled for this assistant");
            status.innerText = "Voice conversations are currently disabled.";
        }


    };

    // ── DOM Elements ──

    const status =
        popup.querySelector(
            ".ellira-status"
        );

    const wave =
        popup.querySelector(
            ".ellira-wave"
        );

    const userText =
        popup.querySelector(
            ".ellira-user-text"
        );

    const aiText =
        popup.querySelector(
            ".ellira-ai-text"
        );

    const mic =
        popup.querySelector(
            ".ellira-mic"
        );

    loadAssistant();

    // ── Voice Selection ──
    // Pick the best available English voice. Prefer high-quality Google voices,
    // then any en-US voice, then any English voice, then the default.

    let selectedVoice = null;

    const pickBestVoice = () => {
        if (!("speechSynthesis" in window)) return;
        const voices = window.speechSynthesis.getVoices();
        if (!voices.length) return;

        // Priority order for natural-sounding English voices
        const preferred = [
            "Google US English",
            "Google UK English Female",
            "Google UK English Male",
            "Microsoft Zira",
            "Microsoft David",
            "Samantha",        // macOS
            "Alex",            // macOS
            "Daniel",          // macOS UK
        ];

        // Try preferred voices first
        for (const name of preferred) {
            const v = voices.find(
                (voice) => voice.name === name
            );
            if (v) { selectedVoice = v; return; }
        }

        // Fallback: any en-US voice
        const enUS = voices.find(
            (v) => v.lang === "en-US"
        );
        if (enUS) { selectedVoice = enUS; return; }

        // Fallback: any English voice
        const en = voices.find(
            (v) => v.lang && v.lang.startsWith("en")
        );
        if (en) { selectedVoice = en; return; }

        // Last resort: first available voice
        selectedVoice = voices[0];
    };

    // Voices load asynchronously in most browsers
    pickBestVoice();
    if ("speechSynthesis" in window && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = pickBestVoice;
    }


    // ── Text-to-Speech ──
    // Splits long text into sentence chunks so the browser TTS engine
    // doesn't choke, skip words, or go silent mid-speech (common Chrome bug).

    const splitIntoChunks = (text) => {
        // Split on sentence boundaries while keeping the delimiter
        const raw = text.match(/[^.!?]+[.!?]+\s*/g);

        // If no sentence punctuation, return the whole text as one chunk
        if (!raw || raw.length === 0) return [text];

        // Merge tiny fragments so we don't get choppy playback
        const chunks = [];
        let buffer = "";

        for (const part of raw) {
            buffer += part;
            if (buffer.length >= 40) {
                chunks.push(buffer.trim());
                buffer = "";
            }
        }

        if (buffer.trim()) chunks.push(buffer.trim());
        return chunks;
    };

    let speakQueue = [];
    let chromeWatchdog = null;

    const speakNextChunk = () => {
        // Clear any previous watchdog
        if (chromeWatchdog) { clearInterval(chromeWatchdog); chromeWatchdog = null; }

        if (speakQueue.length === 0) {

            status.innerText = "Tap button to Speak";
            wave.style.opacity = "0";
            return;
        }

        const chunk = speakQueue.shift();
        const utterance = new SpeechSynthesisUtterance(chunk);

        // Use the selected English voice
        if (selectedVoice) utterance.voice = selectedVoice;

        utterance.lang = "en-US";
        utterance.rate = 0.95;    // Slightly slower for clarity
        utterance.pitch = 1.0;
        utterance.volume = 1;

        utterance.onend = () => {
            if (chromeWatchdog) { clearInterval(chromeWatchdog); chromeWatchdog = null; }
            speakNextChunk();
        };

        utterance.onerror = (e) => {
            console.error("TTS error:", e.error);
            if (chromeWatchdog) { clearInterval(chromeWatchdog); chromeWatchdog = null; }
            speakNextChunk();
        };

        window.speechSynthesis.speak(utterance);

        // Chrome pauses/stops TTS after ~15s of continuous speech.
        // This watchdog resumes it if the engine stalls.
        chromeWatchdog = setInterval(() => {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
                window.speechSynthesis.pause();
                window.speechSynthesis.resume();
            }
        }, 10000);
    };


    const speak = (text) => {
        const spokenText = typeof text === "string" ? text : "I could not generate a response.";
        if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
            aiText.innerText = spokenText;
            status.innerText = "Response ready. Speech output is not supported in this browser.";
            wave.style.opacity = "0";
            return;
        }
        // Cancel anything currently playing
        window.speechSynthesis.cancel();
        if (chromeWatchdog) { clearInterval(chromeWatchdog); chromeWatchdog = null; }

        // Show AI response
        aiText.innerText = spokenText;
        status.innerText = "AI Speaking...";
        wave.style.opacity = "1";

        // Queue sentence chunks

        speakQueue = splitIntoChunks(spokenText);
        speakNextChunk();
    };


    // ── Speech Recognition ──

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;


    if (SpeechRecognition) {

        const recognition = new SpeechRecognition();
        activeRecognition = recognition;

        recognition.lang = "en-US";

        recognition.continuous = false;

        recognition.interimResults = false;


        mic.onclick = () => {
            // Stop any ongoing speech before listening
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            if (chromeWatchdog) { clearInterval(chromeWatchdog); chromeWatchdog = null; }

            speakQueue = [];

            wave.style.opacity = "1";

            status.innerText = "Listening...";

            userText.innerText = "";

            aiText.innerText = "";

            try {
                recognition.start();
            } catch {
                status.innerText = "Microphone is busy. Please try again.";
                wave.style.opacity = "0";
            }
        };


        recognition.onresult = (e) => {
            const text = e.results[0][0].transcript;

            userText.innerText = "You: " + text;

            recognition.stop();


            setTimeout(async () => {
                try {
                    status.innerText = "Thinking...";
                    wave.style.opacity = "0";

                    const res = await fetch(`${API_URL}/api/assistant/ask`, {
                        method: "POST",
                        headers: {
                            "Content-Type":
                                "application/json",
                        },
                        body: JSON.stringify({
                            message: text,
                            userId,
                            currentPath: window.location.pathname,
                            history: conversationHistory
                        })
                    });

                    const data = await res.json().catch(() => ({}));
                    if (!res.ok) {
                        throw new Error(data.message || `Assistant request failed (${res.status}).`);
                    }

                    if (data.success) {

                        if (data.action === "navigate") {
                            speak(data.response || "Opening page.");
                            const target = new URL(data.path, window.location.href);
                            if (target.origin === window.location.origin && data.path.startsWith("/") && !data.path.startsWith("//")) {
                                setTimeout(() => { window.location.assign(target.href); }, 1200);
                            } else {
                                speak("That navigation destination is not allowed.");
                            }
                        } else {
                            const answer = data.aiResponse || data.response || "I could not generate a response.";
                            conversationHistory.push(
                                { role: "user", text },
                                { role: "assistant", text: answer }
                            );
                            conversationHistory = conversationHistory.slice(-8);
                            speak(answer);
                        }

                    } else {
                        speak(data.message || "The assistant could not answer that. Please try again.");
                    }



                } catch (error) {
                    console.error("Assistant API Error:", error.message);
                    speak(error.message || "Unable to reach the AI server. Please try again.");

                }
            }, 300);
        };

        recognition.onerror = (e) => {
            console.error("Speech recognition error:", e.error);
            status.innerText = e.error === "not-allowed"
                ? "Microphone permission was denied. Allow microphone access and try again."
                : "Tap button to Speak";

            wave.style.opacity =
                "0";
        };


    }
    else {
        mic.disabled = true;
        mic.setAttribute("aria-label", "Speech recognition is not supported in this browser");
        status.innerText = "Speech recognition is not supported in this browser";
    }


    window.addEventListener("pagehide", () => {
        if (activeRecognition) {
            try { activeRecognition.stop(); } catch { /* recognition is already idle */ }
        }
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        if (chromeWatchdog) clearInterval(chromeWatchdog);
    }, { once: true });

})();