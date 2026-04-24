// ✅ Generate AI Insights
exports.generateInsights = async (data) => {
  try {
    const sampleData = data.slice(0, 20);

    console.log("📦 SAMPLE DATA:", JSON.stringify(sampleData, null, 2));

    const prompt = `
You are a data analyst. Analyze the dataset below and respond ONLY in valid JSON — no extra text, no markdown.

Return exactly this structure:
{
  "trends": ["trend1", "trend2"],
  "anomalies": ["anomaly1"],
  "summary": "short overall summary"
}

Dataset:
${JSON.stringify(sampleData)}
`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    const dataRes = await res.json();

    if (!dataRes?.candidates?.length) {
      console.error("❌ No candidates in Gemini response:", dataRes);
      throw new Error("Gemini returned no candidates");
    }

    const rawText = dataRes.candidates[0].content.parts
      .map((p) => p.text)
      .join("");

    console.log("✅ RAW AI RESPONSE:", rawText);

    // ✅ Strip markdown code fences if present (```json ... ```)
    const cleaned = rawText.replace(/```json\s*/gi, "").replace(/```/g, "").trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      // fallback: return raw text if not valid JSON
      return { summary: cleaned, trends: [], anomalies: [] };
    }

  } catch (error) {
    console.error("❌ GEMINI INSIGHTS ERROR:", error);
    throw new Error("AI insights failed");
  }
};

// ✅ Ask AI a question about dataset
exports.askAIQuestion = async (data, question) => {
  try {
    const sampleData = data.slice(0, 20);

    const prompt = `
You are a smart data analyst.

Dataset:
${JSON.stringify(sampleData)}

Answer the user's question based ONLY on this dataset. Be concise.

Question:
${question}
`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    const dataRes = await res.json();

    if (!dataRes?.candidates?.length) {
      console.error("❌ No candidates in Gemini response:", dataRes);
      throw new Error("Gemini returned no candidates");
    }

    const text = dataRes.candidates[0].content.parts
      .map((p) => p.text)
      .join("");

    console.log("✅ ASK AI RESPONSE:", text);

    return text;

  } catch (error) {
    console.error("❌ GEMINI ASK ERROR:", error);
    throw new Error("AI question failed");
  }
};