<div align="center">

# 🛡️ Suraksha AI
### AI Disaster Response Voice Assistant for India

*Providing real-time, life-saving voice guidance during floods, earthquakes, cyclones, heatwaves, and emergency situations.*

[![VoiceForBharat Challenge 2026](https://img.shields.io/badge/VoiceForBharat-Challenge%202026-blue.svg?style=for-the-badge&logo=target)](https://github.com/iam-ayushraj05/suraksha-ai)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5.9-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![LiveKit](https://img.shields.io/badge/LiveKit-WebRTC-002cf2?style=for-the-badge&logo=livekit&logoColor=white)](https://livekit.io)
[![Murf Falcon TTS](https://img.shields.io/badge/Murf%20Falcon-Streaming%20TTS-6366F1?style=for-the-badge)](https://murf.ai/)
[![Gemini LLM](https://img.shields.io/badge/Google-Gemini%203.5-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Deepgram STT](https://img.shields.io/badge/Deepgram-Nova--3-13EF93?style=for-the-badge&logo=deepgram&logoColor=black)](https://deepgram.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

</div>

---

## 📑 Table of Contents

- [🚧 Project Status](#-project-status)
- [✨ Project Highlights](#-project-highlights)
- [📌 Overview](#-overview)
- [❓ Why Suraksha AI?](#-why-suraksha-ai)
- [📹 Demo](#-demo)
- [✨ Features](#-features)
- [🖼️ Screenshots](#️-screenshots)
- [🏗️ Architecture](#️-architecture)
- [🎙️ Voice Pipeline](#️-voice-pipeline)
- [💻 Tech Stack](#-tech-stack)
- [📂 Project Structure](#-project-structure)
- [🛠️ Installation & Setup](#️-installation--setup)
- [🌐 Deployment](#-deployment)
- [🚀 Challenge Progress & Changelog](#-challenge-progress--changelog)
- [🗺️ Future Roadmap](#️-future-roadmap)
- [🏆 Challenge Details](#-challenge-details)
- [🤝 Contributing](#-contributing)
- [💬 Support](#-support)
- [⭐ Star History](#-star-history)
- [📜 Built With & Acknowledgements](#-built-with--acknowledgements)
- [⚠️ Disclaimer](#️-disclaimer)
- [📄 License](#-license)
- [👨‍💻 Author](#-author)

---

## 🚧 Project Status

Suraksha AI is under active development as part of the VoiceForBharat 2026 Challenge. New capabilities will be added daily throughout the challenge.

---

## ✨ Project Highlights

- **Real-time Voice AI**: Interactive voice session powered by LiveKit WebRTC transport.
- **Indian Voice Synthesis**: Speech output using Murf Falcon streaming TTS (`Anisha` voice profile).
- **Disaster Preparedness**: Safety protocols tailored for emergencies in India.
- **WebRTC Streaming**: Full-duplex audio pipeline for voice conversations.
- **Production-Ready Architecture**: Built with Next.js 15 and Python LiveKit Agents SDK.
- **VoiceForBharat 2026**: Developed for the VoiceForBharat AI Challenge.

---

## 📌 Overview

**Suraksha AI** is a voice-first disaster response assistant created for the **VoiceForBharat Challenge 2026**. Designed to assist citizens during natural disasters and extreme climate events across India, Suraksha AI provides concise, calm, and actionable safety guidance through natural voice interaction.

During critical emergencies such as **floods, earthquakes, cyclones, landslides, and heatwaves**, rapid access to safety instructions is vital. Suraksha AI combines speech recognition, real-time reasoning, and voice synthesis to deliver immediate guidance when hands-free assistance is needed.

---

## ❓ Why Suraksha AI?

### 1. Voice-First Disaster Response
During high-stress emergencies, reading lengthy documents or searching websites is impractical. A voice-first interface allows citizens to ask questions naturally and receive immediate spoken instructions.

### 2. Hands-Free Operation
In emergency situations—such as evacuating flooded areas, securing shelters, or assembling survival kits—users need their hands free. Voice interaction enables citizens to receive safety guidance while actively taking protective measures.

### 3. Tailored for India
India experiences diverse climate disasters, including monsoon floods, coastal cyclones, earthquakes, and heatwaves. Suraksha AI provides localized safety guidance and references official Indian emergency numbers (112, 108, NDRF).

---

## 📹 Demo

<!-- TODO: Add demo animation GIF here -->
*Suraksha AI interface featuring voice activation, status visualizers, and real-time audio responses.*

---

## ✨ Features

### Emergency Assistance
- **Flood Guidance**: High-ground relocation advice, water safety rules, and NDRF helpline references.
- **Earthquake Safety**: Immediate Drop-Cover-Hold rules, aftershock precautions, and structural hazard checks.
- **Cyclone Preparedness**: High-wind protection measures, storm surge warnings, and pre-impact home prep.
- **Emergency Kit Checklist**: Guidance on assembling survival supplies (water, non-perishables, medical kit, power backups).
- **Heatwave Precautions**: Hydration strategies, hyperthermia prevention, and care for vulnerable individuals.
- **Emergency Helpline References**: Direct guidance for national emergency services (112, 108, NDRF).

### AI Capabilities
- **Concise Safety Guidance**: System prompt enforced responses (<100 words) focused strictly on safety.
- **Calm Persona**: Reassuring voice responses designed to reduce panic during crises.
- **Clarifying Questions**: Ability to ask clarifying questions when additional context is required.

### User Experience
- **Futuristic Glassmorphic Interface**: Blue emergency palette with dark mode styling and glowing accents.
- **Live Status Indicators**: Visual badges indicating Listening, Thinking, and Speaking voice states.
- **Suggested Query Chips**: Quick-start buttons for common disaster scenarios.
- **Real-Time Transcript**: Styled chat transcript with timestamps and User/Assistant avatars.

### Technical Features
- **Full-Duplex WebRTC**: Low-latency streaming audio transport via LiveKit Cloud.
- **Streaming Speech Synthesis**: Real-time TTS streaming with Murf Falcon.
- **Synchronized State**: Unified state synchronization across client and backend agent.

---

## 🖼️ Screenshots

<!-- TODO: Add production screenshots -->
*Main application views including the landing page, active session view, suggested queries, and mobile response.*

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph User_Experience ["User Experience"]
        U["🎙️ User Audio Input"]
        SP["🔊 User Audio Output"]
        UI["🖥️ Next.js Glassmorphism UI"]
    end

    subgraph WebRTC_Transport ["Real-Time WebRTC Transport"]
        LK["📡 LiveKit Cloud / Edge Network"]
    end

    subgraph Agent_Worker ["AI Agent Worker (Python)"]
        STT["⚡ Deepgram Nova-3 STT"]
        LLM["🧠 Google Gemini 3.5 Flash"]
        TTS["🔊 Murf Falcon Streaming TTS"]
        AGENT["🛡️ Suraksha Agent Controller"]
    end

    U -->|WebRTC Audio Stream| LK
    LK -->|Audio Frames| STT
    STT -->|Transcribed Text| AGENT
    AGENT -->|System Prompt & History| LLM
    LLM -->|Streamed Response Text| TTS
    TTS -->|Synthesized Audio Stream| LK
    LK -->|WebRTC Audio Stream| SP
    AGENT -->|State & Transcripts| UI

    style U fill:#1E293B,stroke:#38BDF8,color:#fff
    style SP fill:#1E293B,stroke:#38BDF8,color:#fff
    style UI fill:#0F172A,stroke:#6366F1,color:#fff
    style LK fill:#0284C7,stroke:#38BDF8,color:#fff
    style STT fill:#10B981,stroke:#34D399,color:#fff
    style LLM fill:#8B5CF6,stroke:#C084FC,color:#fff
    style TTS fill:#4F46E5,stroke:#818CF8,color:#fff
    style AGENT fill:#DC2626,stroke:#F87171,color:#fff
```

---

## 🎙️ Voice Pipeline

The Suraksha AI voice interaction flow processes speech through four stage components:

```
[User Speech] ➔ Deepgram Nova-3 STT ➔ Google Gemini 3.5 LLM ➔ Murf Falcon TTS ➔ [Audio Output]
```

1. **Speech Recognition**: **Deepgram Nova-3 STT** transcribes incoming user voice streams.
2. **AI Reasoning**: **Google Gemini 3.5 Flash** processes safety instructions and generates concise guidance.
3. **Voice Synthesis**: **Murf Falcon TTS** (`Anisha` voice) converts output text into streaming audio.
4. **WebRTC Transport**: **LiveKit Cloud** streams audio frames continuously between client and server.

---

## 💻 Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 15.5 | React 19 App Router & SSR |
| **Styling & Design** | Tailwind CSS v4 & Lucide Icons | Responsive Glassmorphism Theme |
| **Animation** | Framer Motion | Dynamic visualizers & motion transitions |
| **Backend Agent** | Python 3.10+ | LiveKit Agents Python SDK |
| **Voice Synthesis** | Murf Falcon | Streaming Text-to-Speech API |
| **Language Model** | Google Gemini 3.5 Flash | Safety reasoning engine |
| **Speech-to-Text** | Deepgram Nova-3 | Real-time speech recognition |
| **Audio Transport** | LiveKit Cloud | WebRTC session management |

---

## 📂 Project Structure

```
suraksha-ai/
├── backend/                  # Python Voice AI Agent Worker
│   ├── src/
│   │   └── agent.py          # Agent entrypoint, system prompt, and event handlers
│   ├── tests/                # Test suite
│   ├── .env.example          # Backend environment template
│   ├── pyproject.toml        # Dependencies managed by Astral UV
│   └── railway.toml          # Railway deployment configuration
├── frontend/                 # Next.js Web Application
│   ├── app/
│   │   ├── layout.tsx        # Root layout, theme provider, and global header
│   │   ├── page.tsx          # Main session view component
│   │   └── api/token/        # LiveKit WebRTC token generation endpoint
│   ├── components/
│   │   ├── app/
│   │   │   └── welcome-view.tsx  # Hero page, feature cards, and query chips
│   │   └── agents-ui/        # Voice visualizer, status badges, and transcript
│   ├── styles/
│   │   └── globals.css       # Theme variables, animations, and glass styles
│   ├── public/
│   │   └── shield-icon.svg   # Shield logo asset
│   └── app-config.ts         # Global metadata & branding configuration
├── start_app.ps1             # PowerShell launch script (Windows)
├── start_app.sh              # Bash launch script (macOS/Linux)
└── README.md                 # Project documentation
```

---

## 🛠️ Installation & Setup

### Prerequisites

- **Python**: 3.10 or higher
- **uv**: Python package manager ([Install uv](https://docs.astral.sh/uv/))
- **Node.js**: 18.0 or higher
- **pnpm**: Node package manager (`npm install -g pnpm`)
- **LiveKit Cloud Account**: Credentials from [cloud.livekit.io](https://cloud.livekit.io)

### Step 1: Clone Repository

```bash
git clone https://github.com/iam-ayushraj05/suraksha-ai.git
cd suraksha-ai
```

### Step 2: Configure Environment Variables

Create `.env.local` files in both `backend/` and `frontend/`:

**`backend/.env.local`**
```env
LIVEKIT_URL=wss://your-livekit-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
MURF_API_KEY=your_murf_api_key
DEEPGRAM_API_KEY=your_deepgram_api_key
GOOGLE_API_KEY=your_google_gemini_api_key
```

**`frontend/.env.local`**
```env
LIVEKIT_URL=wss://your-livekit-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
AGENT_NAME=suraksha-agent
```

### Step 3: Install & Launch

**Automated Startup:**
```bash
# Windows (PowerShell)
.\start_app.ps1

# macOS / Linux
chmod +x start_app.sh
./start_app.sh
```

**Manual Startup:**
```bash
# Terminal 1 — Backend Agent Worker
cd backend
uv sync
uv run python src/agent.py dev

# Terminal 2 — Next.js Web Client
cd frontend
pnpm install
pnpm dev
```

Open **http://localhost:3000** in your browser.

---

## 🌐 Deployment

### Backend Agent (Railway)

1. Deploy the `backend/` directory to Railway as a Python service.
2. Configure environment variables (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `MURF_API_KEY`, `DEEPGRAM_API_KEY`, `GOOGLE_API_KEY`).
3. Set start command: `uv run python src/agent.py start`.

### Frontend Application (Vercel)

1. Import the `frontend/` directory into Vercel.
2. Configure environment variables (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `AGENT_NAME=suraksha-agent`).
3. Deploy application.

---

## 🚀 Challenge Progress & Changelog

### 🚀 Challenge Progress

| Day | Status | Feature |
|:---:|:---:|:---:|
| Day 1 | ✅ Completed | Voice Agent Setup, System Persona & Glassmorphic UI |
| Day 2 | ⏳ Coming Soon | TBD |
| Day 3 | ⏳ Coming Soon | TBD |
| Day 4 | ⏳ Coming Soon | TBD |
| Day 5 | ⏳ Coming Soon | TBD |
| Day 6 | ⏳ Coming Soon | TBD |
| Day 7 | ⏳ Coming Soon | TBD |
| Day 8 | ⏳ Coming Soon | TBD |
| Day 9 | ⏳ Coming Soon | TBD |
| Day 10 | ⏳ Coming Soon | Final Showcase |

### 📜 Day 1 Changelog
- Initial Suraksha AI release for VoiceForBharat Challenge 2026.
- Integrated Murf Falcon streaming TTS (`Anisha` Indian voice profile).
- Configured LiveKit WebRTC transport pipeline.
- Added Deepgram Nova-3 STT for speech recognition.
- Implemented Google Gemini 3.5 Flash LLM with safety system prompt.
- Designed glassmorphic UI with emergency radar visualizer.

---

## 🗺️ Future Roadmap

- Multilingual Support: Indian regional languages (Hindi, Tamil, Bengali, Marathi, Gujarati).
- Offline SMS Emergency Alerts: Fallback text message broadcast.
- Disaster Telemetry: Integration with IMD weather alerts and CWC flood monitoring data.
- Geolocation Assistance: Location-based emergency shelter recommendations.

---

## 🏆 Challenge Details

- **Event**: VoiceForBharat Challenge 2026
- **Track**: Disaster Response
- **Goal**: Developing practical voice AI tools for emergency response in India.

---

## 🤝 Contributing

Contributions are welcome. To contribute to Suraksha AI:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 💬 Support

For feedback, issues, or questions:
- Open an issue on [GitHub Issues](https://github.com/iam-ayushraj05/suraksha-ai/issues).
- Reach out via GitHub.

---

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=iam-ayushraj05/suraksha-ai&type=Date)](https://star-history.com/#iam-ayushraj05/suraksha-ai&Date)

---

## 📜 Built With & Acknowledgements

Special thanks to the open-source projects and platforms powering Suraksha AI:

- **[Murf AI](https://murf.ai)** — Streaming Murf Falcon TTS API
- **[LiveKit](https://livekit.io)** — Real-time WebRTC infrastructure & Agents SDK
- **[Deepgram](https://deepgram.com)** — Real-time speech recognition
- **[Google Gemini](https://ai.google.dev)** — Language model reasoning
- **VoiceForBharat Challenge** — Organizing the AI hackathon

---

## ⚠️ Disclaimer

Suraksha AI is a hackathon and educational project. It is designed to provide general disaster preparedness guidance and should not replace official instructions from emergency authorities such as NDMA, NDRF, IMD, or local government agencies during real emergencies.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

---

## 👨‍💻 Author

**Ayush Raj**
- GitHub: [@iam-ayushraj05](https://github.com/iam-ayushraj05)
- Project: **Suraksha AI** — VoiceForBharat Challenge 2026
