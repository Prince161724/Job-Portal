# Mock Interview Module — Complete Project Explanation

**Project:** Full-Stack Job Portal &nbsp;|&nbsp; **Module:** Mock Interview / AI Practice with Proctoring
**Stack:** React + Node.js + Express + MongoDB

---

## 📑 Contents
1. What is the Mock Interview Module?
2. Why we built it (Problem & Solution)
3. Technology Stack
4. Architecture Overview
5. Complete User Flow (Step-by-Step)
6. Frontend — Pages & Components
7. Backend — Routes, Controller & Models
8. Database Schema (MongoDB)
9. Proctoring System (Anti-Cheating)
10. Scoring & Feedback Logic
11. API Endpoints Summary Table
12. Possible Viva Questions & Answers
13. One-Line Summary You Can Memorise

---

## 1. What is the Mock Interview Module?

The Mock Interview Module is a feature inside the Job Portal that lets a registered user **practice job interviews online** in a safe, exam-like environment. The user picks a topic (JavaScript, React, Node.js, HR, etc.), chooses a difficulty (Easy / Medium / Hard), selects how many questions (3 to 20), and the system runs a timed interview session during which a **proctoring engine** watches the candidate using camera, microphone, and tab-focus detection to prevent cheating. After submission the user gets a **score, quality rating, sample answers, and detailed feedback**.

### Key features in one glance
- 📚 Multi-category question bank (JavaScript, React, Node.js, HR, etc.)
- 🎯 Three difficulty levels — Easy, Medium, Hard
- ⏱️ Live countdown timer (default 10 minutes per session)
- 📷 Face detection using `face-api.js` (warns if face not visible)
- 🎙️ Microphone noise / voice detection using Web Audio API
- 👀 Tab-switch detection using the Page Visibility API
- ⚠️ 3-strike warning system → automatic termination on the 3rd strike
- 📊 Auto-scoring (out of 100) and quality rating (Excellent / Good / Average / Poor)
- 📝 Detailed feedback per question + downloadable text report
- 📈 Per-user progress tracking (total interviews, average score, last attempt)

---

## 2. Why we built it — Problem & Solution

### Problem
- Freshers feel **unprepared** when facing real technical / HR interviews.
- Online practice sites usually **do not stop cheating** — a candidate can google answers, switch tabs, or get help from someone next to them.
- There is no place to get a **realistic, timed, proctored mock interview** integrated with a job portal.

### Solution
We built an **integrated mock-interview engine** in the same job portal. It gives a real exam feel using webcam + microphone + tab-tracking proctoring, scores the answers automatically, and stores the user's progress over time so they can see improvement.

---

## 3. Technology Stack

| Layer | Technologies / Libraries | Purpose |
|---|---|---|
| Frontend | React 18, React Router DOM, Axios, Tailwind CSS, SweetAlert2, react-icons | UI, routing, HTTP calls, modals, icons |
| Proctoring | face-api.js, Web Audio API (AudioContext + AnalyserNode), Page Visibility API, MediaDevices.getUserMedia | Detect face, detect noise/voice, detect tab switching, capture camera + mic |
| Backend | Node.js, Express.js, express-validator | REST API server & input validation |
| Database | MongoDB with Mongoose ODM | Storing questions, sessions, answers, progress |
| Auth | JWT-based authentication (cookies, `withCredentials: true`) | Only logged-in users can start an interview |

---

## 4. Architecture Overview

```
┌─────────────────────────────┐         ┌──────────────────────────────────┐
│   React Frontend (Client)   │  HTTP   │      Express Backend (Server)    │
│                             │ ──────► │                                  │
│  /mock-interview            │         │   /api/v1/interviews/categories  │
│  /mock-interview/choose/:c  │ ◄────── │   /api/v1/interviews/start       │
│  /mock-interview/practice/  │  JSON   │   /api/v1/interviews/submit      │
│  /mock-interview/results/   │         │   /api/v1/interviews/:id/results │
└──────────┬──────────────────┘         └──────────────┬───────────────────┘
           │                                           │
           │ Camera / Mic stream stays on              │ Mongoose models
           │ in browser (NOT sent to server)           ▼
           ▼                                ┌──────────────────────────┐
   face-api.js + Web Audio API              │   MongoDB (Atlas/local)  │
   detects cheating locally and             │   Collections:           │
   raises warnings via SweetAlert2          │   - interviewquestions   │
                                            │   - interviewsessions    │
                                            │   - useranswers          │
                                            │   - interviewprogress    │
                                            └──────────────────────────┘
```

> **Important point for the viva:** the camera/mic stream is processed **only inside the browser** — we never upload video or audio to the server. This protects the user's privacy and keeps server load low. Only the warning *count* and the user's typed answers reach the backend.

---

## 5. Complete User Flow (Step-by-Step)

**Step 1 — Login.** User logs in with email + password (JWT cookie issued by the auth module).

**Step 2 — Open Mock Interview Dashboard** (`/mock-interview`). React page `InterviewDashboard.jsx` calls `GET /api/v1/interviews/categories` and shows category cards (JavaScript, React, Node.js, HR, etc.).

**Step 3 — Choose Category & Difficulty** (`/mock-interview/choose/:category`). `ChooseCategory.jsx` lets the user pick Easy / Medium / Hard and a slider for 3–20 questions. On clicking *Start Interview* it calls `POST /api/v1/interviews/start`.

**Step 4 — Server creates session.** `InterviewController.startInterview` first looks for matching questions in MongoDB. If none exist it falls back to a built-in `QUESTION_BANK` object, saves those into the DB, then creates a new `InterviewSession` document with status `InProgress` and returns the `sessionId` + the questions.

**Step 5 — Practice Page Loads & Proctoring Starts** (`/mock-interview/practice/:sessionId`). `PracticeInterview.jsx` mounts and runs `startProctoring()`:
1. Loads face-api.js TinyFaceDetector + 68-Landmark models from CDN.
2. Asks for camera+mic via `navigator.mediaDevices.getUserMedia`.
3. Starts a face-detection interval every 3 seconds.
4. Starts a Web Audio AnalyserNode that samples microphone RMS every 100 ms.
5. Starts a Tab-Visibility listener.
6. A 10-minute countdown timer begins.

**Step 6 — User Answers Each Question.** The user types into `AnswerInput.jsx` (textarea, ≥50 chars recommended). Navigation buttons let them move Previous/Next. While typing, the proctor keeps watching. On any suspicious event a SweetAlert popup appears: "Warning 1 of 3", etc.

**Step 7 — Submit (or auto-submit on timer expiry).** `handleSubmit()` calls `POST /api/v1/interviews/submit` with `sessionId` and an array of `{questionId, userAnswer, timeSpent}`.

**Step 8 — Server scores answers.** `submitAnswers` loops through every answer, gives a 0–20 score based on length, saves a `UserAnswer` document for each, updates the session to status `Completed` with the final % score, and updates `InterviewProgress` (running average across all interviews).

**Step 9 — Results Page** (`/mock-interview/results/:sessionId`). `InterviewResults.jsx` calls `GET /api/v1/interviews/:sessionId/results` and shows: circular score widget, performance label, per-question `FeedbackCard`s with the user's answer + sample answer + feedback, and a "Download Report" button which saves a `.txt` file.

---

## 6. Frontend — Pages & Components

### 6.1 Pages (in `src/pages/MockInterview/`)

| File | Route | Responsibility |
|---|---|---|
| `InterviewDashboard.jsx` | `/mock-interview` | Landing page. Fetches categories from API, shows cards, "How it Works", and Tips. |
| `ChooseCategory.jsx` | `/mock-interview/choose/:category` | Lets user pick Easy/Medium/Hard and number of questions (3–20). Calls `/start`. |
| `PracticeInterview.jsx` | `/mock-interview/practice/:sessionId` | The actual exam screen — questions, answer textbox, timer, floating proctoring video, warnings. |
| `InterviewResults.jsx` | `/mock-interview/results/:sessionId` | Final score circle, sample answers, feedback per question, download report. |

### 6.2 Reusable Components (in `src/components/MockInterview/`)

| Component | Job |
|---|---|
| `CategoryCard.jsx` | Pretty gradient card for one category — icon, name, question count, click-to-open. |
| `Timer.jsx` | Counts down from *duration* seconds and calls `onTimeUp` at zero. Has a progress bar. |
| `QuestionCard.jsx` | Shows the current question, its number ("3 of 5") and a coloured difficulty badge. |
| `AnswerInput.jsx` | Textarea + live character counter; warns if under 50 characters. |
| `ScoreDisplay.jsx` | Big circular SVG showing the final % score, performance label, total questions answered. |
| `FeedbackCard.jsx` | For each question: question, your answer, sample answer, feedback, score/20. |

---

## 7. Backend — Routes, Controller & Models

### 7.1 Router — `Router/InterviewRouter.js`
Registers seven endpoints under prefix `/api/v1/interviews`. Three are public, the rest require `authenticateUser` middleware (JWT check). Validation is done through `express-validator` rules in `Validation/InterviewDataRules.js`.

```js
router.get  ("/api/v1/interviews/categories",          getCategories);          // public
router.get  ("/api/v1/interviews/questions",           getQuestionsByCategory); // public
router.post ("/api/v1/interviews/start",               authenticateUser, ..., startInterview);
router.get  ("/api/v1/interviews/:sessionId/questions",authenticateUser, getQuestions);
router.post ("/api/v1/interviews/submit",              authenticateUser, ..., submitAnswers);
router.get  ("/api/v1/interviews/:sessionId/results",  authenticateUser, getResults);
router.get  ("/api/v1/interviews/progress",            authenticateUser, getUserProgress);
router.post ("/api/v1/interviews/questions/add",       authenticateUser, ..., addQuestion);
```

### 7.2 Controller — `Controller/InterviewController.js`

| Function | What it does |
|---|---|
| `getCategories` | Returns the static list of available categories with their question counts and target job roles. |
| `startInterview` | Looks for questions in DB; if none, picks shuffled questions from the in-memory `QUESTION_BANK`, saves them, and creates a new `InterviewSession` with status `InProgress`. |
| `getQuestions` | Loads a session by ID and returns its populated questions (without the sample answer). |
| `submitAnswers` | Loops over every submitted answer, scores it (length-based), creates a `UserAnswer` doc per question, marks the session `Completed`, and updates `InterviewProgress`. |
| `getResults` | Returns the session info plus all `UserAnswer` documents joined with the question text + sample answer. |
| `getUserProgress` | Returns the user's lifetime stats — total interviews taken, overall average score, last 5 sessions. |
| `addQuestion` | Admin-only: insert a new question into the bank. |

### 7.3 Built-in Question Bank (Fallback)
Inside the controller there is a JS object called `QUESTION_BANK` with categories (*default, JavaScript, React, Node.js, …*) and inside each, three difficulty arrays. If the database has no question for a chosen category+difficulty, the server pulls from this in-memory bank, **saves them into the DB on the fly**, and then proceeds. This guarantees the feature works even on a freshly seeded database.

---

## 8. Database Schema (MongoDB / Mongoose)

### 8.1 InterviewQuestion
```
{
  category   : String  // e.g. "JavaScript"
  jobRole    : String  // e.g. "Frontend Developer"
  difficulty : "Easy" | "Medium" | "Hard"
  question   : String
  sampleAnswer : String
  tips       : [String]
  keyPoints  : [String]
  estimatedTime : Number  // seconds, default 120
}
```

### 8.2 InterviewSession
```
{
  userId        : ObjectId(User)
  category      : String
  jobRole       : String
  difficulty    : "Easy" | "Medium" | "Hard"
  totalQuestions: Number  (default 5)
  duration      : Number  (default 600 sec = 10 min)
  status        : "InProgress" | "Completed" | "Abandoned"
  startedAt     : Date
  completedAt   : Date
  score         : Number  (0–100)
  answerQuality : "Excellent" | "Good" | "Average" | "Poor"
  questions     : [ObjectId(InterviewQuestion)]
}
```

### 8.3 UserAnswer
```
{
  sessionId     : ObjectId(InterviewSession)
  userId        : ObjectId(User)
  questionId    : ObjectId(InterviewQuestion)
  userAnswer    : String           // typed by candidate
  answerQuality : "Excellent" | "Good" | "Average" | "Poor"
  score         : Number  (0–20)
  timeSpent     : Number  (seconds)
  feedback      : String
  strengths     : [String]
  improvements  : [String]
}
```

### 8.4 InterviewProgress
```
{
  userId               : ObjectId(User)  // unique
  totalInterviews      : Number
  totalQuestions       : Number
  totalCorrectAnswers  : Number
  categoryProgress     : [{ category, attempts, bestScore, averageScore }]
  overallAverageScore  : Number
  strengths            : [String]
  areasToImprove       : [String]
  firstAttempted       : Date
  lastAttempted        : Date
}
```

---

## 9. Proctoring System (Anti-Cheating) — the most important part

All proctoring lives inside `PracticeInterview.jsx` in the `startProctoring()` function. There are three independent watchers, and a shared `triggerWarning()` function that increments a counter and ends the test on the 3rd strike.

### 9.1 Tab-Switching Detection — Page Visibility API
```js
document.addEventListener("visibilitychange", () => {
  if (document.hidden) triggerWarning("Do not switch tabs!");
});
```
If the user opens a new tab, minimises the window, or alt-tabs to another app, the browser fires `visibilitychange`. We catch it and record a strike.

### 9.2 Face Detection — face-api.js
```js
await Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/.../weights'),
  faceapi.nets.faceLandmark68Net.loadFromUri('https://cdn.jsdelivr.net/.../weights')
]);

setInterval(async () => {
  const detection = await faceapi.detectSingleFace(
    videoRef.current,
    new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
  );
  if (!detection) triggerWarning("Face not clearly visible or looking away.");
}, 3000);
```
- **TinyFaceDetector** = lightweight CNN that runs in the browser at ~30 FPS.
- We sample every 3 seconds (saves CPU).
- If `detectSingleFace` returns `null` → no face is in front of the camera → strike.

### 9.3 Voice / Noise Detection — Web Audio API
```js
const stream = await navigator.mediaDevices.getUserMedia({
  video: true,
  audio: { echoCancellation:false, noiseSuppression:false, autoGainControl:false }
});

const ctx = new AudioContext();
await ctx.resume();                                  // Chrome can leave it suspended
const analyser = ctx.createAnalyser();
ctx.createMediaStreamSource(stream).connect(analyser);
analyser.fftSize = 2048;

const buf = new Uint8Array(analyser.fftSize);
setInterval(() => {
  analyser.getByteTimeDomainData(buf);
  // RMS amplitude around the 128 silence midpoint
  let sumSq = 0;
  for (const v of buf) sumSq += (v-128) * (v-128);
  const rms = Math.sqrt(sumSq / buf.length);
  // rolling 2-sec window; if >25% of samples are loud => warn
}, 100);
```
**Why we disable `noiseSuppression` / `echoCancellation` / `autoGainControl`:** by default, the browser cleans up the audio so background voices and ambient sound disappear — exactly the opposite of what we need to catch cheating. We turn that off so voices from outside the room remain in the signal and can be detected.

**Why RMS on time-domain instead of frequency average:** RMS measures actual amplitude (loudness) of the waveform, which is the right way to detect voice. The earlier frequency-bin average diluted speech energy across all bins and missed real talking.

### 9.4 Three-Strike System
```js
const triggerWarning = (reason) => {
  setWarnings(prev => {
    const n = prev + 1;
    if (n >= 3) {
      Swal.fire("Interview Terminated", "Maximum cheating warnings exceeded.", "error")
          .then(() => navigate("/mock-interview"));
    } else {
      Swal.fire("Suspicious Activity!", `${reason} (Warning ${n} of 3)`, "warning");
    }
    return n;
  });
};
```
- **Strike 1 / Strike 2:** orange warning popup with the reason.
- **Strike 3:** red error popup → user is auto-redirected to the dashboard.

### 9.5 Cleanup on Unmount
`stopProctoring()` stops every camera/mic track, closes the AudioContext, clears both intervals (face-detection + audio-sampling), and removes the visibility listener. This avoids leaks if the user navigates away.

---

## 10. Scoring & Feedback Logic

We use a **simple, deterministic, length-based heuristic** on the server (no AI). Each answer is scored out of 20, and the final % is the sum divided by the maximum possible multiplied by 100.

| Answer length (chars) | Score / 20 | Quality |
|---|---|---|
| > 200 | 18 | Excellent |
| 101 – 200 | 15 | Good |
| 51 – 100 | 12 | Average |
| ≤ 50 | 8 | Poor |

```js
finalScore = Math.round( (totalScore / (answers.length * 20)) * 100 );
```

**Session quality** is mapped from the % score:

| Final score (%) | Quality label |
|---|---|
| ≥ 80 | Excellent |
| 60 – 79 | Good |
| 40 – 59 | Average |
| < 40 | Poor |

Feedback string: `Your answer shows ${quality.toLowerCase()} understanding. ${question.tips[0] || "Keep practicing!"}`

---

## 11. API Endpoints — Quick Reference

| Method | URL | Auth? | Purpose |
|---|---|---|---|
| GET | `/api/v1/interviews/categories` | No | List all interview categories |
| GET | `/api/v1/interviews/questions?category=…&difficulty=…` | No | List questions matching filter |
| POST | `/api/v1/interviews/start` | Yes | Start a new interview session, return questions + sessionId |
| GET | `/api/v1/interviews/:sessionId/questions` | Yes | Re-fetch questions of an existing session |
| POST | `/api/v1/interviews/submit` | Yes | Submit user answers; score & persist |
| GET | `/api/v1/interviews/:sessionId/results` | Yes | Get score + per-question feedback |
| GET | `/api/v1/interviews/progress` | Yes | User's lifetime mock-interview stats |
| POST | `/api/v1/interviews/questions/add` | Yes (admin) | Insert a new question into the bank |

---

## 12. Possible Viva Questions & Sample Answers

**Q1. Why did you build this Mock Interview module?**
Job seekers, especially freshers, are unprepared for live interviews. Existing practice sites cannot detect cheating. Inside our job portal we wanted a feature that simulates a real interview with a webcam-based proctoring system, so candidates get genuine practice before applying for real jobs listed on the same portal.

**Q2. Which technologies did you use and why?**
React (component-based UI, fast SPA navigation), Node.js + Express (lightweight REST API), MongoDB + Mongoose (flexible document schema for questions and sessions), face-api.js (open-source TensorFlow.js face detection that runs in the browser without a server), the Web Audio API (for noise/voice detection), and SweetAlert2 (clean modal warnings).

**Q3. How does the proctoring work without sending video to the server?**
The MediaStream from `getUserMedia` stays inside the browser. face-api.js processes frames directly on the `<video>` element, and the AudioContext analyses the microphone locally. Only the *warning count* and the *typed answers* go to the server. This keeps user privacy intact and reduces backend load.

**Q4. What does `getUserMedia` actually return?**
A `MediaStream` with a video track and an audio track. We attach it to a `<video>` element for the candidate to see themselves, and we feed the same stream into an `AnalyserNode` to read raw audio samples for noise detection.

**Q5. Why is RMS used for voice detection instead of just averaging frequency?**
RMS (Root-Mean-Square) on time-domain samples measures the real amplitude (loudness) of the audio signal. Averaging across all 128 frequency bins dilutes the speech energy with silent high-frequency bins, so a person talking might still produce a low average and be missed.

**Q6. Why disable `noiseSuppression` / `echoCancellation` / `autoGainControl`?**
By default the browser actively removes background voices and ambient noise from the mic input — that's good for video calls but bad for proctoring, because we WANT to detect exactly those sounds (someone whispering answers from behind, another person in the room). Disabling them gives us the raw, unprocessed signal.

**Q7. How do you stop a candidate from switching tabs?**
We listen to `document.addEventListener("visibilitychange", …)`. If the document becomes hidden (tab change, minimise, or window switch) we add a strike. Three strikes end the interview.

**Q8. How is scoring done? Is it AI-based?**
No, scoring is a deterministic length-based heuristic on the server. Length thresholds (50, 100, 200 chars) map to scores 8/12/15/18 out of 20. The final percentage is the sum of all answer scores divided by the maximum possible. It's simple but transparent — and can be upgraded later to use NLP / OpenAI for semantic similarity to the sample answer.

**Q9. What if MongoDB has no questions for the chosen category?**
The controller has an in-memory `QUESTION_BANK`. If the DB query returns nothing, we shuffle the bank, take the requested count, save them into the DB on the fly, and continue. So the feature never breaks even on a fresh database.

**Q10. Why MongoDB and not SQL?**
Interview content is naturally document-shaped — a question has nested arrays (tips, keyPoints) and an answer has nested feedback. MongoDB's JSON-like documents map directly to our React state, no joins needed for most reads, and Mongoose gives us schema validation.

**Q11. How is authentication handled?**
We use JWT cookies issued by the global auth module of the job portal. The `authenticateUser` middleware decodes the cookie on every protected route and attaches `req.user`. Axios calls in the frontend send `withCredentials: true` so the cookie travels with the request.

**Q12. What happens if the timer hits zero?**
The `Timer` component calls its `onTimeUp` callback, which is wired to `handleSubmit()`. The interview is auto-submitted with whatever answers are in state — partial answers count as Poor (8/20).

**Q13. What are the limitations / future work?**
- Scoring is length-based; we plan to add NLP similarity scoring against the sample answer.
- face-api.js detects presence but not gaze direction — adding eye-tracking would catch "looking off-screen".
- No video recording is stored — could be added with consent for review.
- Voice transcription (using `SpeechRecognition`) could allow spoken answers, not just typed.
- Multi-face detection (more than one person in frame) can also be added.

---

## 13. One-Line Summary You Can Memorise

> "The Mock Interview module is a React + Node + MongoDB feature where a logged-in user picks a category and difficulty, the server fetches matching questions (or falls back to a built-in bank), the user answers them under a 10-minute timer, while the browser runs three independent proctoring checks — face presence with face-api.js, microphone noise/voice with the Web Audio API, and tab-switching with the Page Visibility API. Three warnings end the test. On submit, the server scores each answer out of 20 by length, saves a session and per-question feedback, updates lifetime user progress, and the user sees a results page with a circular score, sample answers, and a downloadable report."

---

*End of document — Print to PDF using **Ctrl + P** in your browser when viewing the HTML version.*
