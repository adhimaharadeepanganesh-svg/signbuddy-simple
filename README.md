
# SignBuddy 🤟

### An AI-Powered Sign Language Learning and Communication Support Web App

**SignBuddy** is a mobile-friendly web application that helps people learn sign language and supports communication in everyday situations using Google Gemini AI.

🌐 **Live Demo:** https://signbuddy-simple-6srn-378k01gyh-adhi-87ed.vercel.app

---

## 📌 The Problem

Deaf and hard-of-hearing people can face communication barriers in everyday situations because accessible sign-language learning resources and communication support are not always available.

Situations involving school, hospitals, workplaces, and travel can become challenging when people do not know sign language.

Learning sign language can also be difficult without accessible learning tools and reliable reference materials.

## 💡 The Solution

SignBuddy is an AI-powered web application designed to make sign-language learning and everyday communication support more accessible.

It uses Google Gemini AI to provide sign-language explanations and process uploaded sign images.

The website works in a mobile browser without requiring users to install a separate application.

SignBuddy aims to make sign-language learning easier through simple explanations, ready-made phrases, accessible design, and AI-assisted features.

---

## ✨ Features

### 1. Learn

- Enter a word or sentence.
- Get AI-generated sign-language explanations.
- View step-by-step instructions.
- Receive memory tips to support learning.
- Choose a sign-language option and communication area.

### 2. Alphabet

- Explore alphabet signs from A to Z.
- Learn individual letters.
- Use the reference database for learning.

### 3. Numbers

- Explore number signs.
- Practise number vocabulary.

### 4. Quiz

- Test sign-language vocabulary knowledge.
- Practise previously learned signs.
- Improve learning through interactive questions.

### 5. Phrases

Ready-made phrases for different situations:

- Everyday
- School
- Hospital
- Work
- Travel

Features include:

- Large, readable text.
- Quick access to useful phrases.
- Browser-based text-to-speech.
- Support for English, Hindi, Tamil, and Telugu voice options where available.

### 6. Camera

- Upload a photo containing a sign.
- Send the image to the AI backend.
- Receive an AI-generated interpretation.
- Experimental video recognition, depending on backend and model support.

**Note:** Camera-based recognition is experimental. It should not be considered a certified sign-language recognition system.

### 7. Area Selection

Users can select a communication area:

- Everyday
- School
- Hospital
- Work
- Travel

The selected area helps provide more relevant AI responses.

### 8. Accessibility

- Mobile-friendly interface.
- Large and readable text.
- Text-size controls.
- High-contrast mode.
- Simple navigation.
- Browser-based speech support.

### 9. Progress Tracking

- Track learning activity.
- Save progress using browser LocalStorage.
- Continue practising on the same browser.

---

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js Serverless Function |
| AI Integration | Google Gemini API |
| AI Input | Text and image input |
| Voice | Web Speech API |
| Data Storage | JSON reference database |
| Progress Tracking | Browser LocalStorage |
| Hosting | Vercel |
| Code Repository | GitHub |

---

## ⚙️ How It Works

SignBuddy follows a frontend-to-backend-to-AI architecture.

1. The user enters text, selects a phrase, or uploads a sign image.
2. The frontend sends a JSON request to `/api/ask`.
3. The Vercel serverless function receives the request.
4. The backend validates the request and adds the secret Gemini API key.
5. The backend communicates with the Google Gemini API.
6. Gemini processes the request and generates a response.
7. The backend sends the result to the frontend.
8. The website displays the response to the user.

### System Architecture

```text
       USER
         |
         v
  SIGNBUDDY WEBSITE
   HTML + CSS + JS
         |
         v
    /api/ask
         |
         v
  VERCEL SERVERLESS
      FUNCTION
         |
         v
   GOOGLE GEMINI API
         |
         v
   AI-GENERATED
      RESPONSE
         |
         v
  SIGNBUDDY WEBSITE
         |
         v
        USER
```

---

## 📁 Project Structure

```text
signbuddy-simple/
│
├── index.html
│
├── signs.json
│
├── package.json
│
├── README.md
│
└── api/
    └── ask.js
```

### File Description

| File | Description |
|---|---|
| `index.html` | Main website containing HTML, CSS, and frontend JavaScript |
| `signs.json` | Sign-language reference database |
| `package.json` | Node.js project configuration |
| `README.md` | Project documentation |
| `api/ask.js` | Backend serverless function that communicates with Gemini |

---

## 🔌 Backend API

SignBuddy uses a Vercel serverless API endpoint:

```text
/api/ask
```

The frontend communicates with this endpoint using HTTP POST requests with JSON data.

### Supported API Modes

| Mode | Description |
|---|---|
| `text_to_sign` | Generates sign-language explanations from text |
| `sign_to_text` | Processes sign-language images or videos |
| `translate` | Generates translated text |

### Example: Text-to-Sign Request

```json
{
  "mode": "text_to_sign",
  "text": "HELLO",
  "lang": "ASL",
  "domain": "Everyday"
}
```

### Example: Sign-to-Text Request

```json
{
  "mode": "sign_to_text",
  "image": "BASE64_IMAGE_DATA",
  "lang": "ASL",
  "domain": "Everyday"
}
```

### Example: Translation Request

```json
{
  "mode": "translate",
  "text": "Hello, how are you?",
  "target": "Tamil",
  "lang": "ASL",
  "domain": "Everyday"
}
```

Every API request must include a valid `mode`.

The backend validates incoming requests and returns the AI response to the frontend.

---

## 📚 Sign Language Reference Database

SignBuddy uses a JSON reference database called `signs.json`.

It stores sign-language information in a structured format.

### Example Entry

```json
{
  "sign": "HELLO",
  "cat": "word",
  "lang": "ASL",
  "how": "Your sign description"
}
```

The reference database can contain:

- Alphabet letters.
- Numbers.
- Common words.
- Everyday phrases.
- School vocabulary.
- Hospital vocabulary.
- Work vocabulary.
- Travel vocabulary.

### Database Accuracy

- Sign descriptions should be checked against reliable references.
- Qualified Deaf sign-language educators should review the descriptions.
- ASL and ISL must be maintained as separate languages.
- AI-generated descriptions should not automatically be treated as verified dictionary entries.

**Current database status:** The supplied reference database contains ASL entries. Verified ISL reference entries still need to be added before claiming complete ISL dictionary support.

---

## 🚀 Setup and Installation

### Requirements

Before running the project, make sure you have:

- A GitHub account.
- A Vercel account.
- A Google AI Studio account.
- A Google Gemini API key.
- A modern web browser.
- Node.js 18 or later for local development tools.

### Step 1: Get a Gemini API Key

Visit:

https://aistudio.google.com/api-keys

1. Sign in to Google AI Studio.
2. Create an API key.
3. Copy the key.
4. Keep it private.

### Step 2: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### Step 3: Open the Project Folder

```bash
cd signbuddy-simple
```

### Step 4: Check package.json

The project configuration should look like this:

```json
{
  "name": "signbuddy",
  "version": "2.0.0",
  "private": true,
  "description": "SignBuddy - AI-assisted sign language learning",
  "engines": {
    "node": ">=18"
  }
}
```

A `start` script is not required for the Vercel serverless deployment.

---

## 🌐 Deployment on Vercel

SignBuddy is hosted using Vercel.

### Step 1: Upload the Project to GitHub

1. Create a GitHub repository.
2. Upload all project files.
3. Check that `index.html` is in the root directory.
4. Check that `api/ask.js` is inside the `api` folder.
5. Commit and push your changes.

### Step 2: Import the Repository into Vercel

1. Visit https://vercel.com/
2. Sign in to your Vercel account.
3. Select **Add New Project**.
4. Import your SignBuddy GitHub repository.
5. Confirm the project root directory.
6. Deploy the project.

Vercel automatically detects the `api` directory and deploys `api/ask.js` as a serverless function.

### Step 3: Configure Environment Variables

Open:

**Vercel Dashboard → Your Project → Settings → Environment Variables**

Add the following variables:

| Key | Value |
|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key |
| `GEMINI_MODEL` | An available Gemini model name (optional) |

The backend should use its configured default model when `GEMINI_MODEL` is not provided.

### Step 4: Redeploy

After adding environment variables:

1. Save the configuration.
2. Open the Deployments section.
3. Redeploy the latest deployment.

### Step 5: Open SignBuddy

Visit your Vercel deployment URL.

Live Demo:

https://signbuddy-simple.vercel.app/

---

## 🔐 Security and Privacy

SignBuddy follows basic security practices:

- The Gemini API key is stored in Vercel environment variables.
- The API key is accessed by the backend only.
- The API key must never be included in frontend JavaScript.
- The API key must never be committed to GitHub.
- Camera access should be requested only when the user chooses to use it.
- Uploaded images and videos should be handled securely.
- Avoid storing camera recordings without clear user consent.
- Do not log API keys or unnecessary personal information.

---

## 🧪 Testing Checklist

The following features should be tested after deployment.

- [ ] Website loads successfully.
- [ ] Website works on mobile browsers.
- [ ] Learn feature accepts text.
- [ ] Alphabet section displays correctly.
- [ ] Numbers section displays correctly.
- [ ] Quiz works correctly.
- [ ] Phrases display properly.
- [ ] Text-to-speech works where supported.
- [ ] Area selection works.
- [ ] Camera permission works.
- [ ] Photo upload works.
- [ ] Video recognition works if supported.
- [ ] Progress is saved in LocalStorage.
- [ ] API requests contain valid modes.
- [ ] Gemini API responds correctly.
- [ ] Error messages are displayed correctly.

---

## 🐛 Common Problems and Solutions

### 1. Unknown Mode Received: Missing

**Possible causes:**

- The frontend request does not contain a `mode`.
- An older frontend version is deployed.
- The backend is not receiving the expected JSON body.

**Solutions:**

1. Check the `call()` function in `index.html`.
2. Confirm that every API request includes a valid mode.
3. Check the API endpoint `/api/ask`.
4. Verify the location of `api/ask.js`.
5. Deploy the latest code to Vercel.
6. Check Vercel function logs.

### 2. Gemini API Error

**Possible causes:**

- Missing API key.
- Invalid API key.
- Unsupported model name.
- API quota or access issue.

**Solutions:**

1. Check the `GEMINI_API_KEY` environment variable.
2. Verify that the configured model is available.
3. Check Google AI Studio API access.
4. Review Vercel function logs.

### 3. Camera Not Working

**Solutions:**

1. Allow camera permission in the browser.
2. Use a supported browser.
3. Open the website through HTTPS.
4. Check whether another application is using the camera.

### 4. Website Changes Are Not Appearing

**Solutions:**

1. Save all updated files.
2. Push the latest code to GitHub.
3. Confirm the correct branch is deployed.
4. Check the Vercel deployment status.
5. Refresh the website.

---

## ⚠️ Limitations

- AI-generated answers may contain mistakes.
- SignBuddy is a learning aid, not a certified sign-language interpreter.
- ASL and ISL are different languages.
- The current reference database contains ASL entries only.
- A single photo may not capture all the information needed to identify a sign.
- Signs involving movement, facial expressions, and body position may require video and more advanced recognition.
- Camera-based recognition is experimental.
- Text translation does not guarantee grammatically correct sign-language translation.
- Browser speech depends on available device voices.
- Sign descriptions should be reviewed by qualified Deaf sign-language educators.

**Medical and Emergency Disclaimer:** SignBuddy is not a replacement for a qualified human interpreter in medical, emergency, legal, or other high-stakes situations.

---

## 🔮 Future Scope

Planned improvements and possible future features:

- Verified Indian Sign Language (ISL) reference database.
- Expanded alphabet and number learning resources.
- More interactive quizzes.
- Short-video sign recognition.
- Improved real-time sign recognition.
- Learning progress and achievements.
- Improved Hindi, Tamil, and Telugu voice support.
- More regional sign-language resources.
- Verified sign knowledge base.
- Multimodal Retrieval-Augmented Generation (RAG).
- Improved accessibility and user experience.
- Review and validation by Deaf sign-language educators.

---

## 👨‍💻 Author

**G ADHI MAHARA DEEPAN**

Internship Project

**Project:** SignBuddy – AI-Powered Sign Language Learning and Communication Support Web App

---

## 🙏 Acknowledgements

- **Google Gemini** – AI integration.
- **Vercel** – Hosting and serverless functions.
- **GitHub** – Source code management.
- **Web Speech API** – Browser-based speech functionality.
- Deaf communities and sign-language educators – Guidance and learning resources.

---

## 📄 License

Choose and add an appropriate open-source license before distributing this project publicly. Until a license is added, do not assume that others have permission to reuse or redistribute the project.

---

<p align="center">

### 🤟 SignBuddy

**Making Sign Language Learning More Accessible**

🌐 Live Demo: https://signbuddy-simple-6srn-378k01gyh-adhi-87ed.vercel.app

</p>
