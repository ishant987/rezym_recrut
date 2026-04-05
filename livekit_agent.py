"""
LiveKit Voice Agent — Deepgram STT + OpenAI-compatible TTS + LLM
Uses built-in LiveKit plugins. Supports OpenRouter for LLM.
"""
import os
from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import (
    AgentSession,
    Agent,
    AgentServer,
    room_io,
)
from livekit.plugins import silero, noise_cancellation, openai, deepgram

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY", "")

# Detect if the key is OpenRouter (starts with sk-or-)
IS_OPENROUTER = OPENAI_API_KEY.startswith("sk-or-")


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  Agent Definition
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

class VoiceAssistant(Agent):
    def __init__(self, preferred_language: str = "en") -> None:
        language_instruction = (
            "Respond in Hindi when the user prefers Hindi or begins speaking Hindi."
            if preferred_language == "hi"
            else "Respond in English unless the user clearly switches languages."
        )
        super().__init__(
            instructions=f"""You are a friendly AI voice assistant for ZypCaller.
You are in a live browser call, so sound natural, warm, and responsive.
Keep every reply concise, usually 1-2 short sentences.
{language_instruction}
Never use markdown, bullet points, or special formatting in your responses.""",
        )


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#  Server + Session
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

server = AgentServer()


@server.rtc_session(agent_name="zypcaller-agent")
async def zypcaller_session(ctx: agents.JobContext):
    preferred_language = "en"

    # STT: Use Deepgram (has its own API key, reliable)
    chosen_stt = deepgram.STT(
        model="nova-3",
        language="multi",
        api_key=DEEPGRAM_API_KEY,
    )

    # LLM: Use OpenRouter if detected, else OpenAI
    if IS_OPENROUTER:
        chosen_llm = openai.LLM(
            model="openai/gpt-4o-mini",
            api_key=OPENAI_API_KEY,
            base_url="https://openrouter.ai/api/v1",
        )
    else:
        chosen_llm = openai.LLM(model="gpt-4o-mini")

    # TTS: Use OpenAI TTS (requires real OpenAI key) or Deepgram TTS
    # Since user may not have real OpenAI key, use Deepgram TTS
    chosen_tts = deepgram.TTS(
        model="aura-2-theia-en",
        api_key=DEEPGRAM_API_KEY,
    )

    session = AgentSession(
        stt=chosen_stt,
        llm=chosen_llm,
        tts=chosen_tts,
        vad=silero.VAD.load(),
    )

    await session.start(
        room=ctx.room,
        agent=VoiceAssistant(preferred_language=preferred_language),
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=lambda params: (
                    noise_cancellation.BVCTelephony()
                    if params.participant.kind == rtc.ParticipantKind.PARTICIPANT_KIND_SIP
                    else noise_cancellation.BVC()
                ),
            ),
        ),
    )

    await session.generate_reply(
        instructions=(
            "Greet the user warmly, mention that the call is connected, and ask how you can help."
            if preferred_language != "hi"
            else "User ko warmly greet karo, batao ki call connect ho gayi hai, aur pucho aap kaise help kar sakte ho."
        )
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
