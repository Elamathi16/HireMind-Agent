import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();
console.log(process.env.GEMINI_API_KEY);
const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT || "3000", 10);
const HOST = "0.0.0.0";

// Increase payload limit for base64 file/photo uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Initialize Google Gen AI SDK
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Database setup: clean, persistent file-based JSON database
const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), "data"))) {
  fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
}

interface DatabaseSchema {
  resumes: any[];
  interviews: any[];
}

const DEFAULT_DB: DatabaseSchema = {
  resumes: [
    {
      id: "doc-sample-se",
      name: "Alex_Rivera_Resume.pdf",
      size: "245 KB",
      category: "Software Engineering",
      tags: ["React", "TypeScript", "Node.js", "System Design"],
      uploadedAt: "2026-07-01T10:00:00Z",
      extractedText: "ALEX RIVERA\nFull Stack Engineer\nEmail: alex@example.com\n\nSUMMARY\nPassionate full stack software engineer with 4+ years of experience building high-performance web applications using React, TypeScript, Node.js, and Cloud Infrastructure.\n\nEXPERIENCE\nSenior Developer @ CloudScale Inc (2024-Present)\n- Led migration of legacy monolithic system to a React-based microfrontend architecture.\n- Optimized API gateway performance, reducing response latency by 35%.\n- Mentored junior engineers and instituted code review standards.\n\nSoftware Engineer @ WebFlow Dynamics (2022-2024)\n- Designed and implemented interactive real-time dashboards with WebSockets.\n- Built robust RESTful APIs in Node.js/Express, supporting 50k+ daily active users.\n- Managed CI/CD pipelines using GitHub Actions.\n\nEDUCATION\nB.S. Computer Science - University of California, Berkeley (2018-2022)",
      chunks: [
        "Alex Rivera, Full Stack Engineer, alex@example.com",
        "Experience: Senior Developer @ CloudScale Inc (2024-Present). Led React microfrontend migration, optimized API latency by 35%, and mentored junior engineers.",
        "Experience: Software Engineer @ WebFlow Dynamics (2022-2024). Designed WebSocket dashboards, built Express REST APIs for 50k+ daily active users.",
        "Skills: React, TypeScript, Node.js, Express, System Design, CI/CD, Cloud Infrastructure.",
        "Education: B.S. Computer Science from UC Berkeley (2018-2022)"
      ],
      ownerEmail: "elamathi902@gmail.com",
      status: "ready"
    },
    {
      id: "doc-sample-pm",
      name: "Sophia_Chen_PM.pdf",
      size: "189 KB",
      category: "Product Management",
      tags: ["Agile", "Product Strategy", "User Research", "Metrics"],
      uploadedAt: "2026-07-03T14:30:00Z",
      extractedText: "SOPHIA CHEN\nProduct Manager\nEmail: sophia.chen@example.com\n\nSUMMARY\nDynamic Product Manager with 3 years of experience leading cross-functional teams to launch consumer-facing software applications. Data-driven decision maker specializing in user growth, mobile UI, and analytics.\n\nEXPERIENCE\nProduct Manager @ FinTech Growth (2023-Present)\n- Owned product roadmap for mobile onboarding experience, increasing sign-ups by 22%.\n- Collaborated with 8 engineers and 2 UX designers using Agile methodology.\n- Conducted 50+ user interviews to identify high-impact customer pain points.\n\nAssociate Product Manager @ ShopEasy App (2021-2023)\n- Defined requirements for customer checkout flow, decreasing cart abandonment by 12%.\n- Monitored product metrics using Mixpanel and Google Analytics.\n- Managed feature prioritization and backlog grooming sessions.\n\nEDUCATION\nB.S. Cognitive Science (Human-Computer Interaction) - Stanford University",
      chunks: [
        "Sophia Chen, Product Manager, sophia.chen@example.com",
        "Experience: Product Manager @ FinTech Growth (2023-Present). Owned product roadmap for mobile onboarding, increasing conversion by 22%. Managed Agile delivery.",
        "Experience: Associate Product Manager @ ShopEasy App (2021-2023). Decreased checkout abandonment by 12% via Mixpanel analytics and backlog priority.",
        "Skills: Agile, Product Strategy, Roadmap, Backlog grooming, User Research, HCI, Mixpanel.",
        "Education: B.S. Cognitive Science (HCI) from Stanford University"
      ],
      ownerEmail: "other@example.com", // Used to test RBAC!
      status: "ready"
    }
  ],
  interviews: [
    {
      id: "int-sample-1",
      documentId: "doc-sample-se",
      jobTitle: "Senior Frontend Engineer",
      questions: [
        "How do you design a robust state management system in a large-scale React application?",
        "Can you describe your experience migrating systems to a microfrontend architecture?",
        "What strategies do you employ to measure and optimize API response latencies?"
      ],
      currentQuestionIndex: 3,
      answers: [
        "I typically use React Context for simple state, Zustand or Redux Toolkit for complex global state, and React Query/SWR for server state caching.",
        "At CloudScale, we sliced the UI by features, created isolated modules, and leveraged Vite Module Federation to stitch them dynamically.",
        "We used APM tools like Datadog, added server-side caching, optimized SQL indexes, and implemented response compression."
      ],
      feedbacks: [
        {
          question: "How do you design a robust state management system in a large-scale React application?",
          userAnswer: "I typically use React Context for simple state, Zustand or Redux Toolkit for complex global state, and React Query/SWR for server state caching.",
          score: 92,
          feedback: "Excellent answer. Distinguishing between client UI state and server state is a modern best practice. Mentioning specific tools like Zustand and React Query shows actual production experience."
        },
        {
          question: "Can you describe your experience migrating systems to a microfrontend architecture?",
          userAnswer: "At CloudScale, we sliced the UI by features, created isolated modules, and leveraged Vite Module Federation to stitch them dynamically.",
          score: 88,
          feedback: "Strong response directly mapping to your resume experience. Specifying Vite Module Federation is a highly relevant technical detail."
        },
        {
          question: "What strategies do you employ to measure and optimize API response latencies?",
          userAnswer: "We used APM tools like Datadog, added server-side caching, optimized SQL indexes, and implemented response compression.",
          score: 90,
          feedback: "Great breadth of optimization strategies covering monitoring (Datadog), caching, DB layer (indexes), and network transport (compression)."
        }
      ],
      finalScore: 90,
      finalSummary: "Alex showed excellent mastery of full-stack and frontend concepts, particularly around state boundaries, modern build tools (Vite Module Federation), and comprehensive performance optimization across the client and database layers.",
      status: "completed",
      date: "2026-07-05T16:00:00Z"
    }
  ]
};

function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
      return DEFAULT_DB;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading DB file, returning fallback", error);
    return DEFAULT_DB;
  }
}

function writeDb(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing DB file", error);
  }
}

// REST API Endpoints

// Authentication check middleware (Simulated using headers for simplicity)
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const userEmail = req.headers['x-user-email'] as string;
  const userRole = req.headers['x-user-role'] as string;
  if (!userEmail) {
    return res.status(401).json({ error: "Unauthorized. Missing user headers." });
  }
  (req as any).user = { email: userEmail, role: userRole || 'Student' };
  next();
}

// 1. Get Resumes (Enforce RBAC!)
app.get("/api/resumes", requireAuth, (req: any, res) => {
  const db = readDb();
  const { email, role } = req.user;

  // RBAC policy:
  // - Students can ONLY see their own resumes.
  // - Interviewers and Admins can see ALL resumes.
  if (role === 'Student') {
    const userResumes = db.resumes.filter(doc => doc.ownerEmail === email);
    return res.json(userResumes);
  } else {
    return res.json(db.resumes);
  }
});

// 2. Upload / Analyze Resume with Gemini API (Extract Details, Category, Tags, Chunks)
app.post("/api/resumes/upload", requireAuth, async (req: any, res) => {
  const { name, size, textContent, fileBase64, mimeType } = req.body;
  const { email } = req.user;

  if (!name || (!textContent && !fileBase64)) {
    return res.status(400).json({ error: "Missing required fields (name, and either textContent or fileBase64)" });
  }

  try {
    let rawText = textContent || "";

    // If file is base64 (like photos/images or PDF simulation), we can use Gemini to extract text directly!
    if (fileBase64 && !textContent) {
      console.log(`Extracting text from base64 file with MIME: ${mimeType || 'image/png'}`);
      
      const imagePart = {
        inlineData: {
          mimeType: mimeType || "image/png",
          data: fileBase64
        }
      };

      const extractPrompt = "Please extract the full text contents from this resume. Provide only the plain text with standard headers, lists, and spacing. Do not add any conversational framing.";
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, { text: extractPrompt }] }
      });
      rawText = response.text || "";
    }

    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: "Could not extract text content from the uploaded resume." });
    }

    // Now, use Gemini 3.5 Flash to categorize, tag, and chunk the extracted text!
    console.log("Analyzing resume content with Gemini...");
    const analysisPrompt = `
Analyze the following resume text. Your job is to:
1. Identify the professional career category of the user. Choose exactly one of these: "Software Engineering", "Product Management", "Data Science", "Design", "Marketing", "Other".
2. Generate 4 to 6 relevant technical or professional skill tags based on their experience.
3. Split the resume text into 4 to 6 logical content chunks (maximum 150 words each) suitable for semantic lookup or Context RAG. Keep key experiences or skills intact in each chunk.

Resume Content:
"""
${rawText}
"""

Return the output in JSON format matching this schema:
{
  "category": "chosen category",
  "tags": ["tag1", "tag2", ...],
  "chunks": ["chunk1", "chunk2", ...]
}
`;

    const analysisResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: analysisPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "Category of career track" },
            tags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Skill or role tags"
            },
            chunks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Semantic text chunks of the resume"
            }
          },
          required: ["category", "tags", "chunks"]
        }
      }
    });

    const parsedAnalysis = JSON.parse(analysisResponse.text || "{}");

    const newDoc = {
      id: "doc-" + Date.now(),
      name,
      size: size || "120 KB",
      category: parsedAnalysis.category || "Other",
      tags: parsedAnalysis.tags || ["Resume"],
      uploadedAt: new Date().toISOString(),
      extractedText: rawText,
      chunks: parsedAnalysis.chunks || [rawText],
      ownerEmail: email,
      status: "ready"
    };

    const db = readDb();
    db.resumes.push(newDoc);
    writeDb(db);

    return res.json(newDoc);
  } catch (err: any) {
    console.error("Failed to analyze resume:", err);
    return res.status(500).json({ error: "Failed to process and analyze resume: " + err.message });
  }
});

// 3. Delete Resume (RBAC check)
app.delete("/api/resumes/:id", requireAuth, (req: any, res) => {
  const db = readDb();
  const { email, role } = req.user;
  const docId = req.params.id;

  const docIndex = db.resumes.findIndex(doc => doc.id === docId);
  if (docIndex === -1) {
    return res.status(404).json({ error: "Document not found." });
  }

  const doc = db.resumes[docIndex];

  // RBAC policy:
  // - Admin can delete ANY document.
  // - Interviewers can delete ANY document (for evaluation sessions).
  // - Students can ONLY delete their own documents.
  if (role !== 'Admin' && role !== 'Interviewer' && doc.ownerEmail !== email) {
    return res.status(403).json({ error: "Access Denied. You do not have permissions to delete this document." });
  }

  db.resumes.splice(docIndex, 1);
  writeDb(db);

  return res.json({ success: true, message: "Resume deleted successfully." });
});

// 4. Chat with Resume (Context RAG using Gemini)
app.post("/api/chat", requireAuth, async (req: any, res) => {
  const { documentId, messages } = req.body;

  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const latestMessage = messages[messages.length - 1].text;
  const db = readDb();
  let contextText = "";

  // If a document is specified, perform RAG!
  if (documentId) {
    const doc = db.resumes.find(d => d.id === documentId);
    if (doc) {
      // Find matching chunks using a robust keyword frequency matching
      const queryLower = latestMessage.toLowerCase();
      const scoredChunks = doc.chunks.map((chunk: string) => {
        let score = 0;
        const words = queryLower.split(/\W+/).filter((w: string) => w.length > 2);
        for (const word of words) {
          if (chunk.toLowerCase().includes(word)) {
            score++;
          }
        }
        return { chunk, score };
      });

      // Sort by score and take the top 3 matching chunks
      const topChunks = scoredChunks
        .sort((a: any, b: any) => b.score - a.score)
        .slice(0, 3)
        .map((x: any) => x.chunk);

      contextText = topChunks.join("\n\n");
    }
  }

  try {
    const systemInstruction = `
You are an expert AI Resume Assistant and Mock Interviewer.
Your goal is to guide candidates, provide deep critical insights on their resumes, analyze gaps, and answer queries regarding career preparation.
${contextText ? `\nHere is some context extracted from the candidate's uploaded resume:\n\"\"\"\n${contextText}\n\"\"\"\n\nUse this resume context to answer any specific details accurately. If the user asks about experience, skills, or projects, prioritize details in this resume.` : "The user hasn't uploaded a resume yet or is asking a general question. Help them craft a great resume or explain how they can start mock interviews."}
Keep your tone encouraging, professional, and precise. Underline concrete action verbs, quantitative impact, and direct feedback where necessary.
`;

    // Construct the Gemini chat contents
    const contents = messages.map((m: any) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    const chatResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({
      text: chatResponse.text || "I apologize, I could not generate a response. Please try again."
    });
  } catch (err: any) {
    console.error("Chat failure:", err);
    return res.status(500).json({ error: "Chat service error: " + err.message });
  }
});

// 5. Start Mock Interview (Generates custom job interview questions based on resume details!)
app.post("/api/interview/start", requireAuth, async (req: any, res) => {
  const { documentId, jobTitle } = req.body;

  if (!jobTitle) {
    return res.status(400).json({ error: "Job title is required." });
  }

  const db = readDb();
  let resumeTextContext = "";

  if (documentId) {
    const doc = db.resumes.find(d => d.id === documentId);
    if (doc) {
      resumeTextContext = doc.extractedText;
    }
  }

  try {
    console.log(`Generating mock interview questions for role: ${jobTitle}...`);
    const prompt = `
Generate exactly 5 highly-targeted technical and behavioral interview questions for a candidate interviewing for the role of: "${jobTitle}".
${resumeTextContext ? `Customize these questions to deep dive into the following candidate's resume content, testing their claimed experiences, specific technical stack, and projects:\n\"\"\"\n${resumeTextContext}\n\"\"\"` : "Since no resume was uploaded, generate standard high-fidelity industry-standard interview questions for this job title."}

Return the output in JSON format matching this schema:
{
  "questions": [
    "Question 1",
    "Question 2",
    "Question 3",
    "Question 4",
    "Question 5"
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 5 generated interview questions"
            }
          },
          required: ["questions"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const questions = parsed.questions || [
      `Could you tell me about yourself and your interest in the ${jobTitle} position?`,
      `What is the most technically challenging project you have worked on in this domain?`,
      `How do you handle disagreements or conflicts regarding system architecture or product priorities?`,
      `Can you explain how you ensure the reliability, performance, and scaling of your solutions?`,
      `What is your approach to learning and adopting new framework revisions or tools quickly?`
    ];

    const newSession = {
      id: "int-" + Date.now(),
      documentId: documentId || null,
      jobTitle,
      questions,
      currentQuestionIndex: 0,
      answers: [],
      feedbacks: [],
      status: "active",
      date: new Date().toISOString()
    };

    return res.json(newSession);
  } catch (err: any) {
    console.error("Failed to generate questions:", err);
    return res.status(500).json({ error: "Failed to generate mock interview questions: " + err.message });
  }
});

// 6. Evaluate Mock Interview Session (Analyzes all user answers and generates a massive summary scorecard!)
app.post("/api/interview/evaluate", requireAuth, async (req: any, res) => {
  const { jobTitle, questions, answers, documentId } = req.body;

  if (!questions || !answers || questions.length !== answers.length) {
    return res.status(400).json({ error: "Invalid submission. Questions and answers lengths must match." });
  }

  try {
    console.log(`Evaluating interview answers for: ${jobTitle}...`);
    
    // Build a structured prompt for evaluation of all answers
    const interviewData = questions.map((q: string, idx: number) => {
      return `Q${idx + 1}: ${q}\nA${idx + 1}: ${answers[idx] || "(No Answer Provided)"}`;
    }).join("\n\n");

    const prompt = `
You are an expert technical interviewer and HR panel lead evaluating a candidate's completed mock interview for the role of: "${jobTitle}".
Analyze each of the following answers, scoring them out of 100, and providing comprehensive feedback including:
- Strengths: What parts of their answer were technically sound or behavioral positive.
- Areas of Improvement: Gaps, missing details, or how they could have structured it better (such as using the STAR method).

Then, provide:
1. An overall composite score (0-100).
2. A high-level qualitative final summary report (maximum 150 words) summarizing their performance, career readiness, and primary recommendations.

Interview Transcript:
"""
${interviewData}
"""

Return the evaluation in JSON format matching this schema:
{
  "feedbacks": [
    {
      "question": "question text",
      "userAnswer": "answer text",
      "score": 85,
      "feedback": "strengths, gaps, and STAR structure improvements details"
    }
  ],
  "finalScore": 88,
  "finalSummary": "Composite report overview..."
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            feedbacks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  userAnswer: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  feedback: { type: Type.STRING }
                },
                required: ["question", "userAnswer", "score", "feedback"]
              }
            },
            finalScore: { type: Type.INTEGER, description: "Composite score from 0 to 100" },
            finalSummary: { type: Type.STRING, description: "Final assessment summary report" }
          },
          required: ["feedbacks", "finalScore", "finalSummary"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");

    const sessionData = {
      id: "int-" + Date.now(),
      documentId: documentId || null,
      jobTitle,
      questions,
      currentQuestionIndex: questions.length,
      answers,
      feedbacks: result.feedbacks || [],
      finalScore: result.finalScore || 70,
      finalSummary: result.finalSummary || "Assessment successfully completed.",
      status: "completed",
      date: new Date().toISOString()
    };

    const db = readDb();
    db.interviews.unshift(sessionData); // Prepend to history
    writeDb(db);

    return res.json(sessionData);
  } catch (err: any) {
    console.error("Evaluation failure:", err);
    return res.status(500).json({ error: "Evaluation service failed: " + err.message });
  }
});

// 7. Get Interview Sessions History
app.get("/api/interviews", requireAuth, (req: any, res) => {
  const db = readDb();
  // Filter interviews if needed, or return all history for analytics dashboards
  return res.json(db.interviews);
});

// 8. Offline Synchronization endpoint
// Accepts a list of queued actions to replay, reconciling local/offline storage
app.post("/api/sync", requireAuth, async (req: any, res) => {
  const { actions } = req.body;
  const { email } = req.user;

  if (!actions || !Array.isArray(actions)) {
    return res.status(400).json({ error: "Sync action queue must be an array." });
  }

  console.log(`Synchronizing ${actions.length} offline operations for: ${email}`);
  const db = readDb();
  const syncedIds: string[] = [];

  for (const action of actions) {
    try {
      if (action.type === 'delete_resume') {
        const idToDelete = action.payload.id;
        const index = db.resumes.findIndex(doc => doc.id === idToDelete);
        if (index !== -1 && (db.resumes[index].ownerEmail === email || req.user.role === 'Admin')) {
          db.resumes.splice(index, 1);
        }
        syncedIds.push(action.id);
      } else if (action.type === 'save_interview') {
        // Storing a completed interview that was done or finalized
        const interview = action.payload;
        db.interviews.unshift({
          ...interview,
          date: interview.date || new Date().toISOString()
        });
        syncedIds.push(action.id);
      }
    } catch (err) {
      console.error(`Failed to replay offline action ${action.id}:`, err);
    }
  }

  writeDb(db);
  return res.json({ success: true, syncedActionIds: syncedIds });
});

// Vite & Static file hosting

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  let port = DEFAULT_PORT;
  function onListening() {
    console.log(`Server running on port ${port}`);
  }
  function onError(err: NodeJS.ErrnoException) {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} is already in use. Trying port ${port + 1}...`);
      port += 1;
      server.listen(port, HOST);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  }

  const server = app.listen(port, HOST, onListening);
  server.on('error', onError);
}

startServer();
