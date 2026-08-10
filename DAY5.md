# Day 5 — Adding the Tools

## 10 Days of AI Voice Agents | VoiceForBharat Challenge 2026

### Overview

For Day 5, I focused on making **Suraksha AI** more capable by adding external tools to the voice agent.

The main goal was to allow the agent to retrieve disaster-related information through a dedicated tool instead of relying only on the language model's existing knowledge.

I also built a dedicated **Disaster Alerts** interface in the frontend and connected it to a backend API.

---

## What I Built

### 1. Disaster Alert Tool

I added a `get_disaster_alert` tool to the LiveKit voice agent.

The tool can be called when a user asks about current or recent disaster information for a specific location.

Example:

> "Are there any recent disaster alerts in Delhi?"

The agent can identify that this requires external information and call the disaster-alert tool with the requested location.

The tool supports disaster-related queries such as:

* Earthquakes
* Floods
* Cyclones
* Wildfires
* Volcanoes
* Droughts
* Other recent disaster events

---

## 2. Tool Integration with LiveKit Agent

The disaster-alert function was wrapped as a LiveKit `FunctionTool` and added to the `AgentSession`.

The agent now has access to:

* Caller memory tools
* Disaster alert tool

The general voice flow is:

```text
User
  ↓
Deepgram Nova-3 STT
  ↓
Google Gemini
  ↓
Disaster Alert Tool
  ↓
External Disaster Data
  ↓
Google Gemini
  ↓
Murf Falcon TTS
  ↓
Voice Response
```

This allows Suraksha AI to use tools when external information is required.

---

## 3. Location-Based Queries

The disaster-alert tool requires a location.

For example:

```text
User:
"Are there any recent earthquakes in Delhi?"

Agent:
Checks the location → Delhi

Agent:
Calls the disaster alert tool

Tool:
Retrieves available disaster information

Agent:
Explains the result naturally through voice
```

If the user does not provide a location, the agent is instructed to ask for their city, district, or state instead of guessing their location.

---

## 4. Disaster Alerts API

I created a Next.js API route for disaster alerts:

```text
/api/disaster-alerts
```

Example request:

```text
GET /api/disaster-alerts?location=Delhi
```

The API returns structured information such as:

```json
{
  "success": true,
  "live": false,
  "source": "India Meteorological Department (IMD)",
  "location": "Delhi",
  "alerts": [],
  "checkedAt": "..."
}
```

The API is designed to return truthful information about whether live data is actually available.

---

## 5. Disaster Alerts UI

I added a dedicated Disaster Alerts page to Suraksha AI.

The interface includes:

* Location selection
* Current alerts
* Alert severity
* Alert descriptions
* Issued and updated times
* Data source
* Alert history
* Browser notification support
* Refresh functionality
* Loading states
* Error states
* No-alert states
* Voice query section

The UI is connected to the `/api/disaster-alerts` endpoint rather than relying permanently on demo data.

---

## 6. Loading and Error Handling

The Disaster Alerts interface handles different API states.

### Loading

When the user refreshes the alerts, the UI displays a loading state instead of appearing frozen.

### No Alerts

If the API successfully responds but no alerts are available, the UI displays a clear no-alert state.

This does **not** claim that the area is completely safe.

### API Error

If the disaster-alert service cannot be reached, the UI displays an error state rather than showing fabricated information.

### Live Data Unavailable

If an official source is reachable but structured live warning data cannot be retrieved, the application clearly indicates that live verification is unavailable.

---

## 7. Official Disaster Data Integration

I attempted to integrate official disaster warning information through the **India Meteorological Department (IMD)**.

The official IMD warning pages were reachable, but the district warning endpoint returned:

```text
HTTP 401 Unauthorized
```

This means the endpoint requires access/configuration that is not currently available to the application.

Because of this, I did not fabricate disaster alerts.

The system instead reports that verified live warning data is currently unavailable.

Official IMD sources explored:

```text
https://mausam.imd.gov.in/responsive/districtWiseWarningGIS.php

https://mausam.imd.gov.in/responsive/districtWiseNowcastGIS.php
```

Further official API integration can be added once the required access/configuration is available.

---

## 8. Safety-First Tool Behavior

Since Suraksha AI deals with disaster and emergency information, the agent follows strict rules when using external data.

It must not:

* Invent disaster alerts
* Guess whether an alert exists
* Claim an area is completely safe
* Present old information as current
* Pretend to be IMD, NDMA, NDRF, police, or another authority
* Issue evacuation orders on its own
* Claim that emergency services have been contacted

When verified live information is unavailable, the agent communicates that limitation and directs users toward official local authorities for current emergency instructions.

---

## 9. Multilingual Voice Support

The voice agent uses:

### Speech-to-Text

**Deepgram Nova-3**

Configured for multilingual speech detection.

### Language Model

**Google Gemini**

Used for reasoning, conversation, and tool selection.

### Text-to-Speech

**Murf Falcon**

Used to generate the voice response.

The agent is instructed to respond according to the user's language or language style, including English, Hindi, and Hinglish.

---

## 10. Technologies Used

| Technology      | Purpose                                           |
| --------------- | ------------------------------------------------- |
| LiveKit Agents  | Real-time voice agent                             |
| Deepgram Nova-3 | Speech-to-text                                    |
| Google Gemini   | LLM and reasoning                                 |
| Murf Falcon     | Text-to-speech                                    |
| Python          | Agent backend                                     |
| Next.js         | Frontend and API                                  |
| TypeScript      | Frontend development                              |
| IMD             | Official weather/disaster warning source explored |

---

## 11. Day 5 Architecture

```text
                    ┌─────────────────┐
                    │      User       │
                    │   Voice Query   │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ Deepgram Nova-3 │
                    │      STT        │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ Google Gemini   │
                    │   AI / LLM      │
                    └────────┬────────┘
                             │
                     Tool required?
                       /          \
                     Yes           No
                      │             │
                      ▼             │
             ┌────────────────┐     │
             │ Disaster Alert │     │
             │     Tool       │     │
             └───────┬────────┘     │
                     │              │
                     ▼              │
             ┌────────────────┐     │
             │ External Data  │     │
             │ / Official API │     │
             └───────┬────────┘     │
                     │              │
                     └──────┬───────┘
                            ▼
                    ┌─────────────────┐
                    │ Google Gemini   │
                    │ Final Response  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Murf Falcon    │
                    │      TTS        │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ Voice Response  │
                    └─────────────────┘
```

---

## 12. Example Interaction

### User

> "Are there any recent disaster alerts in Delhi?"

### Suraksha AI

The agent identifies that the user is asking for current external information and calls the disaster-alert tool.

If verified data is available, the agent explains the retrieved information.

If the external source is unavailable, the agent does not guess. It informs the user that live verification is currently unavailable and recommends checking official local authorities.

---

## 13. Key Learning

The biggest takeaway from Day 5 was that adding tools makes a voice agent much more useful for real-world applications.

A language model should not be expected to know current disaster information from its training data.

Instead:

```text
AI Knowledge
     +
External Tools
     =
More Useful Voice Agent
```

For safety-critical applications, however, tool availability and source reliability are just as important as the AI itself.

---

## Day 5 Status

### Completed

* [x] Disaster Alerts UI
* [x] Disaster Alerts API
* [x] UI → API connection
* [x] Loading and error handling
* [x] No-alert handling
* [x] Alert history
* [x] Browser notification support
* [x] Disaster alert tool
* [x] LiveKit FunctionTool integration
* [x] Location-based tool queries
* [x] Tool result handling
* [x] Safe handling of unavailable live data
* [x] IMD integration attempt

### Pending / Future Improvement

* [ ] Obtain/configure access to an official structured disaster-warning API
* [ ] Complete verified live official alert integration
* [ ] Expand coverage using additional official sources where appropriate

---

## Day 5 Complete 🚀

Day 5 successfully added tool-based capabilities and a Disaster Alerts experience to Suraksha AI.

The system is designed to be transparent about the availability and reliability of external disaster information instead of generating or guessing alerts.
