// WhatsApp Cloud API webhook: answers approved keywords 24/7, hands everything else to the owner,
// lets the owner reply from his own number ("reply <number> <text>"), logs new leads to Netlify Form "wa-lead".
import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import { MENU, KEYWORDS, STOP_REPLY, HANDOFF, ARE_YOU_BOT } from "./replies.mjs";

const env = (k, d) => (globalThis.Netlify?.env.get(k) ?? process.env[k] ?? d);
const GREET = new Set(["HI", "HELLO", "HEY", "MENU", "HELP", "START", "HII", "NAMASTE", "VANAKKAM"]);

// Pure decision: what to send for one incoming message. Exported for the self-check.
export function decide({ from, name, text }, owner, isNew) {
  const t = (text || "").trim();
  if (from === owner) {
    const m = t.match(/^reply\s+\+?(\d{10,15})\s+([\s\S]+)$/i);
    if (m) return { send: [[m[1], m[2]], [owner, `✅ Sent to +${m[1]}`]], log: null };
    if (/^on$/i.test(t)) return { send: [[owner, "✅ Alerts on for the next 24 h."]], log: null };
    return { send: [[owner, "Commands:\nreply <number> <message>\non – keep alerts on for 24 h"]], log: null };
  }
  let kw = t.toUpperCase().replace(/[^A-Z ]/g, "").trim();
  if (kw === "STOP") return { send: [[from, STOP_REPLY]], log: { kind: "stop", message: t } };
  if (/\b(BOT|ROBOT|HUMAN|REAL PERSON|AUTOMATED|AI)\b/.test(kw))
    return { send: [[from, ARE_YOU_BOT], [owner, `🤖? +${from} (${name || "unknown"}) asked if this is a person:\n${t}\n\nTo answer: reply ${from} <your message>`]], log: { kind: "asked if human", message: t } };
  // everyday wording → keyword (short messages only; longer questions go to Naveen)
  if (!KEYWORDS[kw] && kw.split(" ").length <= 8) {
    if (/\b(CALL|MEET|MEETING|APPOINTMENT|TALK|SPEAK|BOOK)\b/.test(kw)) kw = "CALL";
    else if (/\b(RETIRE|RETIREMENT|PENSION|SWP)\b/.test(kw)) kw = "RETIRE";
    else if (/\b(CRORE|CR)\b/.test(kw)) kw = "CRORE";
    else if (/\bSIP\b/.test(kw) && !/\b(FUND|BEST|WHICH|RETURN)\b/.test(kw)) kw = "SIP";
  }
  if (KEYWORDS[kw]) return { send: [[from, KEYWORDS[kw]]], log: (isNew || kw === "CALL") ? { kind: `keyword ${kw}`, message: t } : null };
  if (GREET.has(kw) || (isNew && !t)) return { send: [[from, MENU]], log: isNew ? { kind: "new chat", message: t } : null };
  // Anything else (fund names, returns, KYC, complaints, questions) goes to the owner, never auto-answered.
  const alert = `📩 WhatsApp from ${name || "unknown"} (+${from}):\n${t}\n\nTo answer: reply ${from} <your message>`;
  return { send: [[from, isNew ? `${MENU}\n\n${HANDOFF}` : HANDOFF], [owner, alert]], log: { kind: "needs Naveen", message: t } };
}

async function sendText(to, body) {
  const url = `https://graph.facebook.com/${env("GRAPH_VERSION", "v23.0")}/${env("WA_PHONE_NUMBER_ID")}/messages`;
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${env("WA_TOKEN")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 4096) } }),
  });
  if (!r.ok) console.error("send failed", to, r.status, await r.text()); // e.g. owner outside 24 h window: lead is still logged
}

function validSignature(raw, header) {
  const secret = env("META_APP_SECRET");
  if (!secret || !header) return false;
  const want = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
  return want.length === header.length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(header));
}

function textOf(m) {
  if (m.type === "text") return m.text?.body;
  if (m.type === "button") return m.button?.text;
  if (m.type === "interactive") return m.interactive?.button_reply?.title || m.interactive?.list_reply?.title;
  return `[${m.type} message]`;
}

export default async (req, context) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    const ok = url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env("WA_VERIFY_TOKEN");
    return new Response(ok ? url.searchParams.get("hub.challenge") : "forbidden", { status: ok ? 200 : 403 });
  }
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-hub-signature-256"))) return new Response("bad signature", { status: 401 });

  const owner = env("OWNER_WA");
  const seen = getStore("wa-contacts");
  for (const entry of JSON.parse(raw).entry ?? []) for (const ch of entry.changes ?? []) {
    const v = ch.value ?? {};
    for (const m of v.messages ?? []) {
      // shortcut: dedupe on message id only (Meta may redeliver); a lost blob write just re-sends the menu.
      if (await seen.get(`msg:${m.id}`)) continue;
      await seen.set(`msg:${m.id}`, "1");
      const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name;
      const isNew = m.from !== owner && !(await seen.get(`c:${m.from}`));
      if (isNew) await seen.set(`c:${m.from}`, new Date().toISOString());
      const { send, log } = decide({ from: m.from, name, text: textOf(m) }, owner, isNew);
      for (const [to, body] of send) await sendText(to, body);
      if (log) await fetch(`${context.site.url}/`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ "form-name": "wa-lead", wa_from: m.from, name: name || "", kind: log.kind, message: log.message || "" }).toString(),
      }).catch((e) => console.error("lead log failed", e));
    }
  }
  return new Response("ok");
};

export const config = { path: "/whatsapp" };
