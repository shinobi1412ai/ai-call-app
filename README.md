# 🤖 HalloAgent — KI-Telefonsystem

Ein vollständiges KI-Telefonsystem wie HalloPetra – selbst gehostet, mit Twilio + OpenAI.

---

## 🏗 Architektur

```
Anruf rein
    ↓
Twilio (Telefonie)
    ↓ Webhook POST
Express Server (server.js)
    ↓ Transkript (Twilio STT)
OpenAI GPT-4o (Antwort generieren)
    ↓ Text
Twilio TTS (Polly Marlene – Deutsch)
    ↓ Sprache
Kunde hört Antwort
    ↑ Schleife
```

---

## 🚀 Setup

### 1. Voraussetzungen
- Node.js ≥ 18
- Twilio-Account (https://twilio.com)
- OpenAI API Key (https://platform.openai.com)
- Eine Twilio-Telefonnummer (DE: ca. €1/Monat)

### 2. Installation

```bash
npm install
cp .env.example .env
# .env mit deinen Keys befüllen
```

### 3. Lokal testen mit ngrok

```bash
# Terminal 1: Server starten
npm run dev

# Terminal 2: ngrok Tunnel
npx ngrok http 3000
# → gibt dir eine URL wie https://abc123.ngrok.io
```

### 4. Twilio konfigurieren

Im Twilio Dashboard → deine Nummer → Voice:
- **Incoming Call Webhook:** `https://abc123.ngrok.io/twilio/voice` (POST)
- **Status Callback:** `https://abc123.ngrok.io/twilio/status` (POST)

### 5. Testen

Ruf deine Twilio-Nummer an – Petra meldet sich! 🎉

---

## 🌐 Deployment (Production)

### Option A: Railway (empfohlen, einfachste)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Option B: Render
1. Repository auf GitHub pushen
2. render.com → New Web Service → GitHub repo
3. Environment Variables eintragen

### Option C: VPS (Hetzner, DigitalOcean)
```bash
# Node + PM2
npm install -g pm2
pm2 start server.js --name hallo-agent
pm2 save

# Nginx Reverse Proxy + SSL (Let's Encrypt)
# → deine-domain.com → localhost:3000
```

---

## 🔧 Anpassen

### Agent-Name & Firma
In `server.js` → `buildSystemPrompt()`:
```js
agentName = "Emma",       // Name des Agenten
companyName = "Mein GmbH",
industry = "Elektrotechnik",
openingHours = "Mo-Fr 8-17 Uhr",
```

### Stimme ändern
Suche nach `Polly.Marlene` und ersetze mit anderen Amazon Polly Stimmen:
- `Polly.Vicki` – andere weibliche DE-Stimme
- `Polly.Hans` – männliche DE-Stimme
- `Polly.Neural.Vicki` – neuronale Stimme (besser, aber teurer)

### Notfall-Weiterleitung
In `.env`: `EMERGENCY_PHONE=+4917XXXXXXXX`

### Datenbank anbinden
Ersetze die `conversations` Map in `server.js` mit PostgreSQL/MongoDB:
```js
// Empfehlung: Prisma + PostgreSQL
// Schema: Call { callSid, callerNumber, messages, summary, tasks, ... }
```

---

## 📡 API Endpoints

| Method | Endpoint | Beschreibung |
|--------|----------|--------------|
| POST | `/twilio/voice` | Eingehender Anruf (Twilio Webhook) |
| POST | `/twilio/respond` | Spracherkennung → KI-Antwort |
| POST | `/twilio/status` | Anruf beendet → Zusammenfassung |
| GET | `/api/calls` | Alle Anrufe |
| GET | `/api/calls/:sid` | Einzelner Anruf + Transcript |
| POST | `/api/calls/outbound` | Ausgehenden Anruf starten |
| GET | `/api/stats` | Statistiken |

---

## 💰 Kosten (ca.)

| Service | Kosten |
|---------|--------|
| Twilio Nummer (DE) | ~€1/Monat |
| Twilio Anruf | ~€0.013/Min eingehend |
| Twilio STT | ~€0.01/Min |
| OpenAI GPT-4o | ~€0.005-0.015/Gespräch |
| Hosting (Railway) | ~€5/Monat |
| **Gesamt** | **~€6-10/Monat** |

---

## 🗺 Roadmap / Nächste Schritte

- [ ] PostgreSQL Datenbank anbinden
- [ ] Google Calendar Integration (Termine buchen)
- [ ] SMS-Bestätigungen senden
- [ ] ElevenLabs für bessere Stimme
- [ ] Multi-Tenant (mehrere Betriebe)
- [ ] Socket.io für Live-Updates im Dashboard
- [ ] React Dashboard mit Backend verbinden (API calls)
