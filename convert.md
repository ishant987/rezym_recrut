# Migration Plan: Bolna + Vobiz → LiveKit Free Stack

## Why Switch?

| Factor | Bolna + Vobiz | LiveKit Stack |
|--------|--------------|---------------|
| Cost | Vobiz = paid after free tier | LiveKit Cloud free tier is generous; self-host = $0 |
| Complexity | Two services to auth + keep in sync | One unified platform |
| Telephony | Vobiz handles PSTN (real phone calls) | LiveKit handles WebRTC; for PSTN you add Twilio/SIP |
| Maintenance | ngrok + answer_url fragility | Direct WebSocket, no callback URL needed |
| Community | Smaller ecosystem | Large open-source community, active development |

**Verdict:** If your use case is browser/app-based voice (WebRTC), LiveKit is simpler and free.  
If you need real phone number calls (PSTN), you still need a SIP provider (Twilio has a free trial), but LiveKit handles everything else.

---

## New Architecture

```
User (Browser / App)
        │  WebRTC
        ▼
  LiveKit Server  ◄──►  Your Python Backend (Pipecat Agent)
        │                        │
        │                   STT (Deepgram / Whisper)
        │                   LLM (Claude / GPT)
        │                   TTS (ElevenLabs / Cartesia)
        │
  [Optional] SIP Trunk (Twilio) for real phone calls
```

**No more:**
- ngrok answer_url
- Vobiz 500 errors
- Bolna middleware

---

## Free Tier Reality Check

| Service | Free Tier |
|---------|-----------|
| LiveKit Cloud | 50GB bandwidth/month free |
| LiveKit Self-hosted | Completely free, unlimited |
| Deepgram STT | $200 credit on signup (~20-40 hrs audio) |
| OpenAI Whisper | Free if self-hosted |
| Claude API | Pay per token (no free tier, but cheap) |
| Cartesia TTS | Free tier available |
| ElevenLabs TTS | 10k chars/month free |

> **Practical:** For dev/testing, the free tiers cover everything. Production depends on your call volume.

---

## What Changes in Your Codebase

### Remove
- `vobiz_api_server.py` — the whole Vobiz HTTP callback server
- `bolna/` integration code
- ngrok setup for answer_url
- Vobiz auth headers (`X-Auth-ID`, `X-Auth-Token`)

### Add / Replace
- `livekit_agent.py` — your Pipecat pipeline connects as a LiveKit agent
- LiveKit token generation (server-side, ~10 lines)
- Frontend: LiveKit JS SDK to connect from browser

### Keep
- Your STT/LLM/TTS pipeline logic (Pipecat stays the same)
- Docker Compose structure
- Your `.env` pattern (just swap Vobiz keys for LiveKit keys)

---

## Step-by-Step Migration

### Step 1 — Get LiveKit credentials (5 min)
1. Go to [livekit.io](https://livekit.io) → Create free account
2. Create a project → copy `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
3. Add to your `.env`

### Step 2 — Install LiveKit + Pipecat transport (10 min)
```bash
pip install livekit livekit-agents
pip install "pipecat-ai[livekit]"
```

### Step 3 — Replace vobiz_api_server.py with livekit_agent.py
```python
# livekit_agent.py
import asyncio
from livekit.agents import AutoSubscribe, JobContext, WorkerOptions, cli, llm
from livekit.agents.voice_assistant import VoiceAssistant
from livekit.plugins import deepgram, openai, cartesia  # or your preferred STT/TTS

async def entrypoint(ctx: JobContext):
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    
    assistant = VoiceAssistant(
        vad=...,        # Voice Activity Detection
        stt=deepgram.STT(),
        llm=openai.LLM(),   # or Anthropic
        tts=cartesia.TTS(),
    )
    assistant.start(ctx.room)
    await asyncio.sleep(float("inf"))  # keep alive

if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
```

### Step 4 — Token generation endpoint (replaces Vobiz call initiation)
```python
# In your FastAPI/Flask app
from livekit import api

def generate_token(room_name: str, participant_name: str) -> str:
    token = api.AccessToken(
        api_key=LIVEKIT_API_KEY,
        api_secret=LIVEKIT_API_SECRET
    )
    token.with_grants(api.VideoGrants(
        room_join=True,
        room=room_name
    )).with_identity(participant_name)
    return token.to_jwt()
```

### Step 5 — Frontend (browser client)
```javascript
import { Room } from 'livekit-client';

const room = new Room();
await room.connect(LIVEKIT_URL, token);  // token from your backend
// Audio streams automatically — user can speak, agent responds
```

### Step 6 — Update docker-compose.yml
```yaml
services:
  agent:
    build: .
    command: python livekit_agent.py dev
    environment:
      - LIVEKIT_URL=${LIVEKIT_URL}
      - LIVEKIT_API_KEY=${LIVEKIT_API_KEY}
      - LIVEKIT_API_SECRET=${LIVEKIT_API_SECRET}

  # Remove: vobiz-app, ngrok
```

---

## Telephony (Real Phone Calls) — Sarvam AI

**No Twilio.** We use [Sarvam AI](https://sarvam.ai) for telephony. Sarvam provides Indian PSTN numbers and SIP trunking, making it the right choice for India-based deployments — better latency, INR pricing, and native support for Indian languages.

```
User calls Indian number → Sarvam SIP Trunk → LiveKit SIP → Your Agent
```

### Sarvam + LiveKit SIP Setup

```python
# LiveKit SIP Inbound Trunk — point it to Sarvam's SIP URI
from livekit import api

sip_client = api.SipClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET)

# Create inbound trunk using Sarvam's SIP credentials
await sip_client.create_sip_inbound_trunk(
    api.CreateSIPInboundTrunkRequest(
        trunk=api.SIPInboundTrunkInfo(
            name="sarvam-trunk",
            numbers=["+91XXXXXXXXXX"],   # your Sarvam number
            # Sarvam provides SIP URI, username, password from their dashboard
        )
    )
)
```

### Sarvam also provides STT + TTS for Indian languages

If your users speak Hindi, Tamil, Bengali, etc., Sarvam's own STT/TTS APIs are purpose-built for Indian languages and can replace Deepgram/ElevenLabs in your Pipecat pipeline:

```python
# In livekit_agent.py — use Sarvam STT/TTS instead of Deepgram/ElevenLabs
# Sarvam API: https://api.sarvam.ai
# Models: saarika (STT), bulbul (TTS)

assistant = VoiceAssistant(
    stt=SarvamSTT(api_key=SARVAM_API_KEY, language="hi-IN"),  # or custom wrapper
    llm=anthropic.LLM(),
    tts=SarvamTTS(api_key=SARVAM_API_KEY, voice="meera"),
)
```

> **Note:** Pipecat doesn't have a built-in Sarvam plugin yet — you'll need a thin wrapper around their REST API using Pipecat's `BaseSTTService` / `BaseTTSService`. This is ~50 lines of code and worth doing if Indian language support matters.

### .env additions
```env
SARVAM_API_KEY=your_sarvam_key
SARVAM_SIP_URI=your_sarvam_sip_uri
SARVAM_SIP_USERNAME=your_username
SARVAM_SIP_PASSWORD=your_password
```

---

## Files to Create / Modify

```
your-project/
├── livekit_agent.py          # NEW — replaces vobiz_api_server.py
├── token_server.py           # NEW — generates LiveKit room tokens
├── docker-compose.yml        # MODIFY — remove vobiz/ngrok, add agent service
├── .env                      # MODIFY — swap Vobiz keys for LiveKit keys
├── requirements.txt          # MODIFY — add livekit-agents, remove vobiz deps
├── frontend/
│   └── index.html            # MODIFY — add LiveKit JS SDK
└── vobiz_api_server.py       # DELETE
```

---

## Useful Resources

- [LiveKit Agents Quickstart](https://docs.livekit.io/agents/quickstart/)
- [Pipecat LiveKit Transport](https://docs.pipecat.ai/server/services/transport/livekit)
- [LiveKit + Pipecat example repo](https://github.com/pipecat-ai/pipecat/tree/main/examples/livekit)
- [LiveKit SIP / PSTN docs](https://docs.livekit.io/sip/)

---

## Summary

**Yes, do the switch.** The Vobiz 500 issue + paid model + ngrok fragility are all solved by moving to LiveKit. The core of your agent (STT → LLM → TTS via Pipecat) stays the same — you're really just replacing the telephony transport layer. Estimated migration time: **2–4 hours** for a dev familiar with the existing codebase.