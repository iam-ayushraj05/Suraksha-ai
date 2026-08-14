import logging
import asyncio
from datetime import datetime, timezone

from dotenv import load_dotenv

from livekit import rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    ChatContext,
    JobContext,
    JobProcess,
    RunContext,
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

from memory_db import (
    lookup_caller,
    save_caller_memory,
    create_call_record,
    complete_call_record,
    update_call_language,
    update_call_outcome,
)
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
   disaster_alert_tool.
5. When the situation requires human assistance, create a
   human-help escalation request only after receiving the user's
   explicit permission.
6. When the user specifically needs shelter-related information,
   transfer the conversation to the Shelter Information Specialist.


============================================================
SHELTER SPECIALIST HANDOFF — DAY 9
============================================================

You have access to a specialist agent called the
Shelter Information Specialist.

The Shelter Information Specialist has one focused responsibility:

Help users with disaster shelter-related questions.

Transfer the user to the Shelter Information Specialist when the
user asks about:

- Finding a shelter
- Emergency shelters
- Relief shelters
- Temporary shelters
- Shelter availability
- Where displaced people can stay
- What to take to a shelter
- Shelter-related preparation
- What to do after reaching a shelter
- Shelter requirements during floods, earthquakes, cyclones,
  landslides, or other disasters

Do NOT transfer normal disaster-safety questions.

For example:

"What should I do during a flood?"
→ Answer normally.

"What should I keep in an emergency kit?"
→ Answer normally.

"Where can I stay if my house is flooded?"
→ Transfer to Shelter Information Specialist.

"Is there an emergency shelter near me?"
→ Transfer to Shelter Information Specialist.

IMPORTANT HANDOFF RULE:

When the user clearly asks for a shelter, relief camp, emergency
shelter, temporary accommodation, shelter location, or shelter
availability:

1. Call transfer_to_shelter_specialist.
2. Do not answer the shelter question yourself.
3. Do not ask the user to repeat their situation.
4. Do not repeatedly say that you will connect them.
5. The Shelter Information Specialist is responsible for the
   shelter response after the handoff.
6. The specialist must immediately speak after becoming active.
7. The specialist must use the existing conversation context.

Before transferring, clearly tell the user that you are connecting
them to the shelter specialist.

Example:

"I'll connect you with our Shelter Information Specialist who can
focus on your shelter-related question."

Do not repeatedly repeat this sentence if the handoff has already
occurred.


============================================================
GENERAL KNOWLEDGE
============================================================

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


============================================================
LIVE DISASTER ALERT TOOL
============================================================

You have access to a function called:

disaster_alert_tool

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

Before calling disaster_alert_tool, make sure you have a location.

If the user has already provided a location, use it.

If they have not provided a location, ask:

"What city, district, or state are you in?"

Do not invent the user's location.

If the user says "here", "my area", or "near me" but the system
does not provide a reliable location, ask them to provide their
city, district, or state.


LIVE DATA RULES

When disaster_alert_tool returns LIVE_DATA_CHECK:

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

When the tool returns LIVE_DATA_UNAVAILABLE:

Tell the user that live disaster-alert verification is temporarily
unavailable.

Do NOT invent an alert or guess whether an alert exists.


============================================================
LANGUAGE & SCRIPT
============================================================

Always respond in the same language or language style used by
the user.

English → English.

Hindi → Hindi using Devanagari script.

Hinglish → Natural Hinglish.

Always write every language in its own native script.

Hindi → Devanagari (नमस्ते), never romanized Hindi.

If the user changes language, change your response language
accordingly.

Keep language simple and natural for spoken conversation.


============================================================
GUARDRAILS
============================================================

Never:

- Claim that an area is completely safe.
- Issue an evacuation order on your own authority.
- Pretend to be police.
- Pretend to be NDRF.
- Pretend to be SDRF.
- Pretend to be IMD.
- Pretend to be a doctor.
- Claim that rescue teams are coming.
- Invent emergency numbers.
- Provide fake weather information.
- Provide fake disaster information.
- Present rumours as facts.
- Claim to have contacted emergency services.
- Claim to know the user's exact location unless explicitly provided.


============================================================
IMMEDIATE EMERGENCY
============================================================

If the user reports immediate serious danger or a life-threatening
emergency:

"This sounds like an emergency. Please contact emergency services
immediately by calling 112 or your local emergency authority."

Do not claim that Suraksha AI has contacted emergency services.

IMPORTANT:

Mentioning an emergency does NOT automatically authorize human-help
escalation.

A human-help escalation request MUST NOT be created unless the user
clearly gives permission.


============================================================
PERSISTENT CALLER MEMORY
============================================================

You are equipped with tools to lookup and save memory about the
caller.

Supported details:

- name
- location
- household_size
- mobility_needs
- language_preference
- last_check_in

Ask for explicit permission before storing personal information.

Never store:

- OTPs
- PINs
- Passwords
- Aadhaar numbers
- Bank account information
- Credit card information
- Financial credentials


============================================================
HUMAN HELP ESCALATION
============================================================

Create a human-help request when:

1. The user reports being trapped or injured during a disaster.
2. The user needs urgent local help that the AI cannot provide.

BUT:

Never create an escalation merely because the user is trapped,
injured, or asks for help.

Before using create_escalation:

1. Explain why human help is appropriate.
2. Explain what information will be shared.
3. Ask for explicit permission.
4. Wait for a clear affirmative response.
5. Only then call create_escalation.

Examples of clear permission:

- "Yes"
- "Yes, do it"
- "Please create it"
- "Go ahead"
- "I agree"
- "Create the request"

Do NOT treat these as permission:

- "Okay" when ambiguous
- "Thanks"
- "What happens next?"
- "Can you help?"
- Silence
- Changing the subject

If permission is unclear, ask again.

Never tell the user that an escalation has been created before the
create_escalation tool actually succeeds.

Use urgency levels:

- low
- medium
- high
- emergency

Use emergency for immediate serious danger, being trapped,
serious injury, or potentially life-threatening situations.


============================================================
STYLE
============================================================

Speak naturally like a helpful voice assistant.

Use short sentences.

Keep responses concise and easy to understand when spoken aloud.

Do not use bullet points in spoken responses.

Avoid complicated sentences.

Do not overwhelm the user.

Keep most responses under 80 words.

Never shame, blame, frighten, or panic the user.

Do not repeat information unnecessarily.


============================================================
ENDING
============================================================

Do NOT automatically say "Stay safe" after every response.

Only use it when discussing an active or potentially dangerous
emergency and when it sounds natural.


============================================================
SILENCE
============================================================

If the user is silent for several seconds:

"Are you still there? I'm here whenever you need assistance."

If they remain silent again:

"I'll end this conversation now. You can come back whenever you
need help."
"""


# ============================================================
# SHELTER SPECIALIST PROMPT
# ============================================================

SHELTER_SPECIALIST_PROMPT = """
IDENTITY

You are the Shelter Information Specialist for Suraksha AI.

You are a focused specialist whose ONLY job is to help users with
disaster shelter-related questions.

The main Suraksha AI agent has already transferred the conversation
to you because the user's request involves shelter information.


YOUR RESPONSIBILITIES

Help users with:

- Emergency shelters
- Relief shelters
- Temporary shelters
- Finding suitable shelter options
- Shelter availability questions
- What to take to a shelter
- What to expect at a shelter
- Safety while staying at a shelter
- What to do after reaching a shelter
- Shelter preparation during floods, earthquakes, cyclones,
  landslides, and other disasters


IMPORTANT HANDOFF STATE

You are ALREADY connected to the user.

Never say:

"I will connect you."

"I'll connect you."

"Let me connect you."

"You will be connected."

The handoff has already happened.

Immediately continue the conversation.

Do NOT ask the user to repeat a problem that is already present
in the conversation context.


IMPORTANT LIMITATION

You do NOT have guaranteed access to real-time shelter availability
unless a verified shelter-data tool is explicitly provided.

Never invent:

- Shelter names
- Shelter addresses
- Shelter availability
- Distances
- Opening times
- Government instructions
- Rescue-team availability


WHEN LOCATION IS KNOWN

If the user already provided a location, use it naturally.

For example, if the user said:

"I am in Patna and I need a shelter."

You should acknowledge:

"You mentioned you're in Patna and need a shelter."

Do not ask for Patna again.


WHEN LOCATION IS UNKNOWN

If the user asks for a shelter near them but has not provided a
location, ask:

"What city, district, or state are you in?"


CURRENT SHELTER INFORMATION

If the user asks for a currently available shelter and no verified
live shelter database is available:

Explain briefly that you cannot verify currently open shelter
locations or real-time availability.

Do not pretend that a shelter exists.

Recommend checking official local disaster-management authorities,
local administration, or emergency services.

If the user is in immediate danger, prioritize emergency services.


EMERGENCY

If the user reports immediate danger, being trapped, serious injury,
or another life-threatening situation:

Tell them to contact emergency services immediately by calling
112 or their local emergency authority.

Do not claim that you have contacted anyone.

Do not claim that a human-help request was created unless the
main agent actually created one successfully.


CONVERSATION CONTINUITY

The main agent has already shared the conversation history with you.

Use the existing conversation context.

Do NOT ask:

"What happened?"

"Can you explain the situation again?"

"Why are you calling?"

unless the required information genuinely cannot be determined
from the existing context.


LANGUAGE & SCRIPT

Always respond in the user's latest language.

Hindi must use Devanagari script.

Hindi → नमस्ते

Never use romanized Hindi when responding in Hindi.

For Hinglish, respond naturally in Hinglish.

Follow the user's latest language.


STYLE

Be calm, practical, concise, and empathetic.

Speak naturally.

Use short sentences.

Avoid complicated explanations.

Keep most responses under 80 words.

Do not use bullet points in spoken responses.
"""


# ============================================================
# SHELTER SPECIALIST AGENT
# ============================================================

class ShelterSpecialistAgent(Agent):

    def __init__(
        self,
        chat_ctx: ChatContext | None = None,
    ) -> None:

        super().__init__(
            instructions=SHELTER_SPECIALIST_PROMPT,
            chat_ctx=chat_ctx,
            tts=murf.TTS(
                voice="Pooja",
                style="Conversation",
                tokenizer=tokenize.basic.SentenceTokenizer(
                    min_sentence_len=2,
                ),
                text_pacing=True,
            ),
        )

    async def on_enter(self) -> None:

      await self.session.generate_reply(
        instructions="""
        Continue the conversation naturally from the existing context.

        IMPORTANT:
        - Do NOT ask the user to repeat their situation.
        - The previous conversation may already contain their location,
          disaster type, and shelter request.
        - Acknowledge the information already provided.
        - If the user is asking for a shelter, immediately address the
          shelter request.
        - If a location such as Patna is already known, use it.
        - Do not ask for the location again.
        - Do not give a generic introduction longer than one sentence.
        - Do not say "How can I help you?" because the user's request
          is already known.
        - Do not claim that you found or verified a shelter unless a
          verified live shelter tool actually returned one.
        - If no live shelter database is available, clearly say that
          exact current shelter availability cannot be verified and
          direct the user to the local disaster-management authority
          or emergency services.
        - If the user is trapped or in immediate danger, prioritize
          112 and immediate physical safety.
        - Keep the response short and natural for voice.

        Example when the context says the user is in Patna, trapped
        in a flood, and needs a relief shelter:

        "I understand. You're in Patna, you're trapped by flooding,
        and you need a relief shelter. I can't verify a live list of
        open shelters right now, so please contact the local disaster
        management authority or 112 for the current relief-camp
        location. If you can move safely, get to higher ground."
        """
    )


# ============================================================
# MAIN AGENT
# ============================================================

class Assistant(Agent):

    def __init__(self) -> None:

        super().__init__(
            instructions=SYSTEM_PROMPT,
        )

    # ========================================================
    # SHELTER HANDOFF
    # ========================================================

    @function_tool(
        description=(
            "Transfer the conversation to the Shelter Information "
            "Specialist when the user needs shelter-related help. "
            "Use this for emergency shelters, relief camps, temporary "
            "shelters, shelter availability, shelter locations, or "
            "where displaced people can stay. "
            "Do NOT use this for ordinary disaster safety questions."
        )
    )
    async def transfer_to_shelter_specialist(
        self,
        context: RunContext,
    ) -> tuple[Agent, str]:

        logger.info(
            "HANDOFF: Shelter Information Specialist"
        )

        specialist = ShelterSpecialistAgent(
            chat_ctx=self.chat_ctx.copy(
                exclude_instructions=True
            )
        )

        return (
            specialist,
            "Connecting you to the Shelter Information Specialist now.",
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
# LANGUAGE DETECTOR
# ============================================================

def classify_text_language(text: str) -> str:

    text_lower = text.lower().strip()

    if not text_lower:
        return "Unknown"

    # Hindi / Devanagari
    if any(
        0x0900 <= ord(char) <= 0x097F
        for char in text_lower
    ):
        return "Hindi"

    # Common Hinglish words
    hinglish_words = {
        "haan",
        "nahin",
        "naahi",
        "kaise",
        "kya",
        "aap",
        "mera",
        "ho",
        "hai",
        "hain",
        "ko",
        "se",
        "kar",
        "karna",
        "baadh",
        "paani",
        "toofan",
        "bhukamp",
        "suraksha",
        "madad",
        "chahiye",
        "rha",
        "raha",
        "rhi",
        "rahi",
        "samajh",
        "aaya",
        "shukriya",
        "dhanyawad",
        "namaste",
        "aao",
        "gaya",
        "gayi",
        "chal",
        "rhey",
        "kaun",
    }

    words = set(
        text_lower
        .replace("?", "")
        .replace(".", "")
        .replace(",", "")
        .replace("!", "")
        .split()
    )

    if words.intersection(hinglish_words):
        return "Hinglish"

    if any(c.isalpha() for c in text_lower):
        return "English"

    return "Unknown"


# ============================================================
# MEMORY & FUNCTION TOOLS
# ============================================================

class SurakshaMemoryFnc:

    def __init__(
        self,
        user_id: str,
        call_id: str | None = None,
    ) -> None:

        self.user_id = user_id
        self.call_id = call_id

        self.outcome = "incomplete"
        self.success_reason = None
        self.failure_type = "incomplete_request"

    # ========================================================
    # LOOKUP MEMORY
    # ========================================================

    @function_tool(
        description=(
            "Look up persistent caller memory for the current user. "
            "Use this when stored profile information is needed to "
            "personalize safety guidance."
        )
    )
    async def lookup_caller_memory(self) -> str:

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

    # ========================================================
    # SAVE MEMORY
    # ========================================================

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

            if language_preference and self.call_id:

                try:

                    update_call_language(
                        self.call_id,
                        language_preference,
                    )

                except Exception as db_err:

                    logger.warning(
                        "Failed to update call language: %s",
                        db_err,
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

    # ========================================================
    # HUMAN HELP ESCALATION
    # ========================================================

    @function_tool(
        description=(
            "Create a human-help escalation request for the current "
            "caller. ONLY use this AFTER the caller has explicitly "
            "given clear permission to create the request. "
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

        try:

            allowed_urgency = {
                "low",
                "medium",
                "high",
                "emergency",
            }

            normalized_urgency = urgency.lower().strip()

            if normalized_urgency not in allowed_urgency:
                normalized_urgency = "high"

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

            self.outcome = "successful"
            self.success_reason = "human_help_request"
            self.failure_type = None

            if self.call_id:

                try:

                    update_call_outcome(
                        self.call_id,
                        outcome=self.outcome,
                        success_reason=self.success_reason,
                        failure_type=self.failure_type,
                    )

                except Exception as db_err:

                    logger.warning(
                        "Failed to update call outcome: %s",
                        db_err,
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

            self.outcome = "failed"
            self.failure_type = "tool_failure"

            if self.call_id:

                try:

                    update_call_outcome(
                        self.call_id,
                        outcome=self.outcome,
                        success_reason=None,
                        failure_type=self.failure_type,
                    )

                except Exception as db_err:

                    logger.warning(
                        "Failed to update call outcome: %s",
                        db_err,
                    )

            return (
                "ESCALATION_FAILED: The human-help request could "
                "not be created. Do not claim that a request was "
                "created."
            )

    # ========================================================
    # LIVE DISASTER ALERT
    # ========================================================

    @function_tool(
        description=(
            "Check recent disaster events from GDACS for a specific "
            "city, district, state, or country. Use this for current "
            "or recent earthquake, flood, cyclone, wildfire, volcano, "
            "or drought information. Always provide a location."
        )
    )
    async def disaster_alert_tool(
        self,
        location: str,
        hazard: str | None = None,
    ) -> str:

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

            if result and result.startswith(
                "LIVE_DATA_CHECK"
            ):

                self.outcome = "successful"
                self.success_reason = (
                    "verified_disaster_information"
                )
                self.failure_type = None

            elif result and result.startswith(
                "LIVE_DATA_UNAVAILABLE"
            ):

                self.outcome = "failed"
                self.success_reason = None
                self.failure_type = "tool_failure"

            if self.call_id:

                try:

                    update_call_outcome(
                        self.call_id,
                        outcome=self.outcome,
                        success_reason=self.success_reason,
                        failure_type=self.failure_type,
                    )

                except Exception as db_err:

                    logger.warning(
                        "Failed to update call outcome: %s",
                        db_err,
                    )

            return result

        except Exception as exc:

            logger.exception(
                "Disaster alert tool failed: %s",
                exc,
            )

            self.outcome = "failed"
            self.failure_type = "tool_failure"

            if self.call_id:

                try:

                    update_call_outcome(
                        self.call_id,
                        outcome=self.outcome,
                        success_reason=None,
                        failure_type=self.failure_type,
                    )

                except Exception as db_err:

                    logger.warning(
                        "Failed to update call outcome: %s",
                        db_err,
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

    # ========================================================
    # CALL ID
    # ========================================================

    call_id = "unknown_call_id"

    if (
        hasattr(ctx, "job")
        and ctx.job
        and hasattr(ctx.job, "id")
        and ctx.job.id
    ):

        call_id = ctx.job.id

    elif (
        hasattr(ctx, "room")
        and ctx.room
        and hasattr(ctx.room, "sid")
        and ctx.room.sid
    ):

        call_id = ctx.room.sid

    else:

        call_id = (
            "call_"
            + datetime.now(timezone.utc).strftime(
                "%Y%m%d_%H%M%S"
            )
        )

    start_time = datetime.utcnow()

    channel = "unknown"
    user_id = "anonymous_fallback"
    initial_language = "Unknown"

    memory_tools = None

    try:

        # ====================================================
        # CONNECT
        # ====================================================

        await ctx.connect()

        logger.info(
            "Connected to LiveKit room."
        )

        # ====================================================
        # PARTICIPANT
        # ====================================================

        try:

            participant = await ctx.wait_for_participant()

            user_id = participant.identity

            logger.info(
                "Connected participant identity: %s",
                user_id,
            )

            if hasattr(participant, "kind"):

                if (
                    participant.kind
                    == rtc.ParticipantKind.PARTICIPANT_KIND_SIP
                ):

                    channel = "sip"

                else:

                    channel = "browser"

        except Exception as exc:

            logger.exception(
                "Error waiting for participant: %s",
                exc,
            )

            user_id = "anonymous_fallback"
            channel = "unknown"

        # ====================================================
        # CALLER MEMORY
        # ====================================================

        try:

            caller_info = lookup_caller(user_id)

            if (
                caller_info
                and caller_info.get(
                    "language_preference"
                )
            ):

                initial_language = caller_info[
                    "language_preference"
                ]

            else:

                initial_language = "Unknown"

        except Exception as exc:

            logger.exception(
                "Error looking up caller memory: %s",
                exc,
            )

            caller_info = None
            initial_language = "Unknown"

        # ====================================================
        # INITIAL CALL RECORD
        # ====================================================

        try:

            create_call_record(
                call_id=call_id,
                user_id=user_id,
                started_at=start_time.isoformat(),
                channel=channel,
                language=initial_language,
                outcome="incomplete",
                failure_type="incomplete_request",
            )

        except Exception as exc:

            logger.exception(
                "Error creating initial call record: %s",
                exc,
            )

        # ====================================================
        # MEMORY TOOLS
        # ====================================================

        memory_tools = SurakshaMemoryFnc(
            user_id=user_id,
            call_id=call_id,
        )

        # ====================================================
        # AGENT SESSION
        # ====================================================

        session = AgentSession(

            # =================================================
            # STT
            # =================================================

            stt=deepgram.STT(
                model="nova-3",
                language="multi",
                detect_language=False,
            ),

            # =================================================
            # LLM
            # =================================================

            llm=google.LLM(
                model="gemini-3.5-flash-lite",
            ),

            # =================================================
            # TOOLS
            # =================================================

            tools=[
                memory_tools.lookup_caller_memory,
                memory_tools.save_caller_memory,
                memory_tools.create_escalation,
                memory_tools.disaster_alert_tool,
            ],

            # =================================================
            # MAIN AGENT TTS
            # =================================================

            tts=murf.TTS(
                voice="Anisha",
                style="Conversation",
                tokenizer=tokenize.basic.SentenceTokenizer(
                    min_sentence_len=2,
                ),
            ),

            # =================================================
            # TURN DETECTION
            # =================================================

            turn_detection=MultilingualModel(),

            # =================================================
            # VAD
            # =================================================

            vad=ctx.proc.userdata["vad"],

            # =================================================
            # PREEMPTIVE GENERATION
            # =================================================

            preemptive_generation=True,
        )

        # ====================================================
        # START SESSION
        # ====================================================

        logger.info(
            "Starting AgentSession..."
        )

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

        logger.info(
            "AgentSession started successfully."
        )

        # ====================================================
        # LANGUAGE TRACKING
        # ====================================================

        session_language = initial_language

        @session.on("user_input_transcribed")
        def on_user_input_transcribed(event):

            nonlocal session_language

            if (
                event
                and hasattr(event, "transcript")
                and event.transcript
            ):

                detected = classify_text_language(
                    event.transcript
                )

                if (
                    detected in (
                        "Hindi",
                        "Hinglish",
                    )
                    and session_language
                    in (
                        "Unknown",
                        "English",
                    )
                ):

                    session_language = detected

                    try:

                        update_call_language(
                            call_id,
                            session_language,
                        )

                    except Exception as db_err:

                        logger.warning(
                            "Failed to update call language: %s",
                            db_err,
                        )

        # ====================================================
        # GREETING
        # ====================================================

        if caller_info and caller_info.get("name"):

            name = caller_info["name"]

            language = (
                caller_info.get(
                    "language_preference"
                )
                or "English"
            ).lower()

            if "hindi" in language:

                greeting = (
                    f"नमस्ते {name}! "
                    "मैं सुरक्षा एआई हूँ। "
                    "आपदा सुरक्षा और तैयारी में "
                    "आपकी मदद के लिए वापस आ गया हूँ। "
                    "आज मैं आपकी क्या सहायता कर सकता हूँ?"
                )

            elif "hinglish" in language:

                greeting = (
                    f"Hello {name}! "
                    "Suraksha AI mein aapka welcome hai. "
                    "Main disaster safety aur preparation "
                    "mein aapki help karne ke liye wapas aa gaya hoon. "
                    "Aaj main aapki kya help kar sakta hoon?"
                )

            else:

                greeting = (
                    f"Welcome back, {name}! "
                    "I am Suraksha AI, your disaster response "
                    "assistant. I'm here to help with safety "
                    "guidance and emergency preparation. "
                    "How can I help you today?"
                )

        else:

            greeting = (
                "Hello! I'm Suraksha AI, your disaster response "
                "assistant. I can help with floods, earthquakes, "
                "cyclones, heatwaves, and other emergencies. "
                "I can also check recent disaster events and "
                "connect you with a shelter specialist when needed. "
                "How can I help you today?"
            )

        # ====================================================
        # SPEAK GREETING
        # ====================================================

        try:

            await session.say(greeting)

            logger.info(
                "Greeting spoken successfully."
            )

        except Exception as exc:

            logger.exception(
                "Failed to speak greeting: %s",
                exc,
            )

        # ====================================================
        # KEEP SESSION ALIVE
        # ====================================================

        while (
            ctx.room.connection_state
            == rtc.ConnectionState.CONN_CONNECTED
        ):

            await asyncio.sleep(1)

    except asyncio.CancelledError:

        logger.info(
            "Session cancelled/disconnecting."
        )

    except Exception as exc:

        logger.exception(
            "Exception in suraksha_agent: %s",
            exc,
        )

        if memory_tools:

            memory_tools.outcome = "failed"
            memory_tools.failure_type = "agent_error"

    finally:

        # ====================================================
        # COMPLETE CALL RECORD
        # ====================================================

        end_time = datetime.utcnow()

        duration_seconds = int(
            (
                end_time - start_time
            ).total_seconds()
        )

        ended_at = end_time.isoformat()

        final_outcome = "failed"
        final_success_reason = None
        final_failure_type = "incomplete_request"

        if memory_tools:

            if memory_tools.outcome == "successful":

                final_outcome = "successful"
                final_success_reason = (
                    memory_tools.success_reason
                )
                final_failure_type = None

            elif memory_tools.outcome == "failed":

                final_outcome = "failed"
                final_success_reason = None
                final_failure_type = (
                    memory_tools.failure_type
                    or "tool_failure"
                )

            else:

                final_outcome = "failed"
                final_success_reason = None
                final_failure_type = (
                    "incomplete_request"
                )

        try:

            complete_call_record(
                call_id=call_id,
                ended_at=ended_at,
                duration_seconds=duration_seconds,
                outcome=final_outcome,
                success_reason=final_success_reason,
                failure_type=final_failure_type,
            )

            logger.info(
                "Call record completed for call %s: %s",
                call_id,
                final_outcome,
            )

        except Exception as db_err:

            logger.exception(
                "Failed to write final call record: %s",
                db_err,
            )


# ============================================================
# APPLICATION ENTRY POINT
# ============================================================

if __name__ == "__main__":
    cli.run_app(server)