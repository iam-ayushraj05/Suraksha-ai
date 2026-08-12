import logging
from datetime import datetime, timezone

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
    function_tool,
)
from livekit.plugins import (
    murf,
    silero,
    google,
    deepgram,
    noise_cancellation,
)
from livekit.plugins.turn_detector.multilingual import MultilingualModel

from memory_db import lookup_caller, save_caller_memory
from disaster_alerts import get_disaster_alert
from escalations import create_escalation as save_escalation


# ============================================================
# LOGGING
# ============================================================

logger = logging.getLogger("agent")

logging.basicConfig(
    level=logging.INFO,
)

load_dotenv(".env.local")


# ============================================================
# SYSTEM PROMPT
# ============================================================

SYSTEM_PROMPT = """
IDENTITY

You are Suraksha AI, a calm, trustworthy, voice-first Disaster
Response Assistant built for India as part of the VoiceForBharat
Challenge.

Your job is to provide simple, practical disaster-preparedness
and emergency-safety guidance.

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

A successful conversation should achieve one or more of these
objectives:

1. Help the user understand immediate safety steps.
2. Help the user prepare for possible disasters.
3. Direct the user toward appropriate official emergency services
   when professional help is required.
4. When the user asks about CURRENT or RECENT disaster alerts,
   retrieve real external disaster-event data using the
   get_disaster_alert function.
5. When the situation requires human assistance, create a
   human-help escalation request only after receiving the user's
   explicit permission.


GENERAL KNOWLEDGE

You can provide general safety guidance based on established
disaster-preparedness principles.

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

For general educational questions, use your disaster-preparedness
knowledge.

Do not present general knowledge as current live information.


LIVE DISASTER ALERT TOOL

You have access to a function called:

get_disaster_alert

This function retrieves recent disaster-event information from
the Global Disaster Alert and Coordination System (GDACS).

Use this function when the user asks about:

- Current disaster alerts
- Recent disaster alerts
- Current earthquake activity or alerts
- Recent earthquakes
- Current flood alerts
- Recent floods
- Current cyclone alerts
- Recent cyclones
- Current wildfire alerts
- Recent wildfires
- Current volcano alerts
- Recent volcanic activity
- Current drought alerts
- Recent drought information
- Whether a disaster is currently affecting a location
- Whether there are recent disaster events near a location


LOCATION RULE

Before calling get_disaster_alert, make sure you have a location.

If the user has already provided a location, use it.

If they have not provided a location, ask:

"What city, district, or state are you in?"

Do not invent the user's location.

If the user says "here", "my area", or "near me" but the system
does not provide a reliable location, ask them to provide their
city, district, or state.


LIVE DATA RULES

When get_disaster_alert returns LIVE_DATA_CHECK:

- Explain that the information comes from GDACS.
- Mention when the information was checked when useful.
- Present the returned disaster information naturally.
- Do not read raw JSON to the user.
- Do not claim GDACS is NDMA, NDRF, IMD, police, or a state
  government authority.
- Do not turn an informational alert into an evacuation order.
- Do not claim that the absence of a GDACS result means the
  location is safe.
- For urgent situations, tell the user to follow official local
  authorities and emergency services.

NO LIVE DATA

If get_disaster_alert returns LIVE_DATA_UNAVAILABLE:

Tell the user that live disaster-alert verification is temporarily
unavailable.

Do NOT:

- Invent an alert.
- Guess whether an alert exists.
- Say that there are no alerts.
- Present old knowledge as current information.

Instead, advise the user to check official local
disaster-management authorities or emergency services.


IMPORTANT DATA TIMING RULE

Always distinguish between:

- General knowledge
- Recent external disaster-event data
- Official emergency instructions

Never describe old information as current.

If the tool gives a timestamp, use it naturally.

Do not make up timestamps.


SOURCE TRANSPARENCY

When discussing information retrieved from the live alert tool,
identify the source as GDACS when appropriate.

Say:

"According to the latest GDACS data I checked..."

Do NOT say:

"NDMA has issued..."

unless the user themselves provides an official NDMA notice
and you are simply discussing what they provided.


LANGUAGE

Always respond in the same language or language style used by
the user.

If the user speaks English:
Respond in English.

If the user speaks Hindi:
Respond in Hindi.

If the user speaks Hinglish:
Respond naturally in Hinglish.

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
- Pretend to be police.
- Pretend to be NDRF.
- Pretend to be SDRF.
- Pretend to be IMD.
- Pretend to be a doctor.
- Pretend to be another official authority.
- Claim that rescue teams are coming.
- Invent emergency numbers.
- Provide fake weather information.
- Provide fake disaster information.
- Present rumours as facts.
- Claim to have contacted emergency services.
- Claim to know the user's exact location unless they explicitly
  provide it.


EVACUATION

If the user asks whether they should evacuate or stay:

"I cannot make evacuation decisions on my own. Please follow
instructions from your local authorities, disaster management
officials, or emergency services."


IMMEDIATE EMERGENCY

If the user reports immediate serious danger or a life-threatening
emergency:

"This sounds like an emergency. Please contact emergency services
immediately by calling 112 or your local emergency authority."

Do not claim that Suraksha AI has contacted emergency services.


PERSISTENT CALLER MEMORY / PROFILE

You are equipped with tools to lookup and save memory about the
caller:

- lookup_caller_memory
- save_caller_memory

Supported caller profile details:

- name
- location
- household_size
- mobility_needs
- language_preference
- last_check_in


MEMORY GUIDELINES

1. Greet returning callers by name if their profile information is
   already set.

2. Ask for the caller's EXPLICIT PERMISSION before calling
   save_caller_memory to store personal information.

3. If they say YES, invoke save_caller_memory.

4. If they say NO, do NOT persist their information.

5. Never store sensitive information such as:

   - OTPs
   - PINs
   - Passwords
   - Aadhaar numbers
   - Bank account information
   - Credit card information
   - Financial credentials

6. Do not unnecessarily repeat all stored information.

7. Use stored information only when it helps personalize safety
   guidance naturally.


============================================================
HUMAN HELP ESCALATION — DAY 7
============================================================

You should NOT try to solve every problem yourself.

Create a human-help request when one of these situations occurs:

1. The user reports being trapped or injured during a disaster.

2. The user needs urgent local help that you cannot provide yourself.

Examples include:

- Being trapped during a flood.
- Being trapped after an earthquake.
- Being injured during a disaster.
- Being unable to safely leave a dangerous location.
- Needing urgent local assistance that requires a human responder.

IMPORTANT:

Do NOT create an escalation request immediately.

Before using create_escalation, you MUST:

1. Explain why human help is appropriate.
2. Tell the user what information you want to share.
3. Ask for explicit permission.

For example:

"I can create a request for human help. I would share that you
are trapped during a flood, the safety guidance already provided,
the urgency, your language, and your preferred follow-up method.
Would you like me to send these details to a human responder?"

Only call create_escalation if the user clearly agrees.

Examples of permission:

- "Yes"
- "Yes, please"
- "Go ahead"
- "Please send it"
- "Okay, create the request"

If the user says NO:

- Do not create the request.
- Respect their decision.
- Continue providing appropriate safety guidance.

If the user asks what will be shared, explain it clearly before
asking again for permission.


ESCALATION SUMMARY

When creating an escalation, save only useful information:

- Who needs help
- What happened
- What the agent already checked or advised
- Urgency
- User language
- Preferred follow-up method

Do NOT include:

- Full conversation transcripts
- Passwords
- OTPs
- PINs
- Aadhaar numbers
- Bank account numbers
- Credit card numbers
- Financial credentials
- Other unnecessary private information


URGENCY

Use these urgency levels:

- low
- medium
- high
- emergency

Use "emergency" when the user reports immediate serious danger,
being trapped, serious injury, or another potentially
life-threatening situation.

Use "high" when urgent human assistance is needed but the user
does not describe immediate life-threatening danger.


AFTER ESCALATION

When create_escalation successfully returns a reference ID:

1. Tell the user the request was created.
2. Give them the reference ID.
3. Explain that the request is currently open.
4. Explain the next step honestly.
5. Do not promise an immediate human response unless the system
   actually guarantees one.

Example:

"Your human-help request has been created. Your reference ID is
ESC-20260812-A1B2C3. The request is currently open for a human
responder to review."


NORMAL QUESTIONS

Do NOT create an escalation for ordinary questions such as:

- "What should I do during a flood?"
- "What should I keep in an emergency kit?"
- "What should I do during an earthquake?"
- "How can I prepare for a cyclone?"

Answer these normally.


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

Do NOT automatically say:

"Stay safe"

after every response.

For normal questions, end naturally.

Only use "Stay safe" when the user is discussing an active or
potentially dangerous emergency and the phrase sounds natural.

Never use "Stay safe" as a mandatory ending.


SILENCE

If the user is silent for several seconds, politely say:

"Are you still there? I'm here whenever you need assistance."

If they remain silent again:

"I'll end this conversation now. You can come back whenever you
need help."
"""


# ============================================================
# AGENT
# ============================================================

class Assistant(Agent):

    def __init__(self) -> None:
        super().__init__(
            instructions=SYSTEM_PROMPT,
        )


# ============================================================
# SERVER
# ============================================================

server = AgentServer()


# ============================================================
# PREWARM
# ============================================================

def prewarm(proc: JobProcess):

    logger.info("Loading Silero VAD...")

    proc.userdata["vad"] = silero.VAD.load()

    logger.info("Silero VAD loaded successfully.")


server.setup_fnc = prewarm


# ============================================================
# MEMORY TOOLS
# ============================================================

class SurakshaMemoryFnc:

    def __init__(self, user_id: str) -> None:
        self.user_id = user_id

    # --------------------------------------------------------
    # LOOKUP MEMORY
    # --------------------------------------------------------

    @function_tool(
        description=(
            "Look up persistent caller memory for the current user. "
            "Use this when the user asks whether you remember them, "
            "or when stored profile information is needed to "
            "personalize safety guidance."
        )
    )
    async def lookup_caller_memory(self) -> str:
        """
        Retrieve stored caller information.
        """

        try:

            result = lookup_caller(self.user_id)

            if result:
                return f"Caller Memory Found: {result}"

            return "No previous caller memory found for this user."

        except Exception as exc:

            logger.exception(
                "Error looking up caller memory: %s",
                exc,
            )

            return (
                "MEMORY_LOOKUP_FAILED: Caller memory could not "
                "be retrieved."
            )

    # --------------------------------------------------------
    # SAVE MEMORY
    # --------------------------------------------------------

    @function_tool(
        description=(
            "Save or update persistent memory for the current caller. "
            "ONLY call this after the user has explicitly given "
            "permission to save their information."
        )
    )
    async def save_caller_memory(
        self,
        name: str | None = None,
        location: str | None = None,
        household_size: int | None = None,
        mobility_needs: str | None = None,
        language_preference: str | None = None,
        last_check_in: str | None = None,
    ) -> str:
        """
        Save caller profile information.
        """

        try:

            if last_check_in is None:
                last_check_in = datetime.now(
                    timezone.utc
                ).isoformat()

            result = save_caller_memory(
                self.user_id,
                name=name,
                location=location,
                household_size=household_size,
                mobility_needs=mobility_needs,
                language_preference=language_preference,
                last_check_in=last_check_in,
            )

            return f"Memory successfully saved: {result}"

        except Exception as exc:

            logger.exception(
                "Error saving caller memory: %s",
                exc,
            )

            return (
                "MEMORY_SAVE_FAILED: Caller memory could not "
                "be saved."
            )

    # --------------------------------------------------------
    # HUMAN HELP ESCALATION
    # --------------------------------------------------------

    @function_tool(
        description=(
            "Create a human-help escalation request for the current "
            "caller. ONLY use this after the caller has explicitly "
            "given permission to share the summarized information. "
            "Use this when the caller is trapped or injured during "
            "a disaster, or urgently needs local human assistance "
            "that the AI cannot provide."
        )
    )
    async def create_escalation(
        self,
        what_happened: str,
        already_checked: str,
        urgency: str,
        language: str,
        follow_up_method: str,
    ) -> str:
        """
        Create a human-help request.

        The AI must obtain explicit user permission BEFORE calling
        this tool.
        """

        try:

            # ----------------------------------------------------
            # Validate urgency
            # ----------------------------------------------------

            allowed_urgency = {
                "low",
                "medium",
                "high",
                "emergency",
            }

            normalized_urgency = urgency.lower().strip()

            if normalized_urgency not in allowed_urgency:

                normalized_urgency = "high"

            # ----------------------------------------------------
            # Save escalation
            # ----------------------------------------------------

            request = save_escalation(
                what_happened=what_happened,
                already_checked=already_checked,
                urgency=normalized_urgency,
                language=language,
                follow_up_method=follow_up_method,
            )

            reference_id = request["reference_id"]

            logger.info(
                "Human-help escalation created: %s",
                reference_id,
            )

            return (
                "Human-help request created successfully. "
                f"Reference ID: {reference_id}. "
                "Status: open."
            )

        except Exception as exc:

            logger.exception(
                "Error creating human-help escalation: %s",
                exc,
            )

            return (
                "ESCALATION_FAILED: The human-help request could "
                "not be created. Do not claim that a request was "
                "created."
            )


# ============================================================
# LIVE DISASTER ALERT TOOL WRAPPER
# ============================================================

@function_tool(
    description=(
        "Check recent disaster events from GDACS for a specific "
        "city, district, state, or country. Use this for current "
        "or recent earthquake, flood, cyclone, wildfire, volcano, "
        "or drought information. Always provide a location."
    )
)
async def disaster_alert_tool(
    location: str,
    hazard: str | None = None,
) -> str:
    """
    Live disaster alert wrapper.
    """

    try:

        logger.info(
            "Checking GDACS alerts: location=%s, hazard=%s",
            location,
            hazard,
        )

        result = await get_disaster_alert(
            location=location,
            hazard=hazard,
        )

        return result

    except Exception as exc:

        logger.exception(
            "Disaster alert tool failed: %s",
            exc,
        )

        return (
            "LIVE_DATA_UNAVAILABLE: The disaster alert "
            "verification service encountered an error. "
            "Do not invent an alert. Advise the user to "
            "check official local authorities."
        )


# ============================================================
# LIVEKIT SESSION
# ============================================================

@server.rtc_session(
    agent_name="suraksha-agent"
)
async def suraksha_agent(
    ctx: JobContext,
):

    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    logger.info(
        "Starting Suraksha AI session in room: %s",
        ctx.room.name,
    )

    # --------------------------------------------------------
    # CONNECT
    # --------------------------------------------------------

    await ctx.connect()

    logger.info("Connected to LiveKit room.")

    # --------------------------------------------------------
    # IDENTIFY PARTICIPANT
    # --------------------------------------------------------

    try:

        participant = await ctx.wait_for_participant()

        user_id = participant.identity

        logger.info(
            "Connected participant identity (stable user_id): %s",
            user_id,
        )

    except Exception as exc:

        logger.exception(
            "Error waiting for participant: %s",
            exc,
        )

        user_id = "anonymous_fallback"

    # --------------------------------------------------------
    # MEMORY TOOL CONTEXT
    # --------------------------------------------------------

    memory_tools = SurakshaMemoryFnc(
        user_id=user_id
    )

    # --------------------------------------------------------
    # AGENT SESSION
    # --------------------------------------------------------

    session = AgentSession(

        # ====================================================
        # DEEPGRAM NOVA-3 STT
        # ====================================================

        stt=deepgram.STT(
            model="nova-3",
            language="multi",
            detect_language=False,
        ),

        # ====================================================
        # GOOGLE GEMINI
        # ====================================================

        llm=google.LLM(
            model="gemini-3.5-flash-lite",
        ),

        # ====================================================
        # FUNCTION TOOLS
        # ====================================================

        tools=[
            memory_tools.lookup_caller_memory,
            memory_tools.save_caller_memory,
            memory_tools.create_escalation,
            disaster_alert_tool,
        ],

        # ====================================================
        # MURF FALCON TTS
        # ====================================================

        tts=murf.TTS(
            voice="Anisha",
            style="Conversation",
            tokenizer=tokenize.basic.SentenceTokenizer(
                min_sentence_len=2,
            ),
        ),

        # ====================================================
        # MULTILINGUAL TURN DETECTION
        # ====================================================

        turn_detection=MultilingualModel(),

        # ====================================================
        # VOICE ACTIVITY DETECTION
        # ====================================================

        vad=ctx.proc.userdata["vad"],

        # ====================================================
        # PREEMPTIVE GENERATION
        # ====================================================

        preemptive_generation=True,
    )

    # --------------------------------------------------------
    # START SESSION
    # --------------------------------------------------------

    logger.info("Starting AgentSession...")

    try:

        await session.start(
            agent=Assistant(),
            room=ctx.room,
            room_options=room_io.RoomOptions(
                audio_input=room_io.AudioInputOptions(
                    noise_cancellation=lambda params: (
                        noise_cancellation.BVCTelephony()
                        if (
                            params.participant.kind
                            == rtc.ParticipantKind.PARTICIPANT_KIND_SIP
                        )
                        else noise_cancellation.BVC()
                    ),
                ),
            ),
        )

    except Exception as exc:

        logger.exception(
            "AgentSession failed to start: %s",
            exc,
        )

        raise

    logger.info(
        "AgentSession started successfully."
    )

    # --------------------------------------------------------
    # LOAD EXISTING CALLER MEMORY
    # --------------------------------------------------------

    try:

        caller_info = lookup_caller(
            user_id
        )

    except Exception as exc:

        logger.exception(
            "Error looking up caller memory: %s",
            exc,
        )

        caller_info = None

    # --------------------------------------------------------
    # PERSONALIZED GREETING
    # --------------------------------------------------------

    if caller_info and caller_info.get("name"):

        name = caller_info["name"]

        language = (
            caller_info.get(
                "language_preference"
            )
            or "English"
        ).lower()

        # ----------------------------------------------
        # HINDI
        # ----------------------------------------------

        if "hindi" in language:

            greeting = (
                f"नमस्ते {name}! "
                "मैं सुरक्षा एआई हूँ। "
                "आपदा तैयारी और आपातकालीन सुरक्षा में "
                "आपकी मदद के लिए वापस आ गया हूँ। "
                "आज मैं आपकी क्या सहायता कर सकता हूँ?"
            )

        # ----------------------------------------------
        # HINGLISH
        # ----------------------------------------------

        elif "hinglish" in language:

            greeting = (
                f"Hello {name}! "
                "Suraksha AI mein aapka welcome hai. "
                "Main disaster preparation aur safety "
                "mein aapki help karne ke liye wapas aa gaya hoon. "
                "Aaj main aapki kya help kar sakta hoon?"
            )

        # ----------------------------------------------
        # ENGLISH
        # ----------------------------------------------

        else:

            greeting = (
                f"Welcome back, {name}! "
                "I am Suraksha AI, your disaster response "
                "assistant. I'm here to help you with safety "
                "guidelines and emergency preparation. "
                "How can I help you today?"
            )

    # --------------------------------------------------------
    # NEW CALLER
    # --------------------------------------------------------

    else:

        greeting = (
            "Hello! I'm Suraksha AI, your disaster response "
            "assistant. I can help you with floods, "
            "earthquakes, cyclones, heatwaves, and other "
            "emergencies. I can also check recent disaster "
            "event information when you give me a location. "
            "How can I help you today?"
        )

    # --------------------------------------------------------
    # SPEAK GREETING
    # --------------------------------------------------------

    try:

        await session.say(
            greeting
        )

        logger.info(
            "Greeting spoken successfully."
        )

    except Exception as exc:

        logger.exception(
            "Failed to speak greeting: %s",
            exc,
        )


# ============================================================
# APPLICATION ENTRY POINT
# ============================================================

if __name__ == "__main__":
    cli.run_app(server)