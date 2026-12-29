
const KB = require("../signs.json");

const LANGS = ["ASL", "ISL"];
const SPEAK = ["English", "Hindi", "Tamil", "Telugu"];
const AREAS = ["Everyday", "School", "Hospital", "Work", "Travel"];
const VIDEO_TYPES = ["video/webm", "video/mp4"];

const norm = (value) =>
  String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Find matching reference signs in signs.json.
function retrieve(text, lang) {
  const rows = KB.filter(
    (item) => item.lang === lang
  );

  const words = norm(text).split(" ").filter(Boolean);
  const grams = new Set(words);

  for (const n of [2, 3]) {
    for (let i = 0; i + n <= words.length; i++) {
      grams.add(words.slice(i, i + n).join(" "));
    }
  }

  const hits = rows.filter(
    (item) =>
      grams.has(norm(item.sign)) &&
      (norm(item.sign).length > 1 || words.length === 1)
  );

  if (hits.length < 4) {
    const importantWords = new Set(
      words.filter((word) => word.length > 3)
    );

    rows
      .filter((item) => !hits.includes(item))
      .map((item) => ({
        item,
        score: norm(item.how)
          .split(" ")
          .filter((word) => importantWords.has(word)).length
      }))
      .filter((result) => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .forEach((result) => hits.push(result.item));
  }

  return hits.slice(0, 12);
}

// Connect to Gemini.
async function gemini(key, parts) {
  const model =
    process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts
          }
        ]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      "Gemini API error: " +
      (data.error?.message || response.status)
    );
  }

  const answer = (data.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("");

  if (!answer) {
    throw new Error("Gemini returned an empty answer.");
  }

  return answer;
}

// Main Vercel API handler.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed."
    });
  }

  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is missing in Vercel environment variables."
    });
  }

  const body = req.body || {};

  const mode = String(body.mode || "").trim();
  const lang = LANGS.includes(body.lang) ? body.lang : "ISL";
  const area = AREAS.includes(body.domain)
    ? body.domain
    : "Everyday";

  const langName =
    lang === "ISL"
      ? "Indian Sign Language (ISL)"
      : "American Sign Language (ASL)";

  const base =
    "You are a helpful sign-language learning assistant. " +
    "Use simple English and short sentences. " +
    "The selected sign language is " + langName + ". " +
    "The topic is " + area + ". " +
    "Do not present unverified sign descriptions as facts. ";

  try {

    // =====================================
    // FEATURE 1: TEXT TO SIGN
    // =====================================

    if (mode === "text_to_sign") {
      const text = String(body.text || "").trim();

      if (!text || text.length > 500) {
        return res.status(400).json({
          error: "Please enter between 1 and 500 characters."
        });
      }

      const refs = retrieve(text, lang);

      const referenceText = refs.length
        ? refs.map(
            (item) => "- " + item.sign + ": " + item.how
          ).join("\n")
        : "No reference entries available.";

      const prompt =
        base +
        "\nExplain how to express this text in sign language:\n" +
        text +
        "\n\nReference entries from the local database:\n" +
        referenceText +
        "\n\nInstructions:\n" +
        "1. Break the sentence into useful words or signs.\n" +
        "2. For reference entries, reproduce the description accurately and mark [REFERENCE].\n" +
        "3. For other words, mark descriptions [AI SUGGESTION - VERIFY WITH A TEACHER].\n" +
        "4. Do not invent reference entries.\n" +
        "5. Explain when a word does not have a known reference sign.\n" +
        "6. End with a short encouraging sentence.\n";

      const answer = await gemini(key, [
        { text: prompt }
      ]);

      return res.status(200).json({
        success: true,
        mode,
        lang,
        answer,
        verified: refs.map((item) => item.sign)
      });
    }

    // =====================================
    // FEATURE 2: SIGN TO TEXT
    // =====================================

    if (mode === "sign_to_text") {
      const parts = [];
      let mediaType = "photo";

      if (body.video) {
        const mime = String(body.vmime || "")
          .split(";")[0]
          .trim();

        if (!VIDEO_TYPES.includes(mime)) {
          return res.status(400).json({
            error: "Unsupported video format. Use MP4 or WebM."
          });
        }

        if (String(body.video).length > 3500000) {
          return res.status(413).json({
            error: "Video is too large. Please record a shorter clip."
          });
        }

        parts.push({
          inline_data: {
            mime_type: mime,
            data: body.video
          }
        });

        mediaType = "short video";

      } else if (body.image) {
        if (String(body.image).length > 3000000) {
          return res.status(413).json({
            error: "Image is too large."
          });
        }

        parts.push({
          inline_data: {
            mime_type: "image/jpeg",
            data: body.image
          }
        });

      } else {
        return res.status(400).json({
          error: "Please provide a photo or video."
        });
      }

      const vocabulary = KB
        .filter((item) => item.lang === lang)
        .map((item) => item.sign)
        .join(", ");

      parts.unshift({
        text:
          base +
          "\nThe uploaded " + mediaType +
          " may show a person making a sign.\n" +
          "Identify the sign only if the visual evidence is sufficient.\n" +
          "Describe visible hand shape and movement when possible.\n" +
          "Give an honest confidence estimate, not a fabricated percentage.\n" +
          "Known reference vocabulary: " +
          (vocabulary || "No reference vocabulary available.") +
          "\nIf unclear, say you cannot identify it reliably. " +
          "Do not guess."
      });

      const answer = await gemini(key, parts);

      return res.status(200).json({
        success: true,
        mode,
        lang,
        answer
      });
    }

    // =====================================
    // FEATURE 3: TEXT TRANSLATION
    // =====================================

    if (mode === "translate") {
      const text = String(body.text || "").trim();
      const target = body.target;

      if (!text || text.length > 1200) {
        return res.status(400).json({
          error: "Please enter between 1 and 1200 characters."
        });
      }

      if (!SPEAK.includes(target)) {
        return res.status(400).json({
          error: "Unsupported target language."
        });
      }

      const answer = await gemini(key, [
        {
          text:
            "Translate the following text into " +
            target +
            ". Return only the translation. " +
            "Preserve its original meaning:\n\n" +
            text
        }
      ]);

      return res.status(200).json({
        success: true,
        mode,
        answer: answer.trim()
      });
    }

    // =====================================
    // UNKNOWN MODE
    // =====================================

    return res.status(400).json({
      success: false,
      error: "Unknown mode received: " +
        (mode || "missing") +
        ". Allowed modes: text_to_sign, sign_to_text, translate."
    });

  } catch (error) {
    console.error("SignBuddy API error:", error);

    return res.status(502).json({
      success: false,
      error: String(error.message || "Server error").slice(0, 300)
    });
  }
};
