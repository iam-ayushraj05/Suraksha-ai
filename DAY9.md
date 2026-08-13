# Day 9 — Multi-Agent Shelter Information Specialist

## 🎯 Objective

Extend **Suraksha AI** with a dedicated **Shelter Information Specialist** that can take over shelter-related conversations while preserving the user's existing conversation context.

The goal is to make Suraksha AI more modular by allowing specialized agents to handle specific disaster-response needs.

---

## 🏗️ What I Built

On Day 9, I implemented a **multi-agent handoff system**:

```text
User
  ↓
Suraksha AI
  ↓
Detects shelter-related request
  ↓
Asks for permission when appropriate
  ↓
Shelter Information Specialist
  ↓
Provides shelter-specific guidance
```

The main agent remains responsible for general disaster safety, while the specialist focuses specifically on shelters and temporary accommodation.

---

## 🧠 Shelter Information Specialist

The specialist handles questions such as:

* Emergency shelters
* Relief camps
* Temporary accommodation
* Shelter availability
* Where displaced people can stay
* What to take to a shelter
* Safety while staying at a shelter
* What to do after reaching a shelter

The specialist also receives the existing conversation context, so the user does **not** need to repeat their situation.

For example:

> User: "There is a flood in Patna and I need a shelter."

The specialist can understand that the user is already dealing with a flood in Patna.

---

## 🔄 Agent Handoff

The main Suraksha AI agent has a dedicated handoff tool:

```python
@function_tool(
    description=(
        "Transfer the conversation to the Shelter Information "
        "Specialist when the user's request specifically needs "
        "shelter-related help."
    )
)
async def transfer_to_shelter_specialist(
    self,
    context: RunContext,
) -> tuple[Agent, str]:

    shelter_agent = ShelterSpecialistAgent(
        chat_ctx=self.chat_ctx.copy(
            exclude_instructions=True
        )
    )

    return (
        shelter_agent,
        "I will connect you to our Shelter Information Specialist.",
    )
```

The important part is:

```python
chat_ctx=self.chat_ctx.copy(
    exclude_instructions=True
)
```

This allows the specialist to continue using the existing conversation context instead of starting from zero.

---

## 🛡️ Safety & Grounding

The specialist is intentionally prevented from inventing shelter information.

Without a verified live shelter-data source, it must not fabricate:

* Shelter names
* Shelter addresses
* Shelter availability
* Distances
* Opening times
* Government instructions
* Rescue-team availability

Instead, it explains the limitation and directs the user toward appropriate official emergency channels.

This is important because giving a fake shelter location during a real disaster could be dangerous.

---

## 🌐 Language Support

The specialist follows the user's latest language.

Supported interaction styles include:

**English**

> "I can help you find information about emergency shelters."

**Hindi**

> "मैं आपको राहत शिविर और आपातकालीन आश्रय की जानकारी में मदद कर सकता हूँ।"

**Hinglish**

The system can adapt to mixed-language conversations while following the language rules defined in the Suraksha AI system prompt.

Hindi responses are required to use **Devanagari script**, rather than automatically switching to Romanized Hindi.

---

## 🚨 Emergency Handling

If the user reports an immediate life-threatening situation, the specialist prioritizes emergency safety.

For example, if a user is trapped during flooding, the specialist should prioritize:

1. Immediate safety
2. Higher ground when it can be reached safely
3. Emergency services
4. Verified local disaster-management information

The agent must never claim that Suraksha AI has contacted rescue teams or emergency services.

---

## 🧪 Testing

Day 9 includes tests for:

* Friendly Suraksha AI greeting
* Personal-information grounding
* Harmful-request refusal
* Shelter-agent handoff
* Correct handoff output
* Specialist introduction
* Normal disaster questions staying with the main agent
* Shelter requests without a location
* Preventing fabricated shelter information
* Hindi/Devanagari response behavior

The tests verify both the normal agent behavior and the new multi-agent workflow.

---

## 🎬 Demo Flow

The Day 9 demonstration follows a realistic flood scenario:

```text
User:
I am trapped in a flood and need a shelter.

        ↓

Suraksha AI:
I can connect you with our Shelter Information Specialist.
Would you like me to connect you?

        ↓

User:
Yes.

        ↓

Suraksha AI:
I'll connect you with our Shelter Information Specialist.

        ↓

Shelter Information Specialist:
I understand you're in Patna and facing a flood.
I can help with shelter information.

        ↓

Specialist:
I don't have access to a verified live shelter database,
so I won't provide an unverified shelter location.

        ↓

Specialist:
Contact the appropriate local disaster-management authority
or emergency services for the latest verified shelter information.
```

The important part is that the specialist already understands the user's situation instead of asking them to explain everything again.

---

## 💡 Why This Matters

A disaster-response assistant should not try to handle every problem using one general-purpose agent.

Different emergency situations require different types of expertise.

The multi-agent architecture allows Suraksha AI to evolve into a system containing specialized agents such as:

```text
                 SURAKSHA AI
                      │
        ┌─────────────┼─────────────┐
        │             │             │
   Main Safety     Shelter       Future
     Agent        Specialist    Specialists
        │             │             │
   Disaster       Relief        Medical
   Guidance       Camps         Support
                                  │
                              Rescue
                              Support
                                  │
                              Evacuation
```

This creates a foundation for expanding Suraksha AI beyond a single voice assistant.

---

## 🚀 Future Scope

The next major improvement is connecting the Shelter Information Specialist to a **verified live shelter-data source**.

This could allow the system to provide:

* Nearby verified shelters
* Relief-camp locations
* Shelter capacity
* Availability status
* Operating hours
* Distance from the user
* Accessibility information
* Directions
* Flood-specific shelter recommendations
* Updates from verified government or disaster-management sources

Other future specialist agents could include:

### Medical Assistance Agent

Provides first-aid guidance and helps route users toward appropriate medical services.

### Rescue Coordination Agent

Handles situations where users are trapped or require urgent assistance.

### Evacuation Agent

Provides location-aware evacuation guidance using verified authorities and live disaster information.

### Emergency Supplies Agent

Helps users identify essential supplies based on the disaster type.

### Family Assistance Agent

Helps users organize information for family members during emergencies.

---

## 📌 Day 9 Outcome

**Suraksha AI now supports multi-agent disaster-response conversations.**

The main agent can identify shelter-related requests and hand the conversation to a specialized Shelter Information Specialist while preserving the existing conversation context.

The implementation also prioritizes **safety, grounding, language consistency, and prevention of fabricated shelter information**.

> **Day 9: From a single disaster assistant to a modular multi-agent emergency-response system.**
