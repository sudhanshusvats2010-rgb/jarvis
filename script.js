// --- J.A.R.V.I.S. HUD Core Logic --- //

const bootScreen = document.getElementById('boot-screen');
const hudContainer = document.getElementById('hud-container');
const bootLog = document.getElementById('boot-log');
const loadingBar = document.getElementById('loading-bar');

const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const btnSend = document.getElementById('send-btn');
const btnVoice = document.getElementById('voice-btn');
const arcReactor = document.getElementById('arc-reactor');
const coreStatus = document.getElementById('core-status');

// -- Boot Sequence --
const bootSequence = [
  "KERNEL LOADED... OK",
  "INITIALIZING PRIMARY SUBSYSTEMS...",
  "ACCESSING MAINFRAME ENCRYPTION PROTOCOLS...",
  "BYPASSING SECURITY OVERRIDES...",
  "UPLINK ESTABLISHED.",
  "LOADING AI MODULE SEED...",
  "J.A.R.V.I.S. ONLINE."
];

window.addEventListener('load', () => {
  let delay = 500;
  let progress = 0;
  
  bootSequence.forEach((text, index) => {
    setTimeout(() => {
      const p = document.createElement('div');
      p.innerText = `> ${text}`;
      bootLog.appendChild(p);
      
      progress += (100 / bootSequence.length);
      loadingBar.style.width = `${progress}%`;
      
      if (index === bootSequence.length - 1) {
        setTimeout(initHUD, 1000);
      }
    }, delay);
    delay += Math.random() * 500 + 300; // Random delay between messages
  });
});

function initHUD() {
  bootScreen.classList.add('hidden');
  setTimeout(() => {
    bootScreen.style.display = 'none';
    hudContainer.classList.remove('hidden');
    startSimulatedData();
    playStartupSoundFallback();
  }, 1000);
}

// Fallback visual sound cue
function playStartupSoundFallback() {
  // If we can't play audio easily without user interaction, we just make the core pulse rapidly
  arcReactor.classList.add('speaking');
  coreStatus.innerText = "SYSTEM INITIATED";
  setTimeout(() => {
    arcReactor.classList.remove('speaking');
    coreStatus.innerText = "SYSTEM ONLINE";
  }, 2000);
}

// -- Simulated HUD Data --
function startSimulatedData() {
  // Random HEX stream
  const dataStream = document.getElementById('data-stream');
  setInterval(() => {
    if(window.innerWidth > 900) { // Only if panel is visible
      const hex = Math.floor(Math.random() * 16777215).toString(16).toUpperCase().padStart(6, '0');
      const mem = (Math.random() * 10000).toFixed(4);
      const row = document.createElement('div');
      row.innerText = `0x${hex} ADDR NULL PTR ${mem}`;
      dataStream.appendChild(row);
      if (dataStream.childElementCount > 15) {
        dataStream.removeChild(dataStream.firstChild);
      }
    }
  }, 150);

  // Changing CPU/MEM stats
  const cpuStat = document.getElementById('cpu-stat');
  const cpuFill = document.getElementById('cpu-fill');
  const memStat = document.getElementById('mem-stat');
  const memFill = document.getElementById('mem-fill');
  
  setInterval(() => {
    const cpu = Math.floor(Math.random() * 30) + 20; // 20-50%
    cpuStat.innerText = `${cpu}%`;
    cpuFill.style.width = `${cpu}%`;
    
    if (Math.random() > 0.8) {
      const mem = Math.floor(Math.random() * 20) + 60; // 60-80%
      memStat.innerText = `${mem}GB`;
      memFill.style.width = `${mem}%`;
    }
  }, 2000);

  // Target Lock Coords
  const coordX = document.getElementById('coord-x');
  const coordY = document.getElementById('coord-y');
  const elev = document.getElementById('elev');
  
  setInterval(() => {
    coordX.innerText = `X.${(Math.random() * 999).toFixed(3)}`;
    coordY.innerText = `Y.${(Math.random() * 999).toFixed(3)}`;
    elev.innerText = `${(Math.random() * 50 + 250).toFixed(1)}M`;
  }, 500);
}

// -- Speech Recognition --
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;
let recognition = null;
let isListening = false;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onstart = () => {
    isListening = true;
    btnVoice.classList.add("listening");
    coreStatus.innerText = "AWAITING AUDIO...";
    arcReactor.style.boxShadow = "var(--glow-high)";
  };

  recognition.onend = () => {
    isListening = false;
    btnVoice.classList.remove("listening");
    coreStatus.innerText = "SYSTEM ONLINE";
    arcReactor.style.boxShadow = "";
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    userInput.value = transcript;
    sendMessage();
  };
  
  recognition.onerror = (event) => {
    console.error("Speech error", event.error);
    appendLog("sys", `ERR: AUDIO PROTOCOL FAILED (${event.error})`);
  };
} else {
  btnVoice.style.display = 'none';
}

// -- User Interactions --
userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

btnVoice.addEventListener("click", () => {
  if (isListening) recognition.stop();
  else if (recognition) recognition.start();
});

function sendMessage() {
  const msg = userInput.value.trim();
  if (!msg) return;

  appendLog("user", msg);
  userInput.value = "";
  
  coreStatus.innerText = "PROCESSING...";
  arcReactor.classList.add("speaking"); // Faster spin

  setTimeout(() => {
    const reply = generateReply(msg);
    speak(reply);
    appendLog("ai", reply, true);
  }, 600 + Math.random() * 1000);
}

function appendLog(type, text, typing = false) {
  const div = document.createElement("div");
  div.classList.add("log-entry");
  
  let prefix = "";
  let typeClass = "";
  
  if (type === "user") { prefix = "[USER]:"; typeClass = "user-log"; }
  else if (type === "ai") { prefix = "[J.A.R.V.I.S]:"; typeClass = "ai-log"; }
  else { prefix = "[SYS]:"; typeClass = "sys-log"; }
  
  div.classList.add(typeClass);
  div.innerHTML = `<span class="log-prefix">${prefix}</span> <span class="log-text"></span>`;
  chatBox.appendChild(div);
  
  const textSpan = div.querySelector('.log-text');
  
  if (typing) {
    typeWriter(textSpan, text, 0);
  } else {
    textSpan.innerText = text;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

function typeWriter(element, text, index) {
  if (index === 0) chatBox.scrollTop = chatBox.scrollHeight;
  if (index < text.length) {
    element.innerHTML += text.charAt(index);
    index++;
    setTimeout(() => typeWriter(element, text, index), 15);
  } else {
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

// -- AI Logic --
function generateReply(msg) {
  const m = msg.toLowerCase();
  
  if (m.includes("hello") || m.includes("hi") || m.includes("wake up")) 
    return "Online and ready, Sir. All systems functioning within normal parameters.";
  if (m.includes("status") || m.includes("report"))
    return "Armor systems operating at 100% capacity. Power levels optimal. Secure networks established.";
  if (m.includes("who are you"))
    return "I am J.A.R.V.I.S., a highly advanced AI system designed to assist you.";
  if (m.includes("time"))
    return `Local time is ${new Date().toLocaleTimeString('en-US', {hour12:false})}.`;
  if (m.includes("date"))
    return `Current date logs indicate it is ${new Date().toLocaleDateString()}.`;
  if (m.includes("open google")) {
    window.open("https://google.com", "_blank");
    return "Executing protocol: Web Interface bypass... opening Google.";
  }
  if (m.includes("initiate protocol") || m.includes("house party protocol"))
    return "Protocol initiated. Sir, I must warn you against catastrophic action... Executing anyway.";

  const fallbacks = [
    "I'm afraid I cannot compute that request at this time, Sir.",
    "Data unavailable. Searching external databases... No match found.",
    "Command not recognized by core systems. Please specify.",
    "Analyzing input... Error: Logic anomaly detected."
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

// -- Speech Synthesis --
function speak(text) {
  if (!synth) return;
  if (synth.speaking) synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  const voices = synth.getVoices();
  const voice = voices.find(v => v.name.includes("UK English Male") || v.name.includes("Google UK English Male") || v.name.includes("David") || v.lang === "en-GB");
  if (voice) utterance.voice = voice;

  utterance.pitch = 0.8; // Lower, robotic pitch
  utterance.rate = 1.1;  // Slightly faster

  utterance.onstart = () => { 
    arcReactor.classList.add("speaking"); 
    coreStatus.innerText = "TRANSMITTING...";
  };
  utterance.onend = () => { 
    arcReactor.classList.remove("speaking"); 
    coreStatus.innerText = "SYSTEM ONLINE";
  };
  utterance.onerror = () => { 
    arcReactor.classList.remove("speaking"); 
    coreStatus.innerText = "SYS ERROR";
  };

  synth.speak(utterance);
}

// Load voices constraint
if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = () => { /* Load ahead */ };
}