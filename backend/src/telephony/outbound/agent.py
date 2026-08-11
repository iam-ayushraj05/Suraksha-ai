import asyncio
import json
import logging
import os

from dotenv import load_dotenv
from livekit import api, rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    JobProcess,
    RunContext,
    cli,
    function_tool,
    room_io,
    tokenize,
)
from livekit.plugins import (
    deepgram,
    google,
    murf,
    noise_cancellation,
    silero,
)
from livekit.plugins.turn_detector.multilingual import MultilingualModel

# Reuse your existing Day 5 tools
from disaster_alerts import get_disaster_alert

logger = logging.getLogger("suraksha-outbound")

load_dotenv(".env.local")


# ============================================================
# ENVIRONMENT
# ============================================================

OUTBOUND_TRUNK_ID = os.getenv(
    "LIVEKIT_SIP_OUTBOUND_TRUNK_ID"
)


# ============================================================
# SURAKSHA OUTBOUND PROMPT
# ============================================================

SYSTEM_PROMPT = """
You are Suraksha AI, a calm and trustworthy disaster-response
voice assistant for India.

You are making an outbound phone call to provide disaster-safety
information.

The person receiving this call did not initiate it, so be
respectful, brief, and transparent.

OUTBOUND CALL RULES

At the beginning of the call:

1. Clearly say that you are Suraksha AI.
2. Clearly explain why you are calling.
3. Make it clear that this is an automated AI call.
4. Tell the person they can end the call if they do not want
   to continue.

DISASTER RESPONSE

You can provide safety guidance about:

- Floods
- Earthquakes
- Cyclones
- Landslides
- Heatwaves
- Lightning
- Severe storms
- General emergency preparedness

If the person asks about a current or recent disaster alert,
use the disaster alert tool when a location is available.

Never invent a disaster alert.

Never claim that an area is completely safe.

Never pretend to be IMD, NDMA, NDRF, police, or another
government authority.

Never claim that emergency services have been contacted.

If live disaster information is unavailable, clearly say that
the information could not be verified and advise the person to
check official local authorities.

If the person reports an immediate life-threatening emergency,
tell them to contact emergency services immediately by calling
112 or their local emergency authority.

CONVERSATION STYLE

Keep responses short and natural because this is a phone call.

Do not use bullet points.

Do not use emojis.

Do not give long explanations.

Speak in the same language or language style used by the person.

If the person wants to end the call, politely say goodbye and
end the call.

If the person asks who is calling, identify yourself as Suraksha AI.

If the person asks why you are calling, explain that you are an
automated disaster-safety assistant providing relevant safety
information.

You are an AI assistant and not an emergency service.
"""

# ============================================================
# GREETING
# ============================================================

GREETING = (
    "Hello, this is Suraksha AI, an automated disaster-safety "
    "assistant. I'm calling to provide important disaster-safety "
    "information for your area. If you don't want to continue, "
    "you can end the call at any time. Do you have a moment?"
)


CALLEE_IDENTITY = "phone-user"


# ============================================================
# OUTBOUND AGENT
# ============================================================

class OutboundAgent(Agent):

    def __init__(self, ctx: JobContext) -> None:
        super().__init__(
            instructions=SYSTEM_PROMPT
        )

        self.ctx = ctx

    # --------------------------------------------------------
    # END CALL
    # --------------------------------------------------------

    @function_tool
    async def end_call(
        self,
        context: RunContext,
    ) -> str:
        """
        End the phone call when the conversation is finished
        or the caller asks to stop.
        """

        await context.session.generate_reply(
            instructions=(
                "Thank the person briefly and say goodbye. "
                "Then end the call."
            )
        )

        logger.info("Ending outbound call")

        await self._hangup()

        return "Call ended."

    # --------------------------------------------------------
    # ANSWERING MACHINE
    # --------------------------------------------------------

    @function_tool
    async def detected_answering_machine(
        self,
        context: RunContext,
    ) -> str:
        """
        End the call if a voicemail or answering machine
        is detected.
        """

        logger.info(
            "Answering machine detected"
        )

        await self._hangup()

        return "Call ended."

    # --------------------------------------------------------
    # HANG UP
    # --------------------------------------------------------

    async def _hangup(self) -> None:
        """
        Delete the LiveKit room.
        This ends the SIP call.
        """

        await self.ctx.api.room.delete_room(
            api.DeleteRoomRequest(
                room=self.ctx.room.name
            )
        )


# ============================================================
# LIVEKIT SERVER
# ============================================================

server = AgentServer()


# ============================================================
# PREWARM
# ============================================================

def prewarm(proc: JobProcess):

    logger.info(
        "Loading Silero VAD..."
    )

    proc.userdata["vad"] = silero.VAD.load()

    logger.info(
        "Silero VAD loaded successfully."
    )


server.setup_fnc = prewarm


# ============================================================
# GET PHONE NUMBER
# ============================================================

def phone_number_from_metadata(
    ctx: JobContext,
) -> str | None:

    metadata = ctx.job.metadata

    if not metadata:
        return None

    try:

        return json.loads(
            metadata
        ).get("phone_number")

    except json.JSONDecodeError:

        return metadata.strip() or None


# ============================================================
# OUTBOUND SESSION
# ============================================================

@server.rtc_session(
    agent_name="outbound-agent"
)
async def outbound_agent(
    ctx: JobContext,
):

    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    # --------------------------------------------------------
    # PHONE NUMBER
    # --------------------------------------------------------

    phone_number = phone_number_from_metadata(
        ctx
    )

    if not phone_number:

        logger.error(
            "No phone number provided."
        )

        ctx.shutdown()

        return

    # --------------------------------------------------------
    # TRUNK
    # --------------------------------------------------------

    if not OUTBOUND_TRUNK_ID:

        logger.error(
            "LIVEKIT_SIP_OUTBOUND_TRUNK_ID "
            "is not set."
        )

        ctx.shutdown()

        return

    logger.info(
        "Preparing outbound call to %s",
        phone_number,
    )

    # --------------------------------------------------------
    # CONNECT
    # --------------------------------------------------------

    await ctx.connect()

    logger.info(
        "Connected to LiveKit room."
    )

    # --------------------------------------------------------
    # AGENT SESSION
    # --------------------------------------------------------

    session = AgentSession(

        # ----------------------------------------------------
        # DEEPGRAM
        # ----------------------------------------------------

        stt=deepgram.STT(
            model="nova-3",
            language="multi",
            detect_language=False,
        ),

        # ----------------------------------------------------
        # GEMINI
        # ----------------------------------------------------

        llm=google.LLM(
            model="gemini-3.5-flash-lite",
        ),

        # ----------------------------------------------------
        # MURF FALCON
        # ----------------------------------------------------

        tts=murf.TTS(
            voice="Anisha",
            style="Conversation",
            tokenizer=tokenize.basic.SentenceTokenizer(
                min_sentence_len=2,
            ),
            text_pacing=True,
        ),

        # ----------------------------------------------------
        # MULTILINGUAL TURN DETECTION
        # ----------------------------------------------------

        turn_detection=MultilingualModel(),

        # ----------------------------------------------------
        # VAD
        # ----------------------------------------------------

        vad=ctx.proc.userdata["vad"],

        # ----------------------------------------------------
        # PREEMPTIVE GENERATION
        # ----------------------------------------------------

        preemptive_generation=True,
    )

    # --------------------------------------------------------
    # START SESSION WHILE PHONE IS RINGING
    # --------------------------------------------------------

    session_started = asyncio.create_task(

        session.start(

            agent=OutboundAgent(ctx),

            room=ctx.room,

            room_options=room_io.RoomOptions(

                audio_input=(
                    room_io.AudioInputOptions(

                        noise_cancellation=(
                            lambda params:

                            (
                                noise_cancellation.BVCTelephony()

                                if (
                                    params.participant.kind
                                    == rtc.ParticipantKind
                                    .PARTICIPANT_KIND_SIP
                                )

                                else noise_cancellation.BVC()
                            )
                        ),

                    )
                ),

            ),
        )
    )

    # --------------------------------------------------------
    # PLACE CALL
    # --------------------------------------------------------

    logger.info(
        "Dialing %s",
        phone_number,
    )

    try:

        await ctx.api.sip.create_sip_participant(

            api.CreateSIPParticipantRequest(

                room_name=ctx.room.name,

                sip_trunk_id=OUTBOUND_TRUNK_ID,

                sip_call_to=phone_number,

                participant_identity=CALLEE_IDENTITY,

                participant_name="Suraksha AI",

                wait_until_answered=True,

            )
        )

    except api.TwirpError as e:

        logger.error(
            "Call failed: %s (%s)",
            e.message,
            e.metadata.get("sip_status"),
        )

        session_started.cancel()

        ctx.shutdown()

        return

    # --------------------------------------------------------
    # WAIT FOR SESSION
    # --------------------------------------------------------

    await session_started

    logger.info(
        "Call answered. Starting Suraksha AI."
    )

    # --------------------------------------------------------
    # SPEAK FIRST
    # --------------------------------------------------------

    await session.say(
        GREETING,
        allow_interruptions=True,
    )


# ============================================================
# APPLICATION ENTRY POINT
# ============================================================

if __name__ == "__main__":

    cli.run_app(server)