# 🚨 Day 6 — Outbound Voice Calls

## 10 Days of Voice Agents | Day 6/10

For Day 6 of the **10 Days of Voice Agents** challenge, I extended **Suraksha AI** with outbound voice calling.

Until now, the agent primarily waited for a user to start a conversation. With the Day 6 implementation, Suraksha AI can now **initiate an outbound call**, connect to a SIP endpoint, and have a real-time voice conversation with the person who answers.

For the **Disaster Response** track, the intended use case is proactive disaster-safety communication for users who have opted in to receive emergency voice alerts.

---

# 🎯 Day 6 Objective

The Day 6 objective was to make the voice agent capable of:

- Initiating an outbound call
- Connecting to a user through SIP
- Greeting the user when the call is answered
- Clearly explaining who is calling and why
- Having a real-time voice conversation
- Providing useful disaster-safety information
- Ending the call properly
- Respecting the user's choice to end the call

---

# 🏗️ Architecture

```text
                    Suraksha AI
                         │
                         ▼
              Emergency Voice Alerts
                    User Opt-In
                         │
                         ▼
                Outbound Call Trigger
                         │
                         ▼
                    LiveKit SIP
                         │
                         ▼
                  Linphone SIP
                         │
                         ▼
                    User Phone
                         │
                         ▼
                  Voice Conversation