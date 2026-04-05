# WebRTC AI Video Call — Implementation Guide
### Stack: WebRTC + Sarvam AI (Voice) + OpenAI (Agent Brain)

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER / CLIENT                         │
│                                                                 │
│  ┌─────────────┐    ┌──────────────┐    ┌──────────────────┐   │
│  │  Webcam /   │    │  WebRTC Peer │    │  Audio Worklet   │   │
│  │  Microphone │───▶│  Connection  │    │  (VAD + Buffer)  │   │
│  └─────────────┘    └──────┬───────┘    └────────┬─────────┘   │
│                            │                     │             │
└────────────────────────────┼─────────────────────┼─────────────┘
                             │ Signaling            │ Audio chunks
                             ▼                     ▼
┌────────────────────────────────────────────────────────────────┐
│                        NODE.JS SERVER                           │
│                                                                 │
│  ┌────────────┐   ┌─────────────┐   ┌──────────────────────┐  │
│  │  Socket.io │   │  WebRTC     │   │  Orchestration Loop  │  │
│  │  Signaling │   │  TURN/STUN  │   │                      │  │
│  └────────────┘   └─────────────┘   │  1. VAD detects end  │  │
│                                     │  2. Sarvam STT call  │  │
│  ┌────────────────────────────────┐ │  3. OpenAI GPT-4o    │  │
│  │         API Pipeline          │ │  4. Sarvam TTS call  │  │
│  │                               │ │  5. Stream audio back │  │
│  │  Sarvam AI ◀──▶ OpenAI GPT-4o │ └──────────────────────┘  │
│  └────────────────────────────────┘                            │
└────────────────────────────────────────────────────────────────┘
```

---

## 📦 Project Structure

```
webrtc-ai-call/
├── server/
│   ├── index.js               # Express + Socket.io server
│   ├── orchestrator.js        # Main AI pipeline loop
│   ├── sarvam.js              # Sarvam AI (STT + TTS) client
│   ├── openai.js              # OpenAI GPT-4o client
│   ├── vad.js                 # Voice Activity Detection helper
│   └── .env
├── client/
│   ├── index.html
│   ├── app.js                 # WebRTC + Socket.io client logic
│   ├── audioWorklet.js        # AudioWorkletProcessor (VAD + chunks)
│   └── style.css
├── package.json
└── README.md
```

---

## ⚙️ Environment Variables

```env
# .env
OPENAI_API_KEY=sk-...
SARVAM_API_KEY=your-sarvam-key
PORT=3000

# WebRTC
STUN_URL=stun:stun.l.google.com:19302
# Optional TURN (required for prod, behind NAT)
TURN_URL=turn:your-turn-server.com
TURN_USERNAME=user
TURN_CREDENTIAL=pass
```

---

## 📥 Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "openai": "^4.28.0",
    "axios": "^1.6.7",
    "form-data": "^4.0.0",
    "dotenv": "^16.4.1",
    "cors": "^2.8.5",
    "node-vad": "^1.1.0"
  }
}
```

Install:
```bash
npm install
```

---

## 1️⃣ Server Entry Point — `server/index.js`

```javascript
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
require("dotenv").config();

const { handleSignaling } = require("./orchestrator");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(express.static(path.join(__dirname, "../client")));
app.use(express.json());

io.on("connection", (socket) => {
  console.log(`[+] Client connected: ${socket.id}`);
  handleSignaling(socket, io);

  socket.on("disconnect", () => {
    console.log(`[-] Client disconnected: ${socket.id}`);
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log(`🚀 Server running on port ${process.env.PORT || 3000}`);
});
```

---

## 2️⃣ Sarvam AI Client — `server/sarvam.js`

Sarvam AI provides:
- **Speech-to-Text (STT)**: `/v1/speech-to-text` — supports Hindi, English, and 10+ Indian languages
- **Text-to-Speech (TTS)**: `/v1/text-to-speech` — natural Indian voice output

```javascript
const axios = require("axios");
const FormData = require("form-data");

const SARVAM_BASE = "https://api.sarvam.ai";
const HEADERS = { "api-subscription-key": process.env.SARVAM_API_KEY };

/**
 * Convert audio buffer (PCM/WAV) to text using Sarvam STT
 * @param {Buffer} audioBuffer - Raw audio buffer (WAV format)
 * @param {string} languageCode - e.g. "hi-IN", "en-IN", "te-IN"
 * @returns {string} transcript
 */
async function speechToText(audioBuffer, languageCode = "en-IN") {
  const form = new FormData();
  form.append("file", audioBuffer, {
    filename: "audio.wav",
    contentType: "audio/wav",
  });
  form.append("language_code", languageCode);
  form.append("model", "saarika:v2");           // Latest Sarvam STT model
  form.append("with_timestamps", "false");

  const res = await axios.post(
    `${SARVAM_BASE}/speech-to-text`,
    form,
    { headers: { ...HEADERS, ...form.getHeaders() } }
  );

  return res.data.transcript || "";
}

/**
 * Convert text to speech using Sarvam TTS
 * @param {string} text - AI response text
 * @param {string} languageCode - e.g. "hi-IN", "en-IN"
 * @returns {Buffer} audio buffer (WAV/PCM)
 */
async function textToSpeech(text, languageCode = "en-IN") {
  const res = await axios.post(
    `${SARVAM_BASE}/text-to-speech`,
    {
      inputs: [text],
      target_language_code: languageCode,
      speaker: "meera",                         // Natural Indian English voice
      model: "bulbul:v1",                       // Latest Sarvam TTS model
      pitch: 0,
      pace: 1.0,
      loudness: 1.5,
      speech_sample_rate: 16000,
      enable_preprocessing: true,
    },
    { headers: HEADERS }
  );

  // Response is base64 encoded WAV audio
  const base64Audio = res.data.audios[0];
  return Buffer.from(base64Audio, "base64");
}

module.exports = { speechToText, textToSpeech };
```

### Sarvam Voice Options

| Speaker | Language | Style |
|---------|----------|-------|
| `meera` | en-IN, hi-IN | Natural, warm |
| `pavithra` | hi-IN | Formal |
| `amol` | hi-IN | Male, neutral |
| `arvind` | en-IN | Male, clear |

---

## 3️⃣ OpenAI Agent — `server/openai.js`

```javascript
const OpenAI = require("openai").default;

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Persistent conversation history per session
const sessions = new Map();

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, [
      {
        role: "system",
        content: `You are a helpful, friendly AI assistant on a video call.
Keep responses concise (2-3 sentences max) and conversational.
Speak naturally — avoid bullet points or markdown formatting.
You are talking to someone in real-time; be warm and responsive.
If asked to help with tasks, be direct and clear.`,
      },
    ]);
  }
  return sessions.get(sessionId);
}

/**
 * Send user transcript to OpenAI and get agent response
 * @param {string} sessionId - Unique per user session
 * @param {string} userText - Transcript from Sarvam STT
 * @returns {string} AI text response
 */
async function getAgentResponse(sessionId, userText) {
  const history = getSession(sessionId);

  history.push({ role: "user", content: userText });

  const completion = await client.chat.completions.create({
    model: "gpt-4o",
    messages: history,
    temperature: 0.7,
    max_tokens: 150,        // Keep responses short for low latency TTS
    stream: false,
  });

  const reply = completion.choices[0].message.content.trim();
  history.push({ role: "assistant", content: reply });

  // Keep context window manageable (last 20 turns)
  if (history.length > 42) {
    history.splice(1, 2);   // Remove oldest user/assistant pair (keep system prompt)
  }

  return reply;
}

function clearSession(sessionId) {
  sessions.delete(sessionId);
}

module.exports = { getAgentResponse, clearSession };
```

---

## 4️⃣ Orchestration Loop — `server/orchestrator.js`

This is the **core pipeline** connecting WebRTC audio → STT → LLM → TTS → audio back.

```javascript
const { speechToText, textToSpeech } = require("./sarvam");
const { getAgentResponse, clearSession } = require("./openai");

// Audio chunk accumulator per socket
const audioBuffers = new Map();

function handleSignaling(socket, io) {
  const sessionId = socket.id;

  // ── WebRTC Signaling ────────────────────────────────────────────
  socket.on("offer", (data) => {
    socket.broadcast.emit("offer", data);
  });

  socket.on("answer", (data) => {
    socket.broadcast.emit("answer", data);
  });

  socket.on("ice-candidate", (data) => {
    socket.broadcast.emit("ice-candidate", data);
  });

  // ── Audio Pipeline ───────────────────────────────────────────────
  // Client sends raw PCM chunks + signals end of utterance via VAD
  socket.on("audio-chunk", (chunk) => {
    if (!audioBuffers.has(sessionId)) {
      audioBuffers.set(sessionId, []);
    }
    audioBuffers.get(sessionId).push(Buffer.from(chunk));
  });

  // Client VAD signals "user stopped speaking"
  socket.on("utterance-end", async (meta) => {
    const chunks = audioBuffers.get(sessionId);
    if (!chunks || chunks.length === 0) return;

    const audioBuffer = Buffer.concat(chunks);
    audioBuffers.set(sessionId, []);          // Reset buffer

    try {
      // Emit typing indicator to client
      socket.emit("ai-thinking", true);

      // Step 1: Sarvam STT
      const language = meta?.language || "en-IN";
      const transcript = await speechToText(audioBuffer, language);
      console.log(`[STT] ${sessionId}: "${transcript}"`);

      if (!transcript.trim()) {
        socket.emit("ai-thinking", false);
        return;
      }

      // Emit transcript back to UI
      socket.emit("transcript", { role: "user", text: transcript });

      // Step 2: OpenAI GPT-4o
      const aiText = await getAgentResponse(sessionId, transcript);
      console.log(`[GPT] ${sessionId}: "${aiText}"`);

      socket.emit("transcript", { role: "ai", text: aiText });

      // Step 3: Sarvam TTS
      const audioOut = await textToSpeech(aiText, language);

      socket.emit("ai-thinking", false);

      // Step 4: Send audio back to client
      socket.emit("ai-audio", audioOut);

    } catch (err) {
      console.error("[Pipeline Error]", err.message);
      socket.emit("ai-thinking", false);
      socket.emit("error", "Something went wrong. Please try again.");
    }
  });

  // ── Session cleanup ──────────────────────────────────────────────
  socket.on("disconnect", () => {
    audioBuffers.delete(sessionId);
    clearSession(sessionId);
  });
}

module.exports = { handleSignaling };
```

---

## 5️⃣ Audio Worklet — `client/audioWorklet.js`

Runs in a dedicated audio thread; handles VAD and sends chunks to main thread.

```javascript
// Registered as "vad-processor" AudioWorklet
class VADProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.silenceThreshold = 0.01;     // RMS energy threshold
    this.silenceFrames = 0;
    this.speechFrames = 0;
    this.silenceLimit = 80;           // ~1.6s silence at 128 samples/frame @ 16kHz
    this.isSpeaking = false;
    this.buffer = [];
  }

  process(inputs) {
    const input = inputs[0]?.[0];
    if (!input) return true;

    const rms = Math.sqrt(input.reduce((sum, v) => sum + v * v, 0) / input.length);

    if (rms > this.silenceThreshold) {
      this.isSpeaking = true;
      this.silenceFrames = 0;
      this.speechFrames++;
    } else if (this.isSpeaking) {
      this.silenceFrames++;
    }

    if (this.isSpeaking) {
      // Convert Float32 to Int16 PCM
      const int16 = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        int16[i] = Math.max(-32768, Math.min(32767, input[i] * 32768));
      }
      this.buffer.push(int16.buffer);
    }

    // End of utterance: sustained silence after speech
    if (this.isSpeaking && this.silenceFrames > this.silenceLimit && this.speechFrames > 10) {
      this.port.postMessage({ type: "utterance-end", chunks: this.buffer });
      this.buffer = [];
      this.isSpeaking = false;
      this.silenceFrames = 0;
      this.speechFrames = 0;
    }

    return true;
  }
}

registerProcessor("vad-processor", VADProcessor);
```

---

## 6️⃣ Client App — `client/app.js`

```javascript
const socket = io();
let localStream, peerConnection, audioContext, vadNode;

const ICE_CONFIG = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    // Add TURN for production:
    // { urls: "turn:your-server", username: "u", credential: "p" }
  ],
};

// ── Setup WebRTC ──────────────────────────────────────────────────
async function startCall() {
  localStream = await navigator.mediaDevices.getUserMedia({
    video: true,
    audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true },
  });

  document.getElementById("localVideo").srcObject = localStream;

  // Setup VAD pipeline
  await setupVAD(localStream);

  // Setup WebRTC peer connection
  peerConnection = new RTCPeerConnection(ICE_CONFIG);
  localStream.getTracks().forEach((t) => peerConnection.addTrack(t, localStream));

  peerConnection.ontrack = (e) => {
    document.getElementById("remoteVideo").srcObject = e.streams[0];
  };

  peerConnection.onicecandidate = (e) => {
    if (e.candidate) socket.emit("ice-candidate", e.candidate);
  };

  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  socket.emit("offer", offer);
}

// ── VAD + Audio Chunk Pipeline ────────────────────────────────────
async function setupVAD(stream) {
  audioContext = new AudioContext({ sampleRate: 16000 });
  await audioContext.audioWorklet.addModule("/audioWorklet.js");

  const source = audioContext.createMediaStreamSource(stream);
  vadNode = new AudioWorkletNode(audioContext, "vad-processor");

  source.connect(vadNode);

  vadNode.port.onmessage = (e) => {
    if (e.data.type === "utterance-end") {
      const combined = mergeInt16Arrays(e.data.chunks);
      const wavBuffer = encodeWAV(combined, 16000);
      socket.emit("audio-chunk", wavBuffer);
      socket.emit("utterance-end", { language: "en-IN" });
    }
  };
}

// ── WAV encoding helper ───────────────────────────────────────────
function encodeWAV(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.byteLength);
  const view = new DataView(buffer);
  const writeStr = (o, s) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + samples.byteLength, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, samples.byteLength, true);
  new Int16Array(buffer, 44).set(new Int16Array(samples));
  return buffer;
}

function mergeInt16Arrays(chunks) {
  const total = chunks.reduce((s, c) => s + c.byteLength, 0);
  const out = new Int16Array(total / 2);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(new Int16Array(chunk), offset);
    offset += chunk.byteLength / 2;
  }
  return out.buffer;
}

// ── Socket Events ─────────────────────────────────────────────────
socket.on("offer", async (offer) => {
  if (!peerConnection) {
    peerConnection = new RTCPeerConnection(ICE_CONFIG);
  }
  await peerConnection.setRemoteDescription(offer);
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  socket.emit("answer", answer);
});

socket.on("answer", (answer) => {
  peerConnection.setRemoteDescription(answer);
});

socket.on("ice-candidate", (candidate) => {
  peerConnection.addIceCandidate(candidate);
});

// Play AI audio response
socket.on("ai-audio", async (audioData) => {
  const buffer = await audioContext.decodeAudioData(audioData.buffer || audioData);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start();
});

socket.on("transcript", ({ role, text }) => {
  appendTranscript(role, text);
});

socket.on("ai-thinking", (isThinking) => {
  document.getElementById("thinkingIndicator").style.display =
    isThinking ? "block" : "none";
});

// ── UI Helpers ────────────────────────────────────────────────────
function appendTranscript(role, text) {
  const div = document.getElementById("transcript");
  const p = document.createElement("p");
  p.className = role === "ai" ? "ai-msg" : "user-msg";
  p.textContent = `${role === "ai" ? "🤖 AI" : "👤 You"}: ${text}`;
  div.appendChild(p);
  div.scrollTop = div.scrollHeight;
}

document.getElementById("startBtn").addEventListener("click", startCall);
```

---

## 7️⃣ Client HTML — `client/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>AI Video Call</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="container">
    <h1>🤖 AI Video Call</h1>

    <div class="video-grid">
      <div class="video-wrap">
        <video id="localVideo" autoplay muted playsinline></video>
        <span class="label">You</span>
      </div>
      <div class="video-wrap ai-side">
        <div class="ai-avatar">🤖</div>
        <span class="label">AI Assistant</span>
        <div id="thinkingIndicator" class="thinking" style="display:none;">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>

    <button id="startBtn">Start Call</button>

    <div id="transcript" class="transcript"></div>
  </div>

  <script src="/socket.io/socket.io.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

---

## ⚡ Latency Optimization Strategy

The key to **fluent conversation** is minimizing round-trip latency:

| Step | Optimization | Target |
|------|--------------|--------|
| VAD | Tune silence threshold per environment | ~300ms detection delay |
| STT (Sarvam) | Use `saarika:v2` model, send WAV directly | ~200-400ms |
| LLM (OpenAI) | Use `gpt-4o`, `max_tokens: 150`, no streaming needed | ~300-600ms |
| TTS (Sarvam) | Use `bulbul:v1`, 16kHz sample rate | ~200-400ms |
| Audio playback | Decode + play immediately on receipt | ~50ms |
| **Total** | **All steps in sequence** | **~1.0–1.8s** |

### Additional Tips

- **Pre-buffer TTS**: Start sending the first 0.5s of audio before full generation completes (if Sarvam supports streaming TTS in future).
- **Interrupt handling**: If the user starts speaking while AI is playing audio, stop the AI `AudioBufferSourceNode` immediately.
- **Language detection**: Let user select language once; persist per session.
- **Echo cancellation**: Always enable `echoCancellation: true` on `getUserMedia` to prevent AI audio from feeding back into VAD.

---

## 🔊 Interrupt Handling (Barge-In)

Allow the user to interrupt the AI mid-sentence:

```javascript
let currentAISource = null;

socket.on("ai-audio", async (audioData) => {
  // Stop previous AI speech if still playing
  if (currentAISource) {
    currentAISource.stop();
    currentAISource = null;
  }

  const buffer = await audioContext.decodeAudioData(audioData.buffer || audioData);
  currentAISource = audioContext.createBufferSource();
  currentAISource.buffer = buffer;
  currentAISource.connect(audioContext.destination);
  currentAISource.start();
  currentAISource.onended = () => (currentAISource = null);
});

// In VAD: if speech detected while AI is playing, stop AI
vadNode.port.onmessage = (e) => {
  if (e.data.type === "utterance-end") {
    if (currentAISource) {
      currentAISource.stop();   // Barge-in: user spoke over AI
      currentAISource = null;
    }
    // ... rest of pipeline
  }
};
```

---

## 🌍 Multi-Language Support

Sarvam AI supports these Indian languages out of the box:

| Code | Language |
|------|----------|
| `hi-IN` | Hindi |
| `en-IN` | English (Indian) |
| `te-IN` | Telugu |
| `ta-IN` | Tamil |
| `kn-IN` | Kannada |
| `ml-IN` | Malayalam |
| `gu-IN` | Gujarati |
| `mr-IN` | Marathi |
| `bn-IN` | Bengali |
| `od-IN` | Odia |

Add a language selector in your UI and pass it via `socket.emit("utterance-end", { language: "hi-IN" })`.

---

## 🚀 Deployment Checklist

- [ ] Set all `.env` variables in production
- [ ] Add a TURN server (Twilio TURN or coturn) — required behind corporate NATs
- [ ] Use HTTPS (required for `getUserMedia` in browsers)
- [ ] Rate-limit the `/utterance-end` socket event to prevent abuse
- [ ] Add session expiry for OpenAI conversation history
- [ ] Monitor Sarvam + OpenAI API quotas
- [ ] Test on mobile browsers (iOS Safari requires user gesture to start `AudioContext`)

---

## 🧪 Quick Local Test

```bash
# 1. Clone and install
npm install

# 2. Set your keys
cp .env.example .env
# Edit .env with OPENAI_API_KEY and SARVAM_API_KEY

# 3. Run
node server/index.js

# 4. Open browser
open http://localhost:3000
# Click "Start Call" and speak — AI responds in ~1-2 seconds
```

---

## 📌 Where You Are Now (Half-Way Checkpoint)

Based on typical progress at this stage, you likely have:

✅ WebRTC peer connection established  
✅ Local video/audio stream working  
✅ Socket.io signaling (offer/answer/ICE) functional  
⬜ Audio chunk capture + VAD pipeline  
⬜ Server-side Sarvam STT integration  
⬜ OpenAI GPT-4o response pipeline  
⬜ Sarvam TTS + audio playback back to browser  
⬜ Interrupt/barge-in handling  
⬜ Conversation transcript UI  

**Next immediate step**: Implement the `audioWorklet.js` VAD processor and wire the `utterance-end` event to the server orchestrator.

---

*Built with: WebRTC · Socket.io · Sarvam AI (saarika:v2 STT + bulbul:v1 TTS) · OpenAI GPT-4o*