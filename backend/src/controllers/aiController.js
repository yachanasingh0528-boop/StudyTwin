import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-3.5-flash-lite";

const getAI = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured on the server.");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
};

const generateText = async (prompt) => {
  const ai = getAI();

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt
  });

  const text = response.text;

  if (!text) {
    throw new Error("The AI could not generate a response.");
  }

  return text;
};

const generateJSON = async (prompt) => {
  const text = await generateText(
    `${prompt}

IMPORTANT:
Return only valid JSON.
Do not include Markdown fences.
Do not include explanations outside the JSON.`
  );

  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("The AI returned an invalid structured response.");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
};

const sendError = (res, error, fallback) => {
  console.error("StudyTwin AI Error:", error.message);

  return res.status(500).json({
    success: false,
    message: fallback
  });
};

// 1. Existing AI Study Assistant
export const chatWithAI = async (req, res) => {
  try {
    const { message, subjects = [], tasks = [] } = req.body;

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a study question."
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Please keep your message under 4000 characters."
      });
    }

    const prompt = `
You are StudyTwin, a friendly and knowledgeable AI study assistant.

Explain concepts in simple student-friendly language.
Use headings, examples, tables and step-by-step explanations when useful.
For programming questions, provide correct and readable code.
For numerical problems, show the calculation steps.
Do not invent facts. If information is missing, clearly say so.

Student subjects: ${JSON.stringify(subjects)}
Student tasks: ${JSON.stringify(tasks)}

Student question:
${message}
`;

    const answer = await generateText(prompt);

    return res.status(200).json({
      success: true,
      answer
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "AI assistant is temporarily unavailable. Please try again."
    );
  }
};

// 2. AI Personalized Study Planner
export const generateStudyPlan = async (req, res) => {
  try {
    const {
      examDate,
      dailyHours,
      subjects = [],
      tasks = [],
      weakSubjects = [],
      priorities = [],
      startDate
    } = req.body;

    if (!examDate || !dailyHours) {
      return res.status(400).json({
        success: false,
        message: "Exam date and daily study hours are required."
      });
    }

    const hours = Number(dailyHours);

    if (!Number.isFinite(hours) || hours < 1 || hours > 16) {
      return res.status(400).json({
        success: false,
        message: "Daily study hours must be between 1 and 16."
      });
    }

    const prompt = `
Create a realistic personalized study timetable for a student.

Exam date: ${examDate}
Planning start date: ${startDate || "Today"}
Available study hours per day: ${hours}

Subjects:
${JSON.stringify(subjects)}

Pending tasks:
${JSON.stringify(tasks)}

Weak subjects:
${JSON.stringify(weakSubjects)}

Priority topics:
${JSON.stringify(priorities)}

Rules:
- Distribute time according to difficulty and importance.
- Give weak subjects extra attention.
- Include revision and practice sessions.
- Include short breaks.
- Avoid unrealistic study hours.
- Use the available daily study time.
- Include a practical daily timetable.
- Do not schedule sessions after the exam date.

Return this JSON structure:
{
  "title": "Study plan title",
  "summary": "Short explanation of the plan",
  "dailyHours": ${hours},
  "days": [
    {
      "date": "YYYY-MM-DD",
      "focus": "Main focus of the day",
      "sessions": [
        {
          "time": "09:00 AM - 09:45 AM",
          "subject": "Subject name",
          "topic": "Topic name",
          "duration": 45,
          "type": "study"
        }
      ],
      "dailyGoal": "Goal for the day"
    }
  ],
  "tips": ["Practical study tip"]
}
`;

    const plan = await generateJSON(prompt);

    return res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to generate your study plan. Please try again."
    );
  }
};

// 3. AI Quiz Generator
export const generateQuiz = async (req, res) => {
  try {
    const {
      subject,
      topic,
      difficulty = "medium",
      questionCount = 10
    } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({
        success: false,
        message: "Subject and topic are required."
      });
    }

    const count = Math.min(
      Math.max(Number(questionCount) || 10, 5),
      20
    );

    const allowedDifficulties = ["easy", "medium", "hard"];

    const level = allowedDifficulties.includes(
      String(difficulty).toLowerCase()
    )
      ? String(difficulty).toLowerCase()
      : "medium";

    const prompt = `
Generate ${count} original multiple-choice questions.

Subject: ${subject}
Topic: ${topic}
Difficulty: ${level}

Requirements:
- Each question must have exactly four options.
- Only one option must be correct.
- Questions should test understanding, not only memorization.
- Give a short explanation for the correct answer.
- Keep questions relevant to the selected topic.

Return JSON:
{
  "title": "Quiz title",
  "subject": "${subject}",
  "topic": "${topic}",
  "difficulty": "${level}",
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explanation",
      "topic": "Subtopic"
    }
  ]
}

correctAnswer must be the zero-based option index.
`;

    const quiz = await generateJSON(prompt);

    if (
      !Array.isArray(quiz.questions) ||
      quiz.questions.length === 0
    ) {
      throw new Error("Invalid quiz generated.");
    }

    quiz.questions = quiz.questions
      .filter(
        (q) =>
          q.question &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          Number.isInteger(Number(q.correctAnswer)) &&
          Number(q.correctAnswer) >= 0 &&
          Number(q.correctAnswer) <= 3
      )
      .slice(0, count)
      .map((q) => ({
        question: String(q.question),
        options: q.options.map(String),
        correctAnswer: Number(q.correctAnswer),
        explanation: String(q.explanation || ""),
        topic: String(q.topic || topic)
      }));

    if (!quiz.questions.length) {
      throw new Error("The generated quiz did not contain valid questions.");
    }

    return res.status(200).json({
      success: true,
      quiz
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to generate the quiz. Please try again."
    );
  }
};

// 4. AI Notes Assistant
export const assistWithNotes = async (req, res) => {
  try {
    const {
      action,
      title = "",
      content
    } = req.body;

    const allowedActions = [
      "summarize",
      "keypoints",
      "flashcards",
      "questions",
      "revision"
    ];

    if (!allowedActions.includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Select a valid notes action."
      });
    }

    if (
      !content ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide your notes or study material."
      });
    }

    if (content.length > 12000) {
      return res.status(400).json({
        success: false,
        message: "Please keep your study material under 12000 characters."
      });
    }

    const instructions = {
      summarize:
        "Create a clear and understandable summary using simple language.",
      keypoints:
        "Extract the most important points as organized bullet points.",
      flashcards:
        "Create question and answer flashcards for active recall.",
      questions:
        "Create important exam-style questions with concise answers.",
      revision:
        "Create short revision notes with definitions, key facts and examples."
    };

    const prompt = `
You are StudyTwin Notes Assistant.

Task:
${instructions[action]}

Title:
${title}

Study material:
${content}

Rules:
- Preserve the meaning of the original material.
- Use easy student-friendly language.
- Organize the answer with headings.
- Do not add unsupported facts.
- Make the output useful for exam preparation.
`;

    const result = await generateText(prompt);

    return res.status(200).json({
      success: true,
      result,
      action
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to process your notes. Please try again."
    );
  }
};

// 5. AI Learning Twin Insights
export const generateTwinInsights = async (req, res) => {
  try {
    const {
      subjects = [],
      notes = [],
      tasks = [],
      quizzes = [],
      stats = {}
    } = req.body;

    const prompt = `
You are the personalized Learning Twin of a student.

Analyze only the student data provided below.
Do not invent study hours, scores or achievements.
If there is insufficient data, clearly mention that.

Student data:
Subjects: ${JSON.stringify(subjects)}
Notes: ${JSON.stringify(notes)}
Tasks: ${JSON.stringify(tasks)}
Quiz attempts: ${JSON.stringify(quizzes)}
Statistics: ${JSON.stringify(stats)}

Return JSON:
{
  "overview": "Short learning profile summary",
  "strengths": ["Evidence-based strength"],
  "weaknesses": ["Area needing improvement"],
  "recommendations": ["Actionable recommendation"],
  "nextTopics": ["Suggested topic"],
  "weeklyGoal": "One realistic weekly goal",
  "motivation": "Short encouraging message"
}
`;

    const insights = await generateJSON(prompt);

    return res.status(200).json({
      success: true,
      insights
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to analyze your learning activity right now."
    );
  }
};

// 6. AI Exam Preparation Assistant
export const generateExamPlan = async (req, res) => {
  try {
    const {
      subject,
      examDate,
      syllabus,
      dailyHours = 3
    } = req.body;

    if (!subject || !examDate || !syllabus) {
      return res.status(400).json({
        success: false,
        message: "Subject, exam date and syllabus are required."
      });
    }

    if (String(syllabus).length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Please keep the syllabus under 10000 characters."
      });
    }

    const hours = Math.min(
      Math.max(Number(dailyHours) || 3, 1),
      12
    );

    const prompt = `
You are an exam preparation mentor.

Subject: ${subject}
Exam date: ${examDate}
Available study hours per day: ${hours}

Syllabus:
${syllabus}

Create a practical exam preparation plan.
Do not claim that a topic is guaranteed to appear in the exam.
Prioritize topics based on the supplied syllabus and logical preparation needs.

Return JSON:
{
  "subject": "${subject}",
  "strategy": "Overall preparation strategy",
  "priorityTopics": [
    {
      "topic": "Topic name",
      "priority": "High",
      "reason": "Why to study it"
    }
  ],
  "dailyPlan": [
    {
      "day": "Day 1",
      "focus": "Study focus",
      "tasks": ["Task 1", "Task 2"]
    }
  ],
  "revisionChecklist": ["Revision task"],
  "examTips": ["Practical exam tip"]
}
`;

    const plan = await generateJSON(prompt);

    return res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to generate your exam preparation plan."
    );
  }
};

// 7. AI Performance Analyst
export const analyzePerformance = async (req, res) => {
  try {
    const {
      subjects = [],
      tasks = [],
      quizzes = [],
      stats = {}
    } = req.body;

    const prompt = `
You are StudyTwin's academic performance analyst.

Analyze the student's actual saved activity.
Never invent scores or claim improvement without historical evidence.
If there are no quiz attempts, clearly say performance data is insufficient.

Subjects:
${JSON.stringify(subjects)}

Tasks:
${JSON.stringify(tasks)}

Quiz attempts:
${JSON.stringify(quizzes)}

Statistics:
${JSON.stringify(stats)}

Return JSON:
{
  "summary": "Overall performance summary",
  "completionRate": "Calculated only if data supports it",
  "strengths": ["Strength"],
  "improvementAreas": ["Area to improve"],
  "quizInsights": ["Insight from quiz attempts"],
  "actionPlan": ["Practical next action"]
}
`;

    const analysis = await generateJSON(prompt);

    return res.status(200).json({
      success: true,
      analysis
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to analyze performance right now."
    );
  }
};