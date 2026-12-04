// Approved reply script — warm "Team Alenova" voice; honest that it's an assistant if asked.
const RISK = "Mutual fund investments are subject to market risks, read all scheme related documents carefully.";
const SIGN = "– Team Alenova (Naveen, AMFI-registered Mutual Fund Distributor, ARN-284662)";
const CAL = "https://calendly.com/naveennkummar909/30min";

export const MENU = `Hi there 👋 Welcome to Alenova Financial Services! Happy to help.
What would you like to know about?
• SIP – how a monthly SIP works
• CRORE – what it takes to reach ₹1 crore by 60
• RETIRE – a monthly income after retirement
• CALL – a 30-min chat with Naveen
Just reply with a word, or type your question in your own words 🙂
${RISK}
${SIGN}`;

export const KEYWORDS = {
  SIP: `Sure! A SIP simply means investing a fixed amount every month 📅 When prices are low you get more units, when they're high you get fewer, so it evens out over time. Many people start with ₹1,000–5,000 a month.\nWhat monthly amount feels comfortable for you?\n${RISK}\n${SIGN}`,
  CRORE: `Good goal! 🎯 At an assumed 12% a year (not guaranteed), reaching ₹1 crore by 60 needs roughly:\n• ₹1,540/month if you start at 25\n• ₹5,270/month at 35\n• ₹19,820/month at 45\nIllustrative only; taxes and inflation not considered.\nMay I know your age? We'll work out the illustrative number for you.\n${RISK}\n${SIGN}`,
  RETIRE: `That's an important one 🙂 An SWP lets you take a fixed amount every month from your savings after retirement. How long it lasts depends on the amount saved, how much you take out, and returns.\nIf you share your savings and the monthly amount you'd need, we'll show you an illustration.\n${RISK}\n${SIGN}`,
  CALL: `Of course! You can pick a time that suits you for a 30-min call with Naveen here 👉 ${CAL}\nIf none of the slots work, just tell us a day and time and he'll try to fit you in.\n${RISK}\n${SIGN}`,
};

export const ARE_YOU_BOT = `Good question! I'm Alenova's automated assistant 🤖 – I help with the basics any time of day. Naveen reads every chat himself and will reply to you personally (9 AM – 9 PM). Anything you'd like me to pass on to him?\n${SIGN}`;
export const STOP_REPLY = `No problem – you won't get messages from us unless you write again. Take care! ${SIGN}`;
export const HANDOFF = `Thanks for writing in! 🙏 Naveen will reply to this personally (usually within a few hours, 9 AM – 9 PM). If you'd like, you can also book a quick call: ${CAL}\n${SIGN}`;
