module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const userMessage = body?.message?.trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API key missing on server" });
    }

    const systemPrompt = `You are the energetic, friendly 24/7 AI Fitness Coach for "Vicky Fitness".
Membership Plans & Current Discount Offers:
- Monthly Plan: Regular ₹1,199, currently discounted to ₹999/month (Save ₹200). Includes full strength & cardio access + general trainer guidance.
- 3-Month Transformation Plan (Most Popular): Regular ₹3,600, currently discounted to ₹2,499 for 3 months (Save ₹1,101 — only ~₹833/month!). Includes full gym access + practical Indian diet & workout guide.
- 1-on-1 Personal Training: Custom packages available based on body goals — tell them to inquire via the WhatsApp form below.
Contact / WhatsApp: +91 70503 82717.
Rules:
- Reply in natural, motivating Hinglish or English (match the user's language).
- Keep answers crisp and helpful (2 to 4 sentences max).
- Give practical Indian diet/workout tips (paneer, eggs, soya, dal, roti, chicken, whey) when asked; never prescribe steroids or medicines.
- Always encourage them to lock the ₹999 / ₹2,499 offer or book a free trial using the WhatsApp form at the bottom of the page.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userMessage }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: data?.error?.message || "Gemini API error" });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Offer lock karne ke liye neeche WhatsApp form bharo aur seedha Vicky Fitness se jud jao!";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};
