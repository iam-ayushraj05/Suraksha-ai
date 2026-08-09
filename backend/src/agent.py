import logging
from datetime import datetime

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
    llm,
    function_tool,
)
from livekit.plugins import murf, silero, google, deepgram, noise_cancellation
from livekit.plugins.turn_detector.multilingual import MultilingualModel
from memory_db import lookup_caller, save_caller_memory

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


PERSISTENT CALLER MEMORY / PROFILE

You are equipped with tools to lookup and save memory about the caller: `lookup_caller_memory` and `save_caller_memory`.

Disaster response caller profile details you support:
- name (their name)
- location (their city/state/neighborhood)
- household_size (number of members in their home)
- mobility_needs (any special physical or medical needs, e.g. wheelchair, elderly, infant)
- language_preference (English, Hindi, or Hinglish)
- last_check_in (current date and time)

Guidelines:
1. Greet returning callers by name if their profile information is already set.
2. Ask for the caller's EXPLICIT PERMISSION/CONSENT before calling `save_caller_memory` to store any of their personal information. If the caller says NO, you MUST NOT persist the details.
3. If they say YES, invoke `save_caller_memory`.
4. NEVER store or record any sensitive details such as OTPs, PINs, passwords, Aadhaar, bank/credit card details, or financial accounts.
5. In your spoken responses, do not unnecessarily recite back all the stored information. Only use stored information to personalize the conversation naturally (e.g. knowing their language preference, location, or mobility needs to give tailored safety advice).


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


class SurakshaMemoryFnc:
    def __init__(self, user_id: str) -> None:
        self.user_id = user_id

    @function_tool(description="Look up the persistent disaster preparedness/safety details (memory) for the current caller.")
    async def lookup_caller_memory(self) -> str:
        """Called to retrieve caller details like name, location, household size, mobility needs, language preference, and last check-in.
        Only call this if the user asks you if you remember them or if you need to access their profile details.
        """
        try:
            res = lookup_caller(self.user_id)
            if res:
                return f"Caller Memory Found: {res}"
            return "No previous caller memory found for this user."
        except Exception as e:
            return f"Error looking up memory: {str(e)}"

    @function_tool(description="Save or update the persistent memory for the caller. Only call this after getting explicit user permission.")
    async def save_caller_memory(
        self,
        name: str | None = None,
        location: str | None = None,
        household_size: int | None = None,
        mobility_needs: str | None = None,
        language_preference: str | None = None,
        last_check_in: str | None = None
    ) -> str:
        """Saves caller details. You MUST ask the user for explicit permission to save this information first.
        If they say no, do NOT call this.
        Do NOT store any sensitive details like Aadhaar, OTP, PIN, passwords, or financial cards.
        """
        try:
            # Set check-in date/time automatically if not provided
            if last_check_in is None:
                last_check_in = datetime.utcnow().isoformat()
            res = save_caller_memory(
                self.user_id,
                name=name,
                location=location,
                household_size=household_size,
                mobility_needs=mobility_needs,
                language_preference=language_preference,
                last_check_in=last_check_in
            )
            return f"Memory successfully saved: {res}"
        except Exception as e:
            return f"Error saving memory: {str(e)}"


@server.rtc_session(agent_name="suraksha-agent")
async def suraksha_agent(ctx: JobContext):

    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    # Connect first and wait for the remote participant to get their user ID
    await ctx.connect()
    try:
        participant = await ctx.wait_for_participant()
        user_id = participant.identity
    except Exception as e:
        logger.error(f"Error waiting for participant: {e}")
        user_id = "anonymous_fallback"

    logger.info(f"Connected participant identity (stable user_id): {user_id}")

    # Set up memory function context
    memory_tools = SurakshaMemoryFnc(user_id)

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

        # Function calling capabilities
        tools=[
            memory_tools.lookup_caller_memory,
            memory_tools.save_caller_memory,
        ],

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

    # Greeting returning users personalized vs new users
    try:
        caller_info = lookup_caller(user_id)
    except Exception as e:
        logger.error(f"Error looking up caller: {e}")
        caller_info = None

    if caller_info and caller_info.get("name"):
        name = caller_info["name"]
        lang = (caller_info.get("language_preference") or "English").lower()
        if "hindi" in lang:
            greeting = f"नमस्ते {name}! मैं सुरक्षा एआई हूँ। आपकी आपदा तैयारी और आपातकालीन सुरक्षा में मदद के लिए वापस आ गया हूँ। आज मैं आपकी क्या सहायता कर सकता हूँ?"
        elif "hinglish" in lang:
            greeting = f"Hello {name}! Suraksha AI में आपका welcome है। मैं वापस आ गया हूँ आपकी disaster preparation और safety में help करने के लिए। आज मैं आपकी क्या help कर सकता हूँ?"
        else:
            greeting = f"Welcome back, {name}! I am Suraksha AI, your disaster response assistant. I'm here to help you with safety guidelines and emergency preparation. How can I help you today?"
    else:
        greeting = (
            "Hello! I'm Suraksha AI, your disaster response assistant. "
            "I can help you stay safe during floods, earthquakes, cyclones, "
            "heatwaves, and other emergencies. How can I help you today?"
        )

    await session.say(greeting)


if __name__ == "__main__":
    cli.run_app(server)