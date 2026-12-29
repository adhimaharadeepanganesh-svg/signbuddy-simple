
const KB = require("../signs.json");

const LANGS = ["ASL", "ISL"];
const SPEAK = ["English", "Hindi", "Tamil", "Telugu"];
const AREAS = ["Everyday", "School", "Hospital", "Work", "Travel"];

const ALLOWED_MODES = [
  "text_to_sign",
  "sign_to_text",
  "translate"
];

function getBody(req) {
  let body = req.body;

  // Vercel may provide the body as a JSON string.
  if (typeof body === "string") {
    body = JSON.parse(body);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }

  return body;
}

function retrieve(text, lang) {
  const rows = KB.filter(row => row.lang === lang);

  const words = String(text)
    .toUpperCase()
    .replace(/[^A-Z0-9' ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const terms = new Set(words);

  for (const n of [2, 3]) {
    for (let i = 0; i + n <= words.length; i++) {
      terms.add(words.slice(i, i + n).join(" "));
    }
  }

  return rows
    .filter(row => terms.has(row.sign))
    .slice(0, 12);
}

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
        contents: [{ parts }]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      "Gemini API error " +
      response.status +
      ": " +
      (data.error?.message || "Unknown error")
    );
  }

  return (
    data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("") ||
    "No answer received. Please try again."
  );
}

module.exports = async function handler(req, res) {
  // Deployment check.
  if (req.method === "GET") {
    return res.status(200).json({
      success: true,
      message: "SignBuddy API is running.",
      version: "2.0"
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are supported."
    });
  }

  try {
    const body = getBody(req);

    // Log only the field names, never private data or API keys.
    console.log("SignBuddy request fields:", Object.keys(body));
    console.log("SignBuddy received mode:", body.mode || "MISSING");

    const mode = body.mode;

    if (!mode) {
      return res.status(400).json({
        success: false,
        error:
          "Mode is missing. Frontend must send one of: " +
          ALLOWED_MODES.join(", "),
        receivedFields: Object.keys(body)
      });
    }

    if (!ALLOWED_MODES.includes(mode)) {
      return res.status(400).json({
        success: false,
        error:
          "Unknown mode received: " +
          String(mode) +
          ". Allowed modes: " +
          ALLOWED_MODES.join(", ")
      });
    }

    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is missing in Vercel."
      });
    }

    const lang = LANGS.includes(body.lang)
      ? body.lang
      : "ASL";

    const area = AREAS.includes(body.domain)
      ? body.domain
      : "Everyday";

    const langName =
      lang === "ISL"
        ? "Indian Sign Language (ISL)"
        : "American Sign Language (ASL)";

    const base =
      "You are a careful sign-language learning assistant. " +
      "Use simple English and short sentences. " +
      "Selected sign language: " + langName + ". " +
      "Topic: " + area + ". " +
      "Never invent verified signs. ";

    // --------------------------------
    // TEXT TO SIGN
    // --------------------------------

    if (mode === "text_to_sign") {
      const text = String(body.text || "").trim();

      if (!text || text.length > 500) {
        return res.status(400).json({
          error: "Enter between 1 and 500 characters."
        });
      }

      const refs = retrieve(text, lang);

      const referenceText = refs.length
        ? refs.map(row =>
            "- " + row.sign + ": " + row.how
          ).join("\n")
        : "(No matching reference signs.)";

      const answer = await gemini(key, [{
        text:
          base +
          "Explain the signs for the user's text. " +
          "For each word, give a simple explanation and memory tip. " +
          "Copy reference descriptions exactly and mark them [REFERENCE]. " +
          "Mark all other suggestions [AI SUGGESTION - CHECK WITH A TEACHER]. " +
          (lang === "ISL"
            ? "Do not describe ASL signs as ISL signs. " +
              "Our current reference data may not contain verified ISL entries. " +
              "Tell the learner to check with an ISL teacher or authoritative ISL resource. "
            : "") +
          "\n<reference>\n" +
          referenceText +
          "\n</reference>\n<user_text>\n" +
          text +
          "\n</user_text>"
      }]);

      return res.status(200).json({
        success: true,
        mode,
        answer,
        verified: refs.map(row => row.sign)
      });
    }

    // --------------------------------
    // SIGN TO TEXT
    // --------------------------------

    if (mode === "sign_to_text") {
      const parts = [];
      let mediaDescription;

      if (body.video) {
        const mime = String(body.vmime || "")
          .split(";")[0];

        if (mime !== "video/webm" && mime !== "video/mp4") {
          return res.status(400).json({
            error: "Unsupported video format."
          });
        }

        if (String(body.video).length > 3500000) {
          return res.status(400).json({
            error: "Video is too large. Record a shorter video."
          });
        }

        parts.push({
          inline_data: {
            mime_type: mime,
            data: body.video
          }
        });

        mediaDescription = "short video";
      } else {
        if (
          !body.image ||
          String(body.image).length > 3000000
        ) {
          return res.status(400).json({
            error: "Photo is missing or too large."
          });
        }

        parts.push({
          inline_data: {
            mime_type: "image/jpeg",
            data: body.image
          }
        });

        mediaDescription = "photo";
      }

      const vocabulary = KB
        .filter(row => row.lang === lang)
        .map(row => row.sign)
        .join(", ");

      parts.unshift({
        text:
          base +
          "Examine this " + mediaDescription + ". " +
          "Identify a sign only when there is enough visual evidence. " +
          "Explain visible hand shape and movement. " +
          "Known vocabulary: " + (vocabulary || "none") + ". " +
          "If the sign is unclear, hidden, or blurry, say you are not sure. " +
          "Do not invent a confidence percentage."
      });

      const answer = await gemini(key, parts);

      return res.status(200).json({
        success: true,
        mode,
        answer
      });
    }

    // --------------------------------
    // TRANSLATE
    // --------------------------------

    if (mode === "translate") {
      const text = String(body.text || "").trim();
      const target = body.target;

      if (!text || text.length > 1200) {
        return res.status(400).json({
          error: "Enter text between 1 and 1200 characters."
        });
      }

      if (!SPEAK.includes(target)) {
        return res.status(400).json({
          error: "Choose a supported translation language."
        });
      }

      const answer = await gemini(key, [{
        text:
          "Translate the following text into " +
          target +
          ". Return only the translation.\n" +
          "<user_text>" +
          text +
          "</user_text>"
      }]);

      return res.status(200).json({
        success: true,
        mode,
        answer: answer.trim()
      });
    }

  } catch (error) {
    console.error("SignBuddy error:", error);

    return res.status(500).json({
      success: false,
      error: String(error.message || error).slice(0, 300)
    });
  }
};
