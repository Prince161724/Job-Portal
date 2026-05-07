# IEEE Project Report: Full-Stack Job Portal with AI Mock Interview System

## 1. ABSTRACT
In the modern competitive job market, candidates often struggle with both finding relevant job postings and preparing for rigorous technical interviews. Similarly, recruiters face challenges in effectively filtering and managing candidate applications. To bridge this gap, this project proposes a comprehensive full-stack Job Portal integrated with a Generative Artificial Intelligence (AI) Mock Interview platform. Developed using the MERN stack (MongoDB, Express.js, React.js, Node.js), the system provides distinct, role-based ecosystems for Candidates, Recruiters, and Administrators. Furthermore, the integration of the Google Gemini AI API allows the system to autonomously assess candidates through dynamic, role-specific technical interviews, providing actionable feedback to improve candidate employability.

## 2. INTRODUCTION
The recruitment process is a two-sided marketplace requiring seamless data flow between employers and job seekers. Traditional job portals offer static application systems but fail to provide candidates with tools to enhance their interview skills. This project aims to design and implement a distributed web application that not only facilitates secure resume tracking and job applications through RESTful APIs but also utilizes advanced Large Language Models (LLMs) to construct an interactive, AI-driven educational interview simulator.

*[Please upload screenshot here: Homepage / Landing Page showing the portal options]*

## 3. PROPOSED SYSTEM ARCHITECTURE
The system is designed using a microservices-inspired monolithic architecture, dividing the software into a decoupled React frontend and an Express.js backend. 

### 3.1 Block Diagram
Below is the high-level block diagram representing the communication between the system's core components:

```mermaid
graph TD
    Client[React Frontend Application] -->|HTTP REST APIs| Server[Node.js / Express Backend]
    
    Server -->|Mongoose ODM| DB[(MongoDB Atlas Cloud)]
    Server -->|File System| Storage[Local/Cloud File Storage for Resumes]
    Server -->|JSON payload over HTTPS| AI[Google Gemini AI Engine]
    
    Client -->|JWT Cookies| AuthContext[Authentication & Role Management]
```

### 3.2 Key Modules
1. **Authentication & Authorization**: Utilizes JSON Web Tokens (JWT) stored in HTTP-only secure cookies. Routes are protected via middleware that inspects tokens and enforces role hierarchy (Admin > Recruiter > User).
2. **Application Tracking System (ATS)**: Recruiters can publish jobs. Candidates interface with an upload endpoint utilizing `multer` for `multipart/form-data` to submit physical PDF resumes.
3. **AI Interview Engine**: A specialized module that sends prompt templates to the Gemini API, instructing the AI to adopt the persona of a technical interviewer, evaluate user input, and return JSON-formatted grading and feedback.

*[Please upload screenshot here: Recruiter Portal Dashboard displaying job applicants]*

## 4. SYSTEM MODELING AND DIAGRAMS

### 4.1 Data Flow Diagram (DFD) - Level 1
The Level 1 DFD illustrates the flow of data across the major entities in the job application lifecycle.

```mermaid
flowchart LR
    Candidate((Candidate)) -->|Uploads Resume / Profile Data| ATS[Backend ATS Process]
    Recruiter((Recruiter)) -->|Posts Job Data| ATS
    
    ATS -->|Stores Job/Profile| DB[(MongoDB)]
    DB -->|Retrieves Jobs| List[Job Listings View]
    
    Candidate -->|Clicks Apply Now| AppQueue[Application Manager]
    AppQueue -->|Submits Resume & IDs| DB
    DB -->|Displays Applications| Recruiter
```

### 4.2 Flowchart: AI Mock Interview Process
The flowchart below dictates the algorithmic steps the system takes when a candidate utilizes the AI Mock Interview component.

```mermaid
flowchart TD
    Start([Start Interview]) --> A[User selects Job Category]
    A --> B{Are there cached questions in DB?}
    B -- Yes --> C[Retrieve 5 questions from MongoDB]
    B -- No --> D[Send Prompt to Google Gemini API]
    D --> E[Parse Gemini JSON Response]
    E --> F[Save new questions to DB]
    F --> C
    
    C --> G[Display Question to User]
    G --> H[User Submits Text/Audio Answer]
    H --> I[Send User Answer + Question to Gemini API for Grading]
    I --> J[Display Feedback, Score, and Ideal Answer]
    J --> K{More Questions?}
    K -- Yes --> G
    K -- No --> Finish([End Session & Save Results])
```

*[Please upload screenshot here: Candidate taking the AI Mock Interview and receiving feedback]*

## 5. API DESIGN AND INTEGRATION
The system heavily relies on Application Programming Interfaces (APIs) for both internal component communication and external AI integration.

### 5.1 Internal RESTful APIs
The backend exposes multiple REST endpoints, strictly adhering to standard HTTP methods (GET, POST, PATCH, DELETE):
- `/api/v1/auth/recruiter-register`: Secures recruiter signups and hashes passwords via bcrypt.
- `/api/v1/application`: Manages the many-to-many relationship between Users and Jobs, storing the candidate's resume path.
- `/api/v1/users/upload-resume`: A specialized binary upload endpoint acting as the file controller to securely save candidate resumes.

### 5.2 External APIs (Google Gemini)
The `@google/genai` Node SDK is utilized to interface with external LLMs. The API accepts dynamic string prompts concatenated with user variables (e.g., job category and user answer string) and returns structured evaluation data, reducing the computational load internally while providing state-of-the-art AI analysis.

*[Please upload screenshot here: The 'Apply Now' Button and User Profile Resume Upload section]*

### 5.3 AI-Driven Interview Proctoring
To preserve the integrity of the mock interview process, a real-time proctoring mechanism was engineered into the client-side application. The proctoring system relies on two primary data streams—video and audio—monitored continuously throughout the session.

**1. Visual Proctoring (`face-api.js`)**
- **How it works:** The system prompts the user for camera permissions and streams the video via `navigator.mediaDevices.getUserMedia`. 
- **API Setup:** We integrated `face-api.js`, an open-source JavaScript API built on top of TensorFlow.js. Specifically, the computationally lightweight `TinyFaceDetector` and `FaceLandmark68Net` artificial neural network models are loaded dynamically directly from a reliable CDN (`jsdelivr`).
- **Execution:** Every 3 seconds, `faceapi.detectSingleFace` processes a frame from the user's live video stream. If no face is detected with high confidence (e.g., the user leaves the frame or looks completely away), the system logs a suspicious activity strike.

**2. Audio/Noise Detection (Web Audio API)**
- **How it works:** Simultaneously, the system requests microphone permissions to monitor environmental sounds, preventing candidates from receiving unauthorized verbal assistance.
- **API Setup:** This utilizes the native, built-in browser `AudioContext` API—requiring no external libraries.
- **Execution:** An `AnalyserNode` (`createAnalyser()`) is connected to the audio media stream. The application continuously calculates the average frequency data by passing the stream through a Fast Fourier Transform (FFT). If the calculated volume average exceeds a predefined threshold (indicating sustained loud background noise) for a prolonged period, an audio strike is registered.

**3. Tab Visibility Monitoring (Page Visibility API)**
- The native browser `document.visibilitychange` event listener detects if a candidate opens a new tab or minimizes the interview window to search for answers, immediately penalizing the user.

**Strike System:**
If any of these three tracking systems flag suspicious behavior, the user receives an alert via `SweetAlert2`. If a candidate accumulates three strikes, the interview is forcefully terminated and the session is invalidated.

## 6. CONCLUSION
The developed application successfully creates a multi-tenant environment accommodating both recruiters and candidates. By engineering secure internal APIs for binary file transfers and leveraging external AI APIs for dynamic interviewing, the project demonstrates a modern, scalable approach to solving recruitment inefficiencies and candidate preparation bottlenecks.

## 7. REFERENCES
1. React Documentation, Meta Open Source.
2. Node.js API Reference, Node.js Foundation.
3. MongoDB Architecture Guide, MongoDB Inc.
4. Google Gemini API Documentation, Google AI Developers.
5. Face-api.js by justadudewhohacks, GitHub API Documentation.
6. Web Audio API, MDN Web Docs.
