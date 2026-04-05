import re

with open("frontend/public/room.html", "r") as f:
    room_raw = f.read()

with open("interview_design.html", "r") as f:
    design = f.read()

# Extract script blocks
script_match = re.search(r'(<script>.*?</script>)', room_raw, re.DOTALL)
if script_match:
    script_content = script_match.group(1)
else:
    script_content = ""

livekit_tag = '<script src="https://unpkg.com/livekit-client@2/dist/livekit-client.umd.js"></script>'

# 1. call-btn
design = design.replace('<button class="bg-primary text-on-primary font-headline font-bold py-2 px-5 rounded-lg text-sm shadow-md transition-all active:opacity-80">Start Session</button>', '<button id="call-btn" class="bg-primary text-on-primary font-headline font-bold py-2 px-5 rounded-lg text-sm shadow-md transition-all active:opacity-80">Start Session</button>')

# 2. Add local-video
video_replace = '<video id="local-video" class="w-full h-full object-cover" autoplay muted playsinline></video><div id="video-empty" class="absolute inset-0 flex items-center justify-center text-white bg-black/50 z-20 font-bold" style="display:none;">Loading...</div>'
design = re.sub(r'<img class="w-full h-full object-cover opacity-90"[^>]*>', video_replace, design)

# 3. Add mute-btn
design = design.replace('<button class="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white hover:bg-primary transition-all">\n<span class="material-symbols-outlined">mic</span>', '<button id="mute-btn" class="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white hover:bg-primary transition-all">\n<span class="material-symbols-outlined">mic</span>')

# 4. Agent orb -> The inner content of recruiter PIP
orb_replace = '<div id="agent-orb" class="w-full h-full bg-slate-800 flex items-center justify-center"><span class="material-symbols-outlined text-white text-4xl">psychology</span><span id="agent-state" class="hidden"></span></div>'
design = re.sub(r'<img class="w-full h-full object-cover" data-alt="professional woman[^>]*>', orb_replace, design)

# 5. Hidden UI requirements for livekit script to not throw errors
hidden_els = """
<div style="display:none;">
    <span id="status-dot"></span>
    <span id="status-text"></span>
    <span id="room-name"></span>
    <span id="participant-name"></span>
    <span id="agent-presence"></span>
    <select id="language-select"><option value="en">EN</option></select>
    <div id="local-meter"><span></span></div>
    <div id="agent-meter"><span></span></div>
</div>
"""
design = design.replace('</body>', hidden_els + '\n</body>')

# 6. Transcripts and Captions
design = design.replace('class="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"', 'class="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" id="transcript-list"')
design = design.replace('<!-- Transcription Snippet -->', '<div id="transcript-empty" class="text-xs text-on-surface-variant text-center my-4">Your call will appear here when ready</div>')

# Caption elements (in the UI, we can use the top section of insights)
design = design.replace('Real-time Analysis</p>', 'Real-time Analysis</p><p id="caption-speaker" class="hidden"></p><p id="caption-text" class="hidden"></p>')

final_html = design.replace("</body>", f"{livekit_tag}\n{script_content}\n</body>")

with open("frontend/public/room.html", "w") as f:
    f.write(final_html)
