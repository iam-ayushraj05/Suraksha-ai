# Building Suraksha AI: My 10-Day Journey Building a Voice Agent for Disaster Response in India

## Introduction

Over the past 10 days, I participated in **10 Days of Voice Agents — VoiceForBharat Edition**, where I built **Suraksha AI**, a voice-first disaster response assistant designed for users in India.

The goal was simple: make disaster-safety information easier to access through natural voice conversations.

During emergencies such as floods, earthquakes, cyclones, landslides, or heatwaves, people may not have the time or ability to navigate websites or read long instructions. A voice assistant can provide short, conversational guidance and help users reach the right kind of assistance.

Suraksha AI was built for the **Disaster Response** track.

---

## 1. The Problem

India experiences many different types of natural disasters, including floods, cyclones, earthquakes, landslides, lightning, and extreme heat.

During these situations, people may need answers to questions such as:

* What should I do right now?
* Is there a recent disaster event in my area?
* Where can I get emergency assistance?
* What should I take with me?
* Can I get help from a human?
* Can the assistant remember important information for future conversations?

Traditional information systems often require users to search, read, and navigate multiple pages.

I wanted to explore a different approach:

**What if disaster assistance could happen through a natural voice conversation?**

That idea became Suraksha AI.

---

## 2. Meet Suraksha AI

Suraksha AI is a real-time voice assistant focused on disaster preparedness and emergency guidance.

It can help users with topics such as:

* Flood safety
* Earthquake safety
* Cyclone preparation
* Landslide awareness
* Heatwave precautions
* Lightning and severe-weather safety
* Emergency preparedness
* Recent disaster-event information
* Human-help escalation
* Shelter-related conversations

The assistant is designed to remain calm, concise, and practical because emergency conversations should not overwhelm the user with unnecessary information.

Voice is especially useful here because the user can simply speak naturally instead of navigating a complicated interface.

---

## 3. How the System Works

The core voice pipeline looks like this:

**User Speech → Deepgram STT → Google Gemini → Murf Falcon TTS → User**

LiveKit provides the real-time communication layer that connects the different components.

### Main technologies

**LiveKit Agents**

Used to build and manage the real-time voice-agent workflow.

**Deepgram Nova-3**

Used for speech-to-text so the user's voice can be converted into text.

**Google Gemini**

Used as the reasoning and conversation engine.

**Murf Falcon**

Used for natural, low-latency voice generation. I used an Indian voice to make the assistant feel more natural for the target users.

**Next.js**

Used for the frontend experience, including the voice interface, transcript, status indicators, and overall UI.

**Python**

Used for the LiveKit agent and backend logic.

---

## 4. Important Features I Built

### 🗣️ Natural Voice Conversation

The most important part of the project is the ability to communicate naturally through voice.

The user can ask questions such as:

> "There is a flood in my area. What should I do?"

The assistant can respond with concise safety guidance instead of requiring the user to read a long emergency document.

---

### 🛡️ Safety Guardrails

A disaster-response assistant cannot simply generate any answer.

I added explicit guardrails to prevent Suraksha AI from:

* Inventing disaster information
* Claiming an area is completely safe
* Pretending to be emergency authorities
* Pretending to be NDRF, SDRF, IMD, police, or a doctor
* Claiming that rescue teams have been contacted
* Inventing emergency numbers
* Giving fake live disaster information
* Creating human-help requests without user permission

For immediate emergencies, the assistant directs the user toward emergency services such as **112** rather than pretending that the AI itself has contacted responders.

---

### 🌐 Disaster Alert Tool

Suraksha AI can use a disaster-alert tool to retrieve recent disaster-event information from **GDACS**.

This creates an important distinction between:

**General knowledge**

and

**Current disaster information.**

The assistant should not present general knowledge as if it were live information.

When live verification is unavailable, the system is designed to say so rather than inventing an alert.

---

### 🧠 Persistent Caller Memory

I also implemented persistent caller memory.

The system can store permitted information such as:

* Name
* Location
* Household size
* Mobility needs
* Language preference
* Last check-in

However, sensitive information such as passwords, PINs, OTPs, Aadhaar numbers, and financial credentials should never be stored.

The system also requires explicit permission before saving caller information.

---

### 🆘 Human Help Escalation

One of the features I found particularly important was human escalation.

AI should not pretend that it can solve every emergency.

If a user is trapped, injured, or needs urgent local assistance that the AI cannot provide, Suraksha AI can prepare a human-help escalation request.

But there is an important safety gate:

**The user's explicit permission is required before creating the escalation.**

The system can explain what information will be shared and ask the user whether they want to proceed.

This makes the AI an interface to human assistance rather than pretending to replace human responders.

---

### 🏠 Shelter Specialist Handoff

I also implemented a specialist-agent handoff for shelter-related conversations.

For example:

> "Where can I stay if my house is flooded?"

Instead of continuing the conversation entirely as the general disaster assistant, Suraksha AI can transfer the conversation to a **Shelter Information Specialist**.

The specialist receives the existing conversation context so that the user does not have to repeat their situation.

This was one of the more interesting parts of the project because it demonstrated how multiple specialized agents can work together instead of putting every responsibility into one huge prompt.

The shelter specialist is also explicitly prevented from inventing shelter names, addresses, availability, or opening times when verified live shelter data is unavailable.

---

## 5. The Frontend

The frontend was built with Next.js and designed around a voice-first experience.

It provides:

* Voice interaction
* Live conversation transcript
* Agent status
* Suggested voice queries
* Disaster-response themed interface
* Real-time interaction feedback

The idea was to make the interface understandable even when the user is focused primarily on speaking.

---

## 6. The Challenges I Faced

Building a voice agent was very different from simply building a chatbot.

One of the biggest challenges was **agent behavior**.

A prompt may say:

> "Transfer shelter-related questions to the specialist."

But the actual conversation can be unpredictable.

Users may say:

> "I need a shelter."

or:

> "There is a flood and I'm trapped. I need a relief center."

or even:

> "Can you connect me with the shelter specialist?"

These variations required careful tool descriptions and system-prompt instructions.

Another challenge was making the handoff feel natural.

The main agent needed to clearly announce the transfer, the specialist needed to continue from the existing context, and the user should not have to repeat their emergency.

I also had to test situations where multiple intents appeared together, such as:

**flood + trapped + shelter + human help.**

That taught me an important lesson:

### Voice agents need behavioral testing, not just code testing.

A function can work perfectly while the overall conversation still feels wrong.

---

## 7. What I Learned

This challenge taught me that building a voice agent is much more than connecting an LLM to text-to-speech.

The hardest part is designing the **conversation architecture**.

I learned to think about:

* What should the agent know?
* What should it never claim?
* When should it use a tool?
* When should it ask for permission?
* When should it transfer the conversation?
* What information should be remembered?
* What information should never be stored?
* What happens when a tool fails?
* How should the agent behave during an emergency?

These decisions are just as important as the underlying AI model.

---

## 8. How You Can Build a Voice Agent

A basic real-time voice agent needs four major pieces:

### 1. Speech-to-Text

Converts the user's voice into text.

For Suraksha AI, I used **Deepgram Nova-3**.

### 2. LLM

Processes the user's request and decides what the agent should say or which tool it should use.

I used **Google Gemini**.

### 3. Text-to-Speech

Converts the generated response back into natural speech.

I used **Murf Falcon**.

### 4. Real-Time Transport

Connects the user's microphone, agent, audio output, and real-time events.

I used **LiveKit Agents**.

The architecture can be represented as:

```text
                ┌──────────────────┐
                │      User        │
                │     Speech       │
                └────────┬─────────┘
                         │
                         ▼
                ┌──────────────────┐
                │  Deepgram STT    │
                │    Nova-3        │
                └────────┬─────────┘
                         │
                         ▼
                ┌──────────────────┐
                │   Google Gemini  │
                │       LLM        │
                └───────┬───┬──────┘
                        │   │
              ┌─────────┘   └──────────┐
              ▼                        ▼
      ┌───────────────┐        ┌───────────────┐
      │   AI Tools    │        │ Specialist /  │
      │ GDACS / Memory│        │   Escalation  │
      └───────────────┘        └───────────────┘
                        │
                        ▼
                ┌──────────────────┐
                │    Murf Falcon   │
                │       TTS        │
                └────────┬─────────┘
                         │
                         ▼
                ┌──────────────────┐
                │      User        │
                │      Voice       │
                └──────────────────┘
```

---

## 9. Running the Project

After cloning the repository, install the project dependencies and configure the required environment variables.

Keep API keys in environment files such as:

```text
.env.local
```

and make sure those files are included in `.gitignore`.

**Never commit API keys, private credentials, phone numbers, or caller information to GitHub.**

The general development workflow is:

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT>

# Install frontend dependencies
npm install

# Install backend dependencies
uv sync

# Configure environment variables
# Add the required API keys to your local .env files

# Start the LiveKit agent
uv run python src/agent.py dev

# Start the frontend in another terminal
npm run dev
```

The exact commands may vary depending on the project structure and environment.

Once both the backend agent and frontend are running, connect to the application and test conversations through the voice interface.

I recommend testing multiple scenarios rather than just saying "Hello."

For example:

```text
"There is a flood in my area. What should I do?"

"Is there a recent disaster near Patna?"

"I need a relief shelter."

"I am trapped and need human help."

"Can you remember my location?"

"How do I prepare for an earthquake?"
```

Testing different conversation paths is where many voice-agent problems become visible.

---

## 10. Evidence From the Build

During the challenge, I tested Suraksha AI through real voice conversations and iterated on the agent behavior.

Some useful evidence to include with this post would be:

* Screenshot of the Suraksha AI interface
* Screenshot of the live transcript
* Short demo video
* Architecture diagram
* Shelter specialist handoff
* Human escalation flow
* Disaster-alert tool response
* GitHub repository

These demonstrate the actual system much better than screenshots of code alone.

---

## 11. What I Would Build Next

Suraksha AI is still an early version.

There are several directions I would like to explore next:

### 📍 Verified Shelter Discovery

Integrate trusted government or verified local shelter datasets so that the specialist can provide actual shelter locations instead of only explaining how users can find them.

### 🗺️ Location-Aware Assistance

With appropriate user permission, the system could use reliable location information to provide more relevant emergency guidance.

### 📞 Human/Responder Integration

The escalation system could eventually integrate with authorized emergency-response workflows rather than simply creating an internal request.

### 🛰️ More Real-Time Disaster Data

Additional trusted sources could provide information about weather, flooding, cyclones, earthquakes, and other hazards.

### 🧑‍🤝‍🧑 More Specialist Agents

The architecture could be expanded with specialists for:

* Medical guidance
* Evacuation information
* Shelter discovery
* Weather information
* Family reunification
* Relief-resource information

### 📊 Better Analytics

Call analytics could help measure:

* Response latency
* Successful conversations
* Escalation rate
* Tool failures
* Handoff success
* Common emergency questions

---

## 12. Repository and Demo

**GitHub:**
https://github.com/iam-ayushraj05/suraksha-ai

**Project:**
Suraksha AI — AI Disaster Response Voice Assistant for India

The repository contains the implementation and documentation for the project.

---

## Final Thoughts

The biggest takeaway from these 10 days is that building a useful voice agent is not simply about making an AI that can talk.

It is about building a system that knows:

**when to answer, when to use a tool, when to ask permission, when to transfer to another agent, and when to involve a human.**

Suraksha AI started as a voice-agent challenge project, but the experience showed me how voice interfaces, AI agents, real-time systems, tools, memory, and human escalation can come together to solve real-world problems.

I'm grateful for the opportunity to learn, experiment, break things, debug them, and keep improving the system throughout the challenge.

### 10 Days of Voice Agents — VoiceForBharat Edition

**Built with LiveKit, Google Gemini, Deepgram, Next.js, Python, and Murf Falcon.**

Thanks to **Murf AI** for the opportunity to build and learn through this challenge.

#VoiceForBharat #VoiceAgents #AI #GenerativeAI #LiveKit #MurfAI #DisasterResponse #India #BuildInPublic
