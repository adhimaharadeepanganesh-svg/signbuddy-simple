# SignBuddy

An AI-powered web app that helps Deaf and mute people learn and use sign language.

**Live demo:** https://signbuddy-simple.vercel.app/

## The Problem
Deaf and mute people often struggle to communicate because simple, real-time sign-language help is hard to find. Learning tools are limited, and everyday situations such as school, hospital and travel can be difficult.

## The Solution
SignBuddy is a mobile-friendly website that uses Google Gemini AI to teach sign language and support everyday communication. It runs in any phone browser with no app install.

## Features
- **Learn:** type a word or sentence and get step-by-step sign instructions with memory tips.
- **Phrases:** tap ready-made phrases for Everyday, School, Hospital, Work and Travel. They show in large text and are spoken aloud, which helps mute users communicate.
- **Camera:** take a photo of a sign and the AI reads it.
- **Area selection:** the AI adapts its answers to the area you choose.
- **Accessibility:** large text, text size buttons and a high-contrast mode.

## Tech Stack
| Part | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js serverless function (Vercel) |
| AI | Google Gemini API (text and image input) |
| Voice | Browser speech feature (Web Speech API) |
| Hosting | Vercel |
| Code storage | GitHub |

## How It Works
1. The user types text or takes a photo in the web page.
2. The page sends the request to a serverless function at `/api/ask`.
3. The function adds the secret API key, which stays on the server, and calls Gemini.
4. Gemini's answer returns to the page and is displayed.

## Project Structure
```
signbuddy-simple/
├── index.html     # The web page (user interface)
├── api/
│   └── ask.js     # Server function that calls Gemini
├── package.json   # Project info
└── README.md      # This file
```

## Setup and Deployment
1. Get a Gemini API key at https://aistudio.google.com/apikey
2. Fork or clone this repository.
3. Import the repository into Vercel (https://vercel.com).
4. In Vercel, open **Settings > Environment Variables** and add:

| Key | Value |
|---|---|
| `GEMINI_API_KEY` | your Gemini API key |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` (optional, this is the default) |

5. Click **Deploy**, then open the link Vercel gives you.

Never put your API key in the code or commit it to GitHub.

## Limitations
- AI can make mistakes. SignBuddy is a learning aid, not a certified interpreter.
- It is not for medical or emergency use without a human interpreter.
- Reading a sign from one photo works best for letters and simple signs. Signs with movement need video.
- Sign descriptions should be checked by a Deaf teacher before wide use.

## Future Scope
- Alphabet, numbers and quiz pages
- Short video sign recognition
- Progress tracking
- Indian Sign Language support
- Voice in Hindi, Tamil and Telugu
- A verified sign knowledge base (Multi-Modal RAG)

## Author
G ADHI MAHARA DEEPAN, Internship Project

## Acknowledgements
Built with Google Gemini and Vercel.
