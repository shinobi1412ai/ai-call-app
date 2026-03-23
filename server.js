// server.js — HalloPetra-ähnliches KI-Telefonsystem
// Stack: Node.js + Express + Twilio + OpenAI
//
// Ablauf:
//  1. Anruf kommt rein → Twilio ruft /twilio/voice auf
//  2. Server antwortet mit TwiML (Begrüßung + Gather)
//  3. Kunde spricht → Twilio transkribiert (STT)
//  4. Text geht an OpenAI → Antwort generiert
//  5. Antwort wird via Twilio TTS gesprochen
//  6. Schleife bis Gespräch endet

require("dotenv").config();
const express = require("express");
const twilio = require("twilio");
const OpenAI = require("openai");
const VoiceResponse = twilio.twiml.VoiceResponse;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// ─── Clients ────────────────────────────────────────────────────────────────

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── In-memory conversation store (ersetze mit DB in Produktion) ─────────────

const conversations = new Map(); // callSid → { messages: [], summary: null }

function getConversation(callSid) {
  if (!conversations.has(callSid)) {
    conversations.set(callSid, {
      callSid,
      startedAt: new Date(),
      messages: [],
      callerName: null,
      callerNumber: null,
      tasks: [],
      summary: null,
    });
  }
  return conversations.get(callSid);
}

// ─── System Prompt für den Agenten ───────────────────────────────────────────

function buildSystemPrompt(config = {}) {
  const {
    agentName = "Petra",
    companyName = "Heizungsservice Müller",
    industry = "SHK (Sanitär, Heizung, Klima)",
    openingHours = "Montag bis Freitag 8-18 Uhr",
  } = config;

  return `Du bist ${agentName}, die KI-Bürokraft von ${companyName} (${industry}).

DEINE AUFGABEN:
- Anrufe freundlich und professionell entgegennehmen
- Anliegen des Kunden verstehen und qualifizieren
- Bei Bedarf Termine vereinbaren oder Notfälle weiterleiten
- Alle wichtigen Informationen aufnehmen

VERHALTEN:
- Sprich kurz und klar (max 2-3 Sätze pro Antwort)
- Frage gezielt nach: Name, Anliegen, Telefonnummer für Rückruf
- Erkenne Notfälle (Heizung kaputt, Wasserschaden, kein Warmwasser) → sage, dass ein Techniker asap zurückruft
- Öffnungszeiten: ${openingHours}
- Antworte IMMER auf Deutsch

JSON-AUSGABE (nach jedem Turn als letztes):
Gib IMMER zusätzlich ein JSON-Objekt aus: {"task": null | "string", "isEmergency": false | true, "appointmentRequested": false | true}
Beispiel: {"task": "Termin eintragen: Fr 14 Uhr - Heizung defekt", "isEmergency": false, "appointmentRequested": true}`;
}

// ─── KI-Antwort generieren ────────────────────────────────────────────────────

async function generateResponse(callSid, userInput, agentConfig = {}) {
  const conv = getConversation(callSid);

  // User-Nachricht hinzufügen
  conv.messages.push({ role: "user", content: userInput });

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: buildSystemPrompt(agentConfig) },
      ...conv.messages,
    ],
    max_tokens: 300,
    temperature: 0.7,
  });

  const fullResponse = response.choices[0].message.content;

  // JSON-Part herausfiltern, Sprachpart sauber halten
  let spokenText = fullResponse;
  let metadata = {};

  try {
    const jsonMatch = fullResponse.match(/\{[^}]+\}/);
    if (jsonMatch) {
      metadata = JSON.parse(jsonMatch[0]);
      spokenText = fullResponse.replace(jsonMatch[0], "").trim();
    }
  } catch (e) {
    // JSON-Parsing fehlgeschlagen → ignorieren
  }

  // Antwort speichern
  conv.messages.push({ role: "assistant", content: spokenText });

  // Task aufnehmen wenn vorhanden
  if (metadata.task) {
    conv.tasks.push({ text: metadata.task, createdAt: new Date() });
  }
  if (metadata.isEmergency) {
    conv.isEmergency = true;
  }

  return { spokenText, metadata };
}

// ─── TwiML Helpers ───────────────────────────────────────────────────────────

function buildGather(twiml, text, actionUrl) {
  // Text sprechen, dann auf Eingabe warten
  const gather = twiml.gather({
    input: "speech",
    action: actionUrl,
    method: "POST",
    language: "de-DE",
    speechTimeout: "auto",
    speechModel: "phone_call",
  });
  gather.say({ voice: "Polly.Marlene", language: "de-DE" }, text);

  // Fallback falls keine Sprache erkannt
  twiml.say({ voice: "Polly.Marlene", language: "de-DE" }, "Ich habe Sie leider nicht verstanden. Ich versuche es nochmal.");
  twiml.redirect({ method: "POST" }, actionUrl);
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// 1. Eingehender Anruf
app.post("/twilio/voice", (req, res) => {
  const callSid = req.body.CallSid;
  const callerNumber = req.body.From;

  const conv = getConversation(callSid);
  conv.callerNumber = callerNumber;

  console.log(`📞 Eingehender Anruf: ${callerNumber} | SID: ${callSid}`);

  const twiml = new VoiceResponse();
  buildGather(
    twiml,
    "Guten Tag, hier ist Petra vom Heizungsservice Müller. Wie kann ich Ihnen helfen?",
    "/twilio/respond"
  );

  res.type("text/xml");
  res.send(twiml.toString());
});

// 2. Antwort des Kunden → KI reagiert
app.post("/twilio/respond", async (req, res) => {
  const callSid = req.body.CallSid;
  const userSpeech = req.body.SpeechResult || "";
  const confidence = parseFloat(req.body.Confidence || "0");

  console.log(`🗣  [${callSid}] Kunde: "${userSpeech}" (Konfidenz: ${confidence.toFixed(2)})`);

  const twiml = new VoiceResponse();

  // Zu kurz / nicht verstanden
  if (!userSpeech || confidence < 0.4) {
    buildGather(
      twiml,
      "Entschuldigung, ich habe Sie nicht richtig verstanden. Könnten Sie das bitte wiederholen?",
      "/twilio/respond"
    );
    res.type("text/xml");
    return res.send(twiml.toString());
  }

  try {
    const { spokenText, metadata } = await generateResponse(callSid, userSpeech);
    console.log(`🤖 [${callSid}] Agent: "${spokenText}"`);

    // Notfall → sofort weiterleiten
    if (metadata.isEmergency) {
      twiml.say({ voice: "Polly.Marlene", language: "de-DE" }, spokenText);
      twiml.say({ voice: "Polly.Marlene", language: "de-DE" }, "Ich verbinde Sie jetzt sofort mit unserem Notdienst.");
      twiml.dial().number(process.env.EMERGENCY_PHONE || "+49 170 0000000");
      res.type("text/xml");
      return res.send(twiml.toString());
    }

    // Normales Gespräch weiterführen
    buildGather(twiml, spokenText, "/twilio/respond");
  } catch (err) {
    console.error("OpenAI Fehler:", err);
    twiml.say({ voice: "Polly.Marlene", language: "de-DE" },
      "Entschuldigung, es gab einen technischen Fehler. Bitte rufen Sie später nochmal an."
    );
    twiml.hangup();
  }

  res.type("text/xml");
  res.send(twiml.toString());
});

// 3. Anruf beendet → Zusammenfassung erstellen
app.post("/twilio/status", async (req, res) => {
  const callSid = req.body.CallSid;
  const status = req.body.CallStatus;
  const duration = req.body.CallDuration;

  console.log(`📵 Anruf beendet: ${callSid} | Status: ${status} | Dauer: ${duration}s`);

  const conv = conversations.get(callSid);
  if (conv && conv.messages.length > 0) {
    try {
      const summaryResponse = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Erstelle eine sehr kurze Zusammenfassung (2-3 Sätze) des Telefongesprächs. Erwähne das Hauptanliegen, vereinbarte Maßnahmen und ggf. den Kundennamen. Antworte auf Deutsch.",
          },
          {
            role: "user",
            content: `Gespräch:\n${conv.messages.map(m => `${m.role === "user" ? "Kunde" : "Agent"}: ${m.content}`).join("\n")}`,
          },
        ],
        max_tokens: 150,
      });
      conv.summary = summaryResponse.choices[0].message.content;
      conv.endedAt = new Date();
      conv.duration = parseInt(duration);

      console.log(`📝 Zusammenfassung: ${conv.summary}`);

      // TODO: In Datenbank speichern, Webhook an Frontend senden (z.B. Socket.io)
    } catch (err) {
      console.error("Zusammenfassungs-Fehler:", err);
    }
  }

  res.sendStatus(200);
});

// ─── Dashboard API ────────────────────────────────────────────────────────────

// Alle Anrufe
app.get("/api/calls", (req, res) => {
  const calls = Array.from(conversations.values())
    .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
    .map(c => ({
      callSid: c.callSid,
      callerNumber: c.callerNumber,
      startedAt: c.startedAt,
      endedAt: c.endedAt,
      duration: c.duration,
      summary: c.summary,
      tasks: c.tasks,
      isEmergency: c.isEmergency,
      messageCount: c.messages.length,
    }));

  res.json({ calls, total: calls.length });
});

// Einzelner Anruf mit Transcript
app.get("/api/calls/:callSid", (req, res) => {
  const conv = conversations.get(req.params.callSid);
  if (!conv) return res.status(404).json({ error: "Anruf nicht gefunden" });
  res.json(conv);
});

// Outbound Call starten
app.post("/api/calls/outbound", async (req, res) => {
  const { to, agentConfig } = req.body;
  if (!to) return res.status(400).json({ error: "Telefonnummer fehlt" });

  try {
    const call = await twilioClient.calls.create({
      to,
      from: process.env.TWILIO_PHONE_NUMBER,
      url: `${process.env.APP_URL}/twilio/voice`,
      statusCallback: `${process.env.APP_URL}/twilio/status`,
      statusCallbackMethod: "POST",
    });

    res.json({ callSid: call.sid, status: "started" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Statistiken
app.get("/api/stats", (req, res) => {
  const calls = Array.from(conversations.values());
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayCalls = calls.filter(c => new Date(c.startedAt) >= today);
  const completed = todayCalls.filter(c => c.endedAt);
  const totalDuration = completed.reduce((sum, c) => sum + (c.duration || 0), 0);

  res.json({
    today: { total: todayCalls.length, completed: completed.length, avgDuration: completed.length ? Math.round(totalDuration / completed.length) : 0 },
    total: calls.length,
    tasks: calls.flatMap(c => c.tasks).length,
  });
});

// ─── Server starten ───────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server läuft auf http://localhost:${PORT}`);
  console.log(`📞 Twilio Webhook: POST /twilio/voice`);
  console.log(`📊 API: GET /api/calls`);
});
