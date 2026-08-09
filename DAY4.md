# Suraksha AI — Day 4 Persistent Memory Implementation

This document provides a comprehensive technical overview of the Day 4 Persistent Memory system built for Suraksha AI.

---

## 🛠️ Architecture & Design

### 1. Stable Anonymous User Tracking
* **Stewardship:** Handled in the `/api/token` Next.js server route (`frontend/app/api/token/route.ts`).
* **Mechanism:** Reads the `suraksha_user_id` cookie from the incoming request. If missing, it generates a stable anonymous UUID (e.g. `usr_s5z3_9j2e`) and sets it as an `HttpOnly` cookie in the browser.
* **Stable Identity:** This persistent user ID is mapped to the LiveKit participant `identity`, ensuring the backend agent receives the same stable caller ID on all subsequent calls/browser sessions.

### 2. SQLite Caller-Memory Database
* **Location:** `backend/data/suraksha_memory.db` (automatically created and dynamically initialized).
* **Schema:**
  * `user_id` (TEXT, UNIQUE): Stable caller ID.
  * `name` (TEXT): User's name.
  * `location` (TEXT): District, city, or neighborhood in India.
  * `household_size` (INTEGER): Number of members in their household.
  * `mobility_needs` (TEXT): Physical or medical accessibility requirements.
  * `language_preference` (TEXT): English, Hindi, or Hinglish preference.
  * `last_check_in` (TEXT): UTC timestamp of the last call.
* **Separation:** Day 3 conversation logs and text transcript histories are kept completely separate (stored in `frontend/data/history.json`).

### 3. Agent Tool Call Integration (Function Context)
* **Class:** `SurakshaMemoryFnc(llm.FunctionContext)` in `backend/src/agent.py`.
* **Tools:**
  1. `lookup_caller_memory`: Retrieves stored profile attributes.
  2. `save_caller_memory`: Stores or updates profile attributes based on partial keyword updates.
* **Automatic Execution:** Gemini invokes these tools dynamically when contextually relevant (e.g. "Do you remember my location?" or "Save my name as Rahul").

### 4. Consent Protocol & Safety Guardrails
* **Explicit Consent:** The agent is instructed in the system prompt to explicitly ask for user consent before persisting any details. If the user denies permission, the agent does **not** invoke the database save tool.
* **Safety Filter:** Strict guardrails prevent the storage of sensitive items like Aadhaar, OTPs, PINs, bank accounts, or credentials.

---

## 🗺️ Greeting Customization (Multilingual Support)

Upon connection, the agent executes a fast database lookup. If user profile information is found, the agent greets the returning user naturally in their preferred language:
* **English:** *"Welcome back, [Name]! I am Suraksha AI..."*
* **Hindi:** *"नमस्ते [Name]! मैं सुरक्षा एआई हूँ। आपकी आपदा तैयारी..."*
* **Hinglish:** *"Hello [Name]! Suraksha AI में आपका welcome है..."*

---

## 🧪 Manual Verification Steps

1. **First-Call (Memory Registration):**
   * Connect to `http://localhost:3000`.
   * Click **Talk to Suraksha**.
   * State: *"Hi, my name is Amit and I live in Patna."*
   * The agent will ask: *"Would you like me to remember your name and location for future calls?"*
   * Say: *"Yes, please save it."*
   * Hang up the call.
2. **Second-Call (Personalized Welcome):**
   * Start a new call.
   * Verify that the agent greets you immediately: *"Hello Amit! Suraksha AI में आपका welcome है..."* (or English equivalent).
3. **Consent Denial Test:**
   * Restart the browser/clear cookies, or test with a new session.
   * State: *"My name is Raj."*
   * When asked for permission, say: *"No, don't save my name."*
   * Hang up and start a new call; confirm you receive a generic greeting.
