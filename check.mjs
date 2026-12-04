// self-check for decide(): node check.mjs
import assert from "node:assert";
const { decide } = await import("./netlify/functions/whatsapp.mjs").catch(async () => {
  // @netlify/blobs not installed locally: load decide with a stub
  const src = (await import("node:fs")).readFileSync("./netlify/functions/whatsapp.mjs", "utf8")
    .replace(/import \{ getStore \}.*\n/, "const getStore = () => ({});\n").replace("./replies.mjs", new URL("./netlify/functions/replies.mjs", import.meta.url).href);
  return import("data:text/javascript," + encodeURIComponent(src));
});
const O = "919793395933";
let r = decide({ from: "919000000001", text: "sip" }, O, true);
assert.match(r.send[0][1], /fixed amount every month/); assert.equal(r.log.kind, "keyword SIP");
r = decide({ from: "919000000001", text: "Crore!" }, O, false); assert.match(r.send[0][1], /1 crore by 60/); assert.equal(r.log, null);
r = decide({ from: "919000000001", text: "Hi" }, O, true); assert.match(r.send[0][1], /What would you like to know about/);
r = decide({ from: "919000000001", text: "which fund is best?" }, O, false);
assert.equal(r.send.length, 2); assert.equal(r.send[1][0], O); assert.match(r.send[1][1], /reply 919000000001/); assert.equal(r.log.kind, "needs Naveen");
r = decide({ from: O, text: "reply 919000000001 Sure, call at 5?" }, O, false);
assert.deepEqual(r.send[0], ["919000000001", "Sure, call at 5?"]);
r = decide({ from: "919000000001", text: "STOP" }, O, false); assert.equal(r.log.kind, "stop");
const R = await import("./netlify/functions/replies.mjs");
for (const body of [R.MENU, R.STOP_REPLY, R.HANDOFF, R.ARE_YOU_BOT, ...Object.values(R.KEYWORDS)]) {
  assert.doesNotMatch(body.replace(/not guaranteed/g, ""), /\bfree\b|advi[cs]|planner|planning|\bNPS\b|guarantee/i, body);
  if (![R.STOP_REPLY, R.HANDOFF, R.ARE_YOU_BOT].includes(body)) assert.match(body, /ARN-284662/);
}
r = decide({ from: "919000000001", text: "how do I start a sip?" }, O, false); assert.match(r.send[0][1], /fixed amount every month/);
r = decide({ from: "919000000001", text: "can we talk tomorrow" }, O, false); assert.match(r.send[0][1], /calendly/);
r = decide({ from: "919000000001", text: "which sip fund gives best return" }, O, false); assert.equal(r.log.kind, "needs Naveen");
r = decide({ from: "919000000001", text: "are you a bot or human?" }, O, false); assert.match(r.send[0][1], /automated assistant/); assert.equal(r.send[1][0], O);
console.log("all checks passed");
