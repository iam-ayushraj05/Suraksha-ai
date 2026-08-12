# 🚨 Day 7 — Know When to Ask for Human Help

## Overview

Day 7 of the VoiceForBharat 10 Days of AI Voice Agents Challenge focuses on knowing when an AI voice agent should ask for human assistance.

For Suraksha AI, a disaster-response voice assistant, this feature allows the agent to escalate situations that require human help instead of trying to handle everything by itself.

---

## 🎯 Day 7 Objective

The goal was to build a Human Help / Escalation workflow where Suraksha AI can:

- Recognize when a situation may require human assistance
- Ask the user for permission before creating an escalation
- Create a human-help request
- Generate a unique reference number
- Display the request in the Human Help dashboard
- Allow the request to be tracked using the reference number

---

## 🤝 Human Help Flow

The implemented flow is:

```text
User reports a serious situation
        ↓
Suraksha AI understands the situation
        ↓
Human assistance is required
        ↓
Agent asks for user permission
        ↓
User confirms
        ↓
Escalation request is created
        ↓
Reference ID is generated
        ↓
Request appears in Human Help Dashboard
```

---

## 🧑‍💻 Escalation

The escalation functionality is implemented using the `escalation.py` module.

The agent uses the escalation function to create a human-help request.

Example:

```python
from escalation import create_escalation
```

When an escalation is successfully created, the system generates a reference number that can be used to identify and track the request.

---

## 🔐 User Permission

Suraksha AI does **not** automatically create a human-help request without user confirmation.

The agent first asks the user for permission.

**Example conversation:**

> **User:**
> I'm in an emergency and I need help from a human.
>
> **Suraksha AI:**
> This sounds like a situation where human assistance may be helpful.
> Would you like me to create a human-help request?
>
> **User:**
> Yes, please.
>
> **Suraksha AI:**
> Your human-help request has been created.
> Your reference number is **ESC-XXXXX**.

---

## 📊 Human Help Dashboard

A Human Help dashboard was added to the Suraksha AI interface.

- The dashboard allows a human responder to view submitted escalation requests and their reference numbers.
- The dashboard provides a centralized place to review requests created by the voice agent.

---

## 🧪 Testing

The complete escalation flow was tested successfully.

### Test Scenario

The following type of request was used during testing:

> *"I'm in an emergency and I need help from a human."*

The agent successfully:

1. Recognized the need for human assistance.
2. Requested permission.
3. Received confirmation.
4. Created the escalation request.
5. Generated a reference number.
6. Displayed the request in the Human Help system.

---

## 🚫 Normal Questions

The agent should **not** create an escalation for normal safety questions.

For example:

> **User:**
> What should I keep in an emergency kit?
>
> **Suraksha AI:**
> Provides normal disaster-preparedness guidance.

No human escalation is required for this type of request.

---

## 🛠️ Technology Used

| Technology | Role |
|---|---|
| **LiveKit Agents** | Real-time voice agent infrastructure |
| **Deepgram Nova-3** | Speech-to-text |
| **Google Gemini** | Large language model |
| **Murf Falcon** | Fast text-to-speech |
| **Python** | Backend agent |
| **Next.js / React** | Frontend |
| **Human Help Dashboard** | Escalation request management |

---

## 🎙️ Voice Interaction

Suraksha AI supports multilingual voice interaction using:

- 🇬🇧 English
- 🇮🇳 Hindi
- 🗣️ Hinglish

The agent uses multilingual speech recognition and turn detection to provide a natural voice experience.
