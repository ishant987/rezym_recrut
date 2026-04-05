"""
Token server — generates LiveKit room tokens and dispatches the agent.
Run: uvicorn token_server:app --host 0.0.0.0 --port 8001
"""
import os
import datetime
import json
import ssl
import aiohttp
import certifi
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from livekit.api import AccessToken, VideoGrants, LiveKitAPI

load_dotenv()
os.environ.setdefault("SSL_CERT_FILE", certifi.where())

LIVEKIT_URL = os.getenv("LIVEKIT_URL", "")
LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY", "")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET", "")
AGENT_NAME = "zypcaller-agent"

app = FastAPI(title="ZypCaller Token Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TokenRequest(BaseModel):
    room_name: str = "zypcaller-room"
    participant_name: str = "user"
    metadata: dict[str, str] = Field(default_factory=dict)


@app.post("/token")
async def create_token(req: TokenRequest):
    if not LIVEKIT_API_KEY or not LIVEKIT_API_SECRET:
        raise HTTPException(status_code=500, detail="LiveKit credentials not configured")

    token = AccessToken(
        api_key=LIVEKIT_API_KEY,
        api_secret=LIVEKIT_API_SECRET,
    )
    token.with_identity(req.participant_name)
    token.with_name(req.participant_name)
    token.with_metadata(json.dumps(req.metadata))
    token.with_grants(
        VideoGrants(
            room_join=True,
            room=req.room_name,
            room_create=True,
            can_publish=True,
            can_subscribe=True,
        )
    )
    token.with_ttl(datetime.timedelta(hours=1))

    jwt_token = token.to_jwt()

    # Dispatch the agent into the room
    try:
        ssl_context = ssl.create_default_context(cafile=certifi.where())
        connector = aiohttp.TCPConnector(ssl=ssl_context)
        async with aiohttp.ClientSession(connector=connector) as session:
            async with LiveKitAPI(
                url=LIVEKIT_URL,
                api_key=LIVEKIT_API_KEY,
                api_secret=LIVEKIT_API_SECRET,
                session=session,
            ) as lk_api:
                from livekit.api import CreateAgentDispatchRequest
                await lk_api.agent_dispatch.create_dispatch(
                    CreateAgentDispatchRequest(
                        room=req.room_name,
                        agent_name=AGENT_NAME,
                    )
                )
                print(f"Dispatched agent '{AGENT_NAME}' to room '{req.room_name}'")
    except Exception as e:
        print(f"Warning: Could not dispatch agent: {e}")
        # Don't fail the token request — agent might auto-join via room event

    return {
        "token": jwt_token,
        "url": LIVEKIT_URL,
        "room": req.room_name,
    }


@app.get("/")
async def serve_frontend():
    return FileResponse("frontend/index.html")


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "livekit_url": LIVEKIT_URL,
        "has_credentials": bool(LIVEKIT_API_KEY and LIVEKIT_API_SECRET),
    }
