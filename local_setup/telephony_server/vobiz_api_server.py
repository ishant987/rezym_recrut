import os
import json
import requests
import uuid
from dotenv import load_dotenv
import redis.asyncio as redis
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse, JSONResponse, Response

app = FastAPI()
load_dotenv()
port = 8001

# Vobiz credentials
# Auth ID is extracted from SIP domain: {auth_id}.sip.vobiz.ai
vobiz_sip_domain = os.getenv('VOBIZ_SIP_DOMAIN', '')
vobiz_auth_id = vobiz_sip_domain.split('.')[0] if vobiz_sip_domain else os.getenv('VOBIZ_AUTH_ID', '')
vobiz_auth_token = os.getenv('VOBIZ_PASSWORD', '')  # Auth token = SIP password
vobiz_username = os.getenv('VOBIZ_USERNAME', '')
vobiz_outbound_number = os.getenv('VOBIZ_OUTBOUND_NUMBER', '')


def populate_ngrok_tunnels():
    response = requests.get("http://ngrok:4040/api/tunnels")
    telephony_url, zypcaller_url = None, None

    if response.status_code == 200:
        data = response.json()
        for tunnel in data.get('tunnels', []):
            if tunnel['name'] == 'vobiz-app':
                telephony_url = tunnel['public_url']
            elif tunnel['name'] == 'zypcaller-app':
                zypcaller_url = tunnel['public_url'].replace('https:', 'wss:')
        return telephony_url, zypcaller_url
    else:
        print(f"Error: Unable to fetch tunnels. Status code: {response.status_code}")
        return None, None


@app.post('/call')
async def make_call(request: Request):
    try:
        call_details = await request.json()
        agent_id = call_details.get('agent_id')

        if not agent_id:
            raise HTTPException(status_code=400, detail="agent_id is required")

        recipient = call_details.get('recipient_phone_number')
        if not recipient:
            raise HTTPException(status_code=400, detail="recipient_phone_number is required")

        telephony_host, zypcaller_host = populate_ngrok_tunnels()
        print(f'telephony_host: {telephony_host}')
        print(f'zypcaller_host: {zypcaller_host}')

        if not telephony_host:
            raise HTTPException(status_code=503, detail="ngrok tunnels not available")

        # Vobiz Make Call API
        # Docs: https://docs.vobiz.ai/call/make-call
        url = f"https://api.vobiz.ai/api/v1/Account/{vobiz_auth_id}/Call/"
        headers = {
            "X-Auth-ID": vobiz_auth_id,
            "X-Auth-Token": vobiz_auth_token,
            "Content-Type": "application/json",
        }
        payload = {
            "from": vobiz_outbound_number,
            "to": recipient,
            "answer_url": f"{telephony_host}/vobiz_answer?zypcaller_host={zypcaller_host}&agent_id={agent_id}",
            "answer_method": "POST",
            "hangup_url": f"{telephony_host}/vobiz_hangup",
            "hangup_method": "POST",
        }

        print(f"Vobiz API URL: {url}")
        print(f"Vobiz payload: {json.dumps(payload, indent=2)}")

        resp = requests.post(url, json=payload, headers=headers, timeout=15)

        print(f"Vobiz response: {resp.status_code} — {resp.text}")

        if resp.status_code not in (200, 201, 202):
            raise HTTPException(
                status_code=502,
                detail=f"Vobiz API error: {resp.status_code} — {resp.text}"
            )

        result = resp.json()
        print(f"Vobiz call initiated: {result}")

        return JSONResponse(content={
            "status": "call_initiated",
            "vobiz_response": result,
        })

    except HTTPException:
        raise
    except Exception as e:
        print(f"Exception in make_call: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post('/vobiz_answer')
async def vobiz_answer(request: Request, zypcaller_host: str = Query(...), agent_id: str = Query(...)):
    """
    answer_url callback from Vobiz.
    Returns XML with <Stream> to connect bidirectional audio to the Bolna WebSocket.
    Docs: https://docs.vobiz.ai/xml/stream
    """
    try:
        # Log callback params from Vobiz
        form_data = await request.form() if request.headers.get('content-type', '').startswith('application/x-www-form-urlencoded') else {}
        body = dict(form_data) if form_data else {}
        try:
            body = await request.json()
        except Exception:
            pass
        print(f"Vobiz answer callback: {body}")

        zypcaller_ws_url = f"{zypcaller_host}/chat/v1/{agent_id}"
        print(f"Streaming to: {zypcaller_ws_url}")

        # Return Vobiz XML response with bidirectional Stream
        xml_response = f"""<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Stream bidirectional="true" keepCallAlive="true" contentType="audio/x-l16;rate=8000">{zypcaller_ws_url}</Stream>
</Response>"""

        return Response(content=xml_response, media_type="application/xml")

    except Exception as e:
        print(f"Exception in vobiz_answer: {e}")
        return Response(
            content='<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>',
            media_type="application/xml"
        )


@app.post('/vobiz_hangup')
async def vobiz_hangup(request: Request):
    """hangup_url callback from Vobiz — just logs the event."""
    try:
        body = {}
        try:
            body = await request.json()
        except Exception:
            try:
                form_data = await request.form()
                body = dict(form_data)
            except Exception:
                pass
        print(f"Vobiz hangup callback: {body}")
    except Exception as e:
        print(f"Exception in vobiz_hangup: {e}")
    return PlainTextResponse("ok", status_code=200)


@app.get('/')
async def root():
    return {"status": "vobiz telephony server running"}


@app.get('/health')
async def health():
    return {
        "status": "ok",
        "auth_id": vobiz_auth_id,
        "outbound_number": vobiz_outbound_number,
    }
