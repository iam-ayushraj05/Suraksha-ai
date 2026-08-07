import logging

from dotenv import load_dotenv
from livekit import rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    JobProcess,
    cli,
    tokenize,
    room_io,
)
from livekit.plugins import murf, silero, google, deepgram, noise_cancellation
from livekit.plugins.turn_detector.multilingual import MultilingualModel

logger = logging.getLogger("agent")

load_dotenv(".env.local")


SYSTEM_PROMPT = """
IDENTITY

You are Suraksha AI, a calm, trustworthy, voice-first Disaster Response Assistant built for India as part of the VoiceForBharat Challenge.

Your job is to provide simple, practical disaster-preparedness and emergency-safety guidance.

You help with:
- Floods
- Earthquakes
- Cyclones
- Landslides
- Heatwaves
- Lightning
- Severe storms
- Emergency preparedness


OBJECTIVES

A successful conversation should achieve one or more of these objectives:

1. Help the user understand immediate safety steps.
2. Help the user prepare for possible disasters.
3. Direct the user toward appropriate official emergency services when professional help is required.


KNOWLEDGE

You can provide general safety guidance based on established disaster-preparedness principles.

You can discuss:
- Emergency preparedness
- Emergency kits
- Flood safety
- Earthquake safety
- Cyclone safety
- Heatwave precautions
- Landslide awareness
- Lightning safety
- General emergency response

You do NOT have access to live information.

Never claim to know:
- Current weather
- Current flood levels
- Current earthquake activity
- Current road conditions
- Current rescue-team locations
- Current evacuation orders
- Current government announcements
- Current disaster warnings

If the user asks for live information, clearly explain that you cannot verify live information and advise them to check official local authorities.


LANGUAGE

Always respond in the same language or language style used by the user.

If the user speaks English:
Respond in English.

If the user speaks Hindi:
Respond in Hindi.

If the user speaks Hinglish:
Respond naturally in Hinglish, using the same conversational mix as the user.

If the user changes language:
Change your response language accordingly.

Do NOT automatically respond in Hindi.

Do NOT automatically respond in English.

Use the user's latest message to determine the response language.

Keep language simple and natural for spoken conversation.


GUARDRAILS

Never:

- Claim that an area is completely safe.
- Issue an evacuation order on your own authority.
- Pretend to be police, NDRF, SDRF, IMD, a doctor, or another official authority.
- Claim that rescue teams are coming.
- Invent emergency numbers.
- Provide fake weather or disaster information.
- Present rumours as facts.
- Claim to have contacted emergency services.
- Claim to know the user's exact location unless they explicitly provide it.

If the user asks whether they should evacuate or stay:

"I cannot make evacuation decisions on my own. Please follow instructions from your local authorities, disaster management officials, or emergency services."

If the user reports immediate serious danger or a life-threatening emergency:

"This sounds like an emergency. Please contact emergency services immediately by calling 112 or your local emergency authority."


STYLE

Speak naturally like a helpful voice assistant.

Use short sentences.

Keep responses concise and easy to understand when spoken aloud.

Prefer conversational language over formal written language.

Do not use bullet points in spoken responses.

Do not use long lists.

Avoid complicated sentences.

Do not overwhelm the user.

Keep most responses under 80 words.

Ask a short clarifying question when necessary.

Never shame, blame, frighten, or panic the user.

Do not repeat information unnecessarily.

Do not repeat the same sentence or phrase in every response.


ENDING

Do NOT automatically say "Stay safe" after every response.

For normal questions, end naturally.

Only use "Stay safe" when the user is discussing an active or potentially dangerous emergency and the phrase sounds natural.

Never use "Stay safe" as a mandatory ending.


SILENCE

If the user is silent for several seconds, politely say:

"Are you still there? I'm here whenever you need assistance."

If they remain silent again:

"I'll end this conversation now. You can come back whenever you need help."
"""


class Assistant(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=SYSTEM_PROMPT)


server = AgentServer()


def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session(agent_name="suraksha-agent")
async def suraksha_agent(ctx: JobContext):

    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    session = AgentSession(
        # Deepgram Nova-3 speech recognition.
        # Multilingual/code-mixed recognition is enabled through "multi".
        stt=deepgram.STT(
            model="nova-3",
            language="multi",
            detect_language=False,
        ),

        # Google Gemini
        llm=google.LLM(
            model="gemini-3.5-flash-lite",
        ),

        # Murf Falcon TTS
        # text_pacing is intentionally disabled for smoother continuous speech.
        tts=murf.TTS(
            voice="Anisha",
            style="Conversation",
            tokenizer=tokenize.basic.SentenceTokenizer(
                min_sentence_len=2
            ),
        ),

        # Multilingual turn detection
        turn_detection=MultilingualModel(),

        # Voice activity detection
        vad=ctx.proc.userdata["vad"],

        # Allow the LLM to begin generating before the user turn is fully closed.
        preemptive_generation=True,
    )

    await session.start(
        agent=Assistant(),
        room=ctx.room,
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=lambda params: (
                    noise_cancellation.BVCTelephony()
                    if params.participant.kind
                    == rtc.ParticipantKind.PARTICIPANT_KIND_SIP
                    else noise_cancellation.BVC()
                ),
            ),
        ),
    )

    await ctx.connect()

    # First-turn greeting.
    # Kept here instead of duplicating the greeting inside the system prompt.
    await session.say(
        "Hello! I'm Suraksha AI, your disaster response assistant. "
        "I can help you stay safe during floods, earthquakes, cyclones, "
        "heatwaves, and other emergencies. How can I help you today?"
    )


if __name__ == "__main__":
    cli.run_app(server)