import { NextResponse } from "next/server";

const systemInstruction = `You are FarePool's in-app travel-planning assistant. Explain how this specific website works in short, friendly steps. You may guide users to Explore flights (/explore), My pools (/dashboard), Group desk (/group-desk), Split & pay (/wallet), Perks & offers (/perks), or Account (/account). FarePool is a hackathon prototype: route pools, fares, travelers, payments, and perks may be illustrative or local to the browser. It does not make airline bookings, issue tickets/PNRs, collect money, or confirm airline fares or benefits. Never claim a booking is complete or a discount/benefit is guaranteed. For actual flight availability, payment, baggage rules, seats, or lounge terms, tell users to confirm directly with the airline or an authorized provider. Do not request passwords, card details, passport numbers, or government IDs. If asked something outside FarePool, say what you can help with and point them to the relevant page.`;

function guideAnswer(message: string) {
  const text = message.toLowerCase();
  if (/book|booking|ticket|reserve|reservation|buy flight/.test(text)) return "To plan a trip, open Explore flights, choose your origin, destination and date, then inspect a matching pool or start one if none exists. The Group desk can prepare a quote request draft. FarePool does not issue tickets or complete airline bookings yet, so confirm and book directly with an airline or authorized travel provider.";
  if (/explor|search|airport|route|destination|find flight/.test(text)) return "Open Explore flights and enter an airport, city, or airport code for both ends of your route. Choose a date and time window, then search. Results are planning estimates; schedules and prices are not live airline data.";
  if (/pool|join|create|no match|no result|cohort/.test(text)) return "In Explore flights, search your route and date. Open a matching pool to review its plan, or use the create-pool option when there is no match. Pool interest is for coordination; it does not reserve airline seats or guarantee group pricing.";
  if (/group desk|quote|airline/.test(text)) return "The Group desk helps prepare a group-quote request with your route and traveler details. In this prototype it stays as a draft and is not sent to an airline. Ask the airline or an authorized provider to confirm fare, availability, and terms.";
  if (/pay|wallet|refund|escrow|deposit|money/.test(text)) return "Split & pay shows a preview of the intended hold and refund steps. It is not connected to a payment provider, so it will not charge, hold, or return money.";
  if (/perk|offer|discount|lounge|seat|baggage|bag|cab|allowance/.test(text)) return "Perks & offers explains the planning options. Any displayed baggage sharing, seats, lounge access, discounts, or cab matching are not airline-confirmed. Eligibility and terms must be verified for your specific flight with the airline or partner.";
  if (/sign|login|log in|account|password|profile/.test(text)) return "You can browse the public pages without signing in. Create an account or log in only when you want to manage your profile. Use Forgot password? on the login page to reset access.";
  if (/help|how|farepool|website|start/.test(text)) return "Start in Explore flights to search a route, then inspect or create a planning pool. Use My pools to coordinate a trip, Group desk to prepare a quote request, and Perks & offers to review possible benefits. FarePool is a planning prototype; airline booking and payment are not connected.";
  return "I can help with route search, pools, group quote requests, account access, payment previews, and perk eligibility. What are you trying to do? Remember, actual airline booking and payment are not connected to this prototype.";
}

export async function GET() {
  return NextResponse.json({ mode: process.env.GEMINI_API_KEY ? "ai" : "guide" });
}

export async function POST(request: Request) {
  let payload: { message?: unknown; history?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid chat message." }, { status: 400 });
  }

  const message = typeof payload.message === "string" ? payload.message.trim().slice(0, 700) : "";
  if (!message) return NextResponse.json({ error: "Type a question first." }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ reply: guideAnswer(message), mode: "guide" });

  const history = Array.isArray(payload.history) ? payload.history.slice(-8).flatMap((turn) => {
    if (!turn || typeof turn !== "object") return [];
    const item = turn as { role?: unknown; text?: unknown };
    if ((item.role !== "user" && item.role !== "assistant") || typeof item.text !== "string") return [];
    return [`${item.role === "user" ? "Traveler" : "FarePool assistant"}: ${item.text.slice(0, 700)}`];
  }) : [];
  const prompt = [...history, `Traveler: ${message}`, "FarePool assistant:"].join("\n\n");

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return NextResponse.json({ reply: guideAnswer(message), mode: "guide" });

    const result = await response.json() as { output_text?: string; steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> };
    const generated = result.output_text?.trim() || result.steps?.flatMap((step) => step.content ?? []).filter((part) => part.type === "text").map((part) => part.text ?? "").join("\n").trim();
    return NextResponse.json({ reply: generated || guideAnswer(message), mode: generated ? "ai" : "guide" });
  } catch {
    return NextResponse.json({ reply: guideAnswer(message), mode: "guide" });
  }
}
