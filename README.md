# ScamShield AI – Your Smart Digital Fraud Protector

**Tagline:** *Think Before You Click.*

ScamShield AI is a modern, accessible cybersecurity web application designed to help everyday people — especially seniors, students, first-time smartphone users, and job seekers — check suspicious messages, website links, and phone calls before losing money or personal data.

## Features

- **Message Scanner:** Analyzes suspicious SMS, WhatsApp messages, and emails for urgency traps, threats, OTP/PIN demands, fake job/prize lures, and embedded suspicious URLs.
- **Safe Website URL Checker:** Inspects URLs statically (IP hosts, `@` redirect tricks, Punycode `xn--`, brand lookalikes, URL shorteners, suspicious TLDs, unencrypted `http://`) **without ever opening or fetching the target site**.
- **Suspicious Call Analyzer:** Analyzes call descriptions for bank/police/customs impersonation, "digital arrest" intimidation, remote-access app requests (AnyDesk/TeamViewer), and family voice-clone scams.
- **Transparent Detection Modes:** Uses a built-in rule-based detection engine by default and optionally supports server-side AI analysis (`Gemini` or `OpenAI`-compatible API) via environment variables — never exposing API keys in frontend code and never simulating fake AI responses.
- **Scam Awareness Hub:** Covers 10 common scam types with examples, warning signs, and prevention tips.
- **Emergency Help:** Clear action checklist plus India's National Cybercrime Helpline (**1930**) and official reporting portal ([cybercrime.gov.in](https://cybercrime.gov.in/)).
- **Privacy-First:** Stateless analysis — messages and call descriptions are not stored.

## Tech Stack

- **Frontend:** React 19, Vite, Lucide Icons, responsive dark-navy & gold CSS
- **Backend:** Node.js, Express, Helmet, CORS
- **Testing:** Node built-in test runner (`node --test`)

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Optional AI Configuration (server-side only):**
   Copy `.env.example` to `.env` and add your server-side AI credentials if desired:
   ```env
   PORT=3001
   AI_PROVIDER=gemini
   AI_API_KEY=your_api_key_here
   ```
   If `AI_API_KEY` is omitted, ScamShield AI automatically uses its rule-based detection engine and clearly labels results as **Rule-Based Engine**.

3. **Build and run (single server for frontend + API):**
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:3001`.

4. **Development mode (two terminals):**
   ```bash
   npm run dev:server
   npm run dev:client
   ```

5. **Run automated tests:**
   ```bash
   npm test
   ```
