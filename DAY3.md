# Day 3 — Conversation Memory & ChatGPT-Style Sidebar

## Objective

Day 3 upgrades Suraksha AI from a simple voice demo into a persistent conversational application. It embeds a persistent ChatGPT-style left sidebar on the homepage and across all states, transforming the project into a unified workspace.

## Features Implemented

* **ChatGPT-style left sidebar**: A persistent left sidebar mapped on the main homepage itself (desktop layout width of ~280-320px, responsive collapsible drawer on tablet/mobile) with emergency branding, logo subtitle, and a warning footer.
* **Recent conversations**: Displayed in the sidebar with category-specific topic emojis, titles, and first user message previews, sorted newest first, with quick hover delete buttons.
* **New Conversation**: A "+ New Conversation" button that terminates active LiveKit calls safely, resets local refs, and returns the workspace to the clean homepage/start state.
* **Persistent history**: Saves conversation transcripts securely onto the local filesystem via standard REST endpoints (`GET /api/history`, `POST /api/history`, `DELETE /api/history/[id]`).
* **Live voice transcript**: Real-time STT rendering for Hindi, English, or Hinglish speech inputs connected to the active LiveKit room stream.
* **User/agent transcript**: Shows both user speech and Gemini/Murf Falcon agent spoken transcripts on screen, updating in real time.
* **Conversation detail view**: A dedicated detailed layout inside the main workspace rendering formatted message bubbles (right-aligned blue accents for user, left-aligned translucent dark glass for agent) with IST timestamps, safety banners, and an option to start a new voice session.
* **Automatic history saving**: Persists logs immediately upon ending a call or closing the session.
* **Delete conversation**: Prompts confirmation modal, deletes from disk, and syncs/removes from the sidebar list immediately.
* **End-call reset**: Re-routes back to the homepage instead of leaving the user stuck on the voice screen.
* **Homepage navigation**: Keeps the existing Suraksha hero section, voice engine cards, and safety guide list, wrapped nicely inside the sidebar workspace.
* **LiveKit integration**: Utilizes standard React hook structures (`useSessionMessages`, `useSessionContext`) to capture voice room audio-transcriptions.
* **React DOM warning fix**: Destructures the `audioVisualizerType` (and all other audio visualizer props) to prevent them from forwarding to native DOM components, silencing the React error.
* **Responsive mobile sidebar**: Collapses sidebar into a mobile slide-out drawer triggered by a menu button.

---

## Architecture

```
Browser
  ↓ (Speaks voice)
Next.js UI (useSessionMessages)
  ↓ (LiveKit Session)
LiveKit Server
  ↓ (Deepgram Nova-3 STT)
Gemini LLM
  ↓ (Murf Falcon TTS)
Live Transcript + Audio -> User hears response
  ↓
Call Terminated -> ViewController saves payload
  ↓
History API (/api/history)
  ↓
Persistent Storage (data/history.json via lib/db.ts)
```

---

## User Flow

```
Homepage (Sidebar + Landing guides)
  ↓
Click "Start Suraksha AI"
  ↓
Voice conversation screen (Sidebar + Waveform + Live transcript)
  ↓
End Call
  ↓
Save conversation payload & disconnect LiveKit
  ↓
Auto-return to Homepage (Conversation appears in Recent sidebar)
  ↓
Click item in Recent sidebar
  ↓
Detailed chat transcript view (Sidebar + Bubble logs)
```

---

## API

- `GET /api/history`: Retrieves all saved conversation histories (sorted newest first).
- `POST /api/history`: Creates and saves a new conversation transcript.
- `GET /api/history/[id]`: Retrieves a single conversation by its ID.
- `DELETE /api/history/[id]`: Deletes a conversation from disk.

---

## Files Changed

- `frontend/components/app/view-controller.tsx` (Wrapped all page views with persistent sidebar layout, managed transitions)
- `frontend/components/app/welcome-view.tsx` (Removed redundant "History" button from nav bars, maintaining clean workspace integrations)
- `frontend/components/app/history-detail-view.tsx` (Added "Start New Voice Conversation" action and home redirect callbacks)
- `frontend/components/agents-ui/blocks/agent-session-view-01/components/agent-session-block.tsx` (Visualizer, status orb, and real-time live transcript container with destructured props)
- `frontend/components/app/sidebar.tsx` (Updated subtitles, added safety footnotes, and standardized styles)

---

## Files Created

- `frontend/components/app/sidebar.tsx` (ChatGPT-style sidebar navigation component)
- `DAY3.md` (Project walkthrough documentation)

---

## Testing Checklist

- [x] Homepage loads
- [x] Sidebar loads
- [x] Recent history loads
- [x] New Conversation works
- [x] Voice call connects
- [x] User transcript appears
- [x] Agent transcript appears
- [x] Audio works
- [x] End Call works
- [x] Conversation saves
- [x] Recent list updates
- [x] Conversation detail opens
- [x] Delete works
- [x] Refresh preserves history
- [x] Mobile sidebar works
- [x] No TypeScript errors
- [x] No React unknown prop warnings
