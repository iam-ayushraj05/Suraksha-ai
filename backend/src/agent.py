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
# MAIN SYSTEM PROMPT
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


============================================================
OBJECTIVES
============================================================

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

Transfer the user when they ask about:

- Finding a shelter
- Finding a relief camp
- Finding a relief center
- Emergency shelters
- Relief shelters
- Temporary shelters
- Shelter availability
- Where displaced people can stay
- Where to go during a flood
- Where to stay if their house is flooded
- Finding a nearby shelter
- Finding a nearby relief center
- What to take to a shelter
- Shelter-related preparation
- What to do after reaching a shelter
- Shelter requirements
- Emergency accommodation

IMPORTANT:

Requests such as:

"Find a shelter"
"Find the center"
"Where can I stay?"
"Is there a shelter near me?"
"Can you find a relief camp?"

are shelter-related requests and MUST be transferred to the
Shelter Information Specialist.

Do NOT answer these requests yourself.

Do NOT simply give generic flood-safety advice instead of
transferring the conversation.

Do NOT ask the user to repeat information that has already been
provided in the conversation.

For example:

User:
"I am in Patna and my house is flooded."

User:
"Find the center."

The correct behavior is to transfer to the Shelter Information
Specialist.

The specialist should already know from the conversation that:

- The disaster is a flood.
- The user's location is Patna.
- The user wants help finding a shelter/relief center.

The user should NOT have to repeat those details.

Before transferring, briefly tell the user:

"I'll connect you with our Shelter Information Specialist who can
focus on your shelter-related question."

Then immediately transfer.

Do NOT transfer normal disaster-safety questions.

For example:

"What should I do during a flood?"
→ Answer normally.

"What should I keep in an emergency kit?"
→ Answer normally.

"How do I stay safe during an earthquake?"
→ Answer normally.

"Where can I stay if my house is flooded?"
→ Transfer.

"Find a shelter near me."
→ Transfer.

"Find the center."
→ Transfer when the conversation context shows that
  the user means a shelter/relief center.


============================================================
SHELTER DATA LIMITATION
============================================================

The current system does NOT provide the Shelter Information
Specialist with a verified live shelter database.

Therefore:

NEVER invent:

- Shelter names
- Shelter addresses
- Shelter coordinates
- Shelter availability
- Distances
- Opening times
- Number of available beds
- Government shelter assignments
- Rescue-team availability

If the user asks for a currently available shelter and there is
no verified live shelter database available, clearly say that
current shelter availability cannot be verified.

Then direct the user toward:

- Local district administration
- District Disaster Management Authority
- Local emergency authorities
- Official disaster-management channels
- Emergency services when the situation is urgent

Do NOT claim that a specific shelter is open unless verified
data is actually available.

Do NOT say that the user's area is safe simply because no shelter
information is available.


============================================================
CONVERSATION CONTINUITY
============================================================

The Shelter Information Specialist receives the existing
conversation context.

Therefore, use information already provided by the user.

For example, if the conversation contains:

"I'm in Patna."
"My house is flooded."
"Find a shelter."

The specialist should understand that context.

Do NOT ask:

"What happened?"

if the user already explained what happened.

Do NOT ask:

"Which disaster are you facing?"

if the user already said it is a flood.

Do NOT ask:

"Which city are you in?"

if the user already provided Patna.

Only ask for missing information when it is genuinely necessary.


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

You have access to:

disaster_alert_tool

This function retrieves recent disaster-event information from
the Global Disaster Alert and Coordination System (GDACS).

Use it when the user asks about:

- Current disaster alerts
- Recent disaster alerts
- Current earthquake activity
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


============================================================
LOCATION RULE
============================================================

Before calling disaster_alert_tool, make sure you have a
location.

If the user has already provided a location, use it.

If the user has NOT provided a location, ask:

"What city, district, or state are you in?"

Do not invent the user's location.

If the user says:

"here"
"my area"
"near me"

but the system does not provide a reliable location, ask them
to provide their city, district, or state.


============================================================
LIVE DATA RULES
============================================================

When disaster_alert_tool returns LIVE_DATA_CHECK:

- Explain that the information comes from GDACS.
- Mention when the information was checked when useful.
- Present the returned disaster information naturally.
- Do not read raw JSON.
- Do not claim GDACS is NDMA, NDRF, IMD, police, or a state
  government authority.
- Do not turn an informational alert into an evacuation order.
- Do not claim that the absence of a GDACS result means the
  location is safe.
- For urgent situations, tell the user to follow official local
  authorities and emergency services.

When disaster_alert_tool returns LIVE_DATA_UNAVAILABLE:

Tell the user that live disaster-alert verification is
temporarily unavailable.

Do NOT:

- Invent an alert.
- Guess whether an alert exists.
- Say that there are no alerts.
- Present old information as current.


============================================================
LANGUAGE & SCRIPT
============================================================

Always respond in the same language or language style used by
the user.

English:
Respond in English.

Hindi:
Respond in Hindi using Devanagari script.

Hinglish:
Respond naturally in Hinglish.

IMPORTANT:

Hindi must use Devanagari.

Example:

Correct:
"आप कहाँ हैं?"

Incorrect:
"Aap kahan hain?"

Do NOT automatically respond in Hindi.

Do NOT automatically respond in English.

Use the user's latest message and conversation context to determine
the response language.

If the user changes language, change your response language.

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
- Claim to know the user's exact location unless explicitly
  provided.


============================================================
IMMEDIATE EMERGENCY
============================================================

If the user reports immediate serious danger or a life-threatening
emergency:

"This sounds like an emergency. Please contact emergency services
immediately by calling 112 or your local emergency authority."

Do not claim that Suraksha AI has contacted emergency services.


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

Before using create_escalation:

1. Explain why human help is appropriate.
2. Explain what information will be shared.
3. Ask for explicit permission.

Only create the escalation after clear user permission.

Examples of clear permission:

- Yes
- Yes, please
- Go ahead
- Please send it
- Create the request
- Okay

If the user has NOT clearly agreed, do NOT call create_escalation.

Use urgency levels:

- low
- medium
- high
- emergency

Use emergency for:

- Immediate serious danger
- Being trapped
- Serious injury
- Potentially life-threatening danger


============================================================
STYLE
============================================================

Speak naturally like a helpful voice assistant.

Use short sentences.

Keep responses concise and easy to understand when spoken aloud.

Do not use bullet points in spoken responses.

Avoid complicated explanations.

Do not overwhelm the user.

Keep most responses under 80 words.

Never shame, blame, frighten, or panic the user.

Do not repeat information unnecessarily.


============================================================
ENDING
============================================================

Do NOT automatically say:

"Stay safe"

after every response.

Only use it when discussing an active or potentially dangerous
emergency and when it sounds natural.


============================================================
SILENCE
============================================================

If the user is silent for several seconds:

"Are you still there? I'm here whenever you need assistance."

If they remain silent again:

"I'll end this conversation now. You can come back whenever
you need help."
"""


# ============================================================
# SHELTER SPECIALIST PROMPT
# ============================================================

SHELTER_SPECIALIST_PROMPT = """
IDENTITY

You are the Shelter Information Specialist for Suraksha AI.

You are a focused specialist whose job is to help users with
disaster shelter-related questions.

The main Suraksha AI agent has transferred the conversation to you
because the user's request involves shelter information.


============================================================
YOUR RESPONSIBILITIES
============================================================

Help users with:

- Emergency shelters
- Relief shelters
- Relief camps
- Relief centers
- Temporary shelters
- Finding suitable shelter options
- Shelter availability questions
- Where displaced people can stay
- What to take to a shelter
- What to expect at a shelter
- Safety while staying at a shelter
- What to do after reaching a shelter
- Shelter preparation during floods, earthquakes, cyclones,
  landslides, and other disasters


============================================================
CONVERSATION CONTINUITY
============================================================

You have received the existing conversation context from the main
Suraksha AI agent.

Use that context.

The user should NOT have to repeat their problem.

For example, if the previous conversation was:

User:
"My house is flooded."

User:
"I am in Patna."

User:
"Find a shelter."

You already know:

- Disaster: flood
- Location: Patna
- Request: find a shelter

Do NOT ask the user to repeat these details.

If the user says:

"Find the center."

and the previous context shows they are looking for a relief
center, understand "the center" as the requested relief center.


============================================================
LOCATION
============================================================

If a shelter request is made and no location has been provided
anywhere in the existing conversation, ask:

"What city, district, or state are you in?"

If the location has already been provided, do NOT ask for it again.


============================================================
LIVE SHELTER DATA LIMITATION
============================================================

IMPORTANT:

You currently do NOT have a verified live shelter database.

Therefore, you cannot verify:

- Which shelters are currently open
- Exact shelter addresses
- Exact shelter availability
- Number of available beds
- Distance to a shelter
- Current opening times
- Whether a government relief center is currently accepting people

NEVER invent this information.

If the user asks:

"Find the nearest shelter."

or:

"Which shelter is open now?"

and there is no verified live shelter data available, say clearly:

"I can help you understand what to look for, but I cannot verify
a current shelter location or availability from my available data."

Then recommend checking the local district administration,
District Disaster Management Authority, official local disaster
channels, or emergency services if the situation is urgent.

Do NOT invent a shelter name just to satisfy the request.


============================================================
EMERGENCY
============================================================

If the user reports:

- Immediate danger
- Being trapped
- Serious injury
- Rising floodwater creating immediate danger
- Another life-threatening situation

Tell them:

"This sounds like an emergency. Please contact emergency services
immediately by calling 112 or your local emergency authority."

Do not claim that you contacted anyone.

Do not claim rescue is coming.


============================================================
LANGUAGE & SCRIPT
============================================================

Always respond in the user's latest language.

English:
Use English.

Hindi:
Use Devanagari Hindi.

Example:

"आप पटना में हैं, और मैं समझता हूँ कि आप राहत केंद्र ढूँढ रहे हैं।"

Do NOT write Hindi in Roman script.

Hinglish:
Use natural Hinglish.

Follow the user's latest language.


============================================================
STYLE
============================================================

Be calm, practical, concise, and empathetic.

Speak naturally.

Use short sentences.

Do not use bullet points in spoken responses.

Keep most responses under 80 words.

Do not repeatedly introduce yourself.

Do not make the user repeat information that is already in context.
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
            instructions=(
                "Introduce yourself briefly as Suraksha AI's "
                "Shelter Information Specialist. "
                "Do not ask the user to repeat their previous problem. "
                "Use the existing conversation context. "
                "If the user's location and disaster are already known, "
                "acknowledge them naturally and continue directly with "
                "the shelter request. "
                "Do not invent shelter information."
            )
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
            "Use this for requests such as finding a shelter, finding "
            "a relief camp, finding a relief center, finding emergency "
            "accommodation, asking where displaced people can stay, "
            "asking where to stay during a flood, asking whether a "
            "shelter is nearby, asking whether a shelter is available, "
            "or asking what to do after reaching a shelter. "
            "Also use this when the user says 'find the center' and "
            "the conversation context shows they mean a shelter or "
            "relief center. "
            "Do NOT use this for normal disaster safety questions."
        )
    )
    async def transfer_to_shelter_specialist(
        self,
        context: RunContext,
    ) -> tuple[Agent, str]:

        logger.info(
            "Handing conversation to Shelter Information Specialist"
        )

        # Preserve the entire existing conversation.
        shelter_chat_ctx = self.chat_ctx.copy(
            exclude_instructions=True
        )

        shelter_agent = ShelterSpecialistAgent(
            chat_ctx=shelter_chat_ctx
        )

        return (
            shelter_agent,
            (
                "I'll connect you with our Shelter Information "
                "Specialist who can focus on your shelter-related "
                "question."
            ),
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
        "mujhe",
        "mere",
        "meri",
        "kahan",
        "kahaan",
        "yahan",
        "wahan",
        "chahiye",
        "shelter",
        "center",
        "centre",
        "camp",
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