import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export default function AIWorkspace({ token, data, loadDashboard }) {
  const [tool, setTool] = useState("planner");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const [examDate, setExamDate] = useState("");
  const [dailyHours, setDailyHours] = useState(3);
  const [weakSubjects, setWeakSubjects] = useState("");

  const [quizSubject, setQuizSubject] = useState("");
  const [quizTopic, setQuizTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(5);
  const [answers, setAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);

  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteAction, setNoteAction] = useState("summarize");

  const [examSubject, setExamSubject] = useState("");
  const [syllabus, setSyllabus] = useState("");

  const tools = [
    ["planner", "📅", "Study Planner", "Create a personalized timetable"],
    ["quiz", "✦", "Quiz Generator", "Generate topic-wise practice quizzes"],
    ["notes", "📚", "Notes Assistant", "Summaries, flashcards and key points"],
    ["twin", "🧠", "Learning Twin", "Understand your strengths and weaknesses"],
    ["exam", "🎯", "Exam Preparation", "Prepare a focused exam roadmap"],
    ["performance", "📊", "Performance Analyst", "Analyze your learning progress"]
  ];

  const callAI = async (endpoint, body) => {
    setBusy(true);
    setError("");
    setResult(null);
    setSaved(false);
    setQuizScore(null);
    setAnswers({});

    try {
      const response = await fetch(`${API}/ai/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || "AI request failed.");
      }

      setResult(payload);
      return payload;
    } catch (err) {
      setError(err.message || "Something went wrong.");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const generatePlanner = (e) => {
    e.preventDefault();

    if (!examDate) {
      setError("Please select your exam date.");
      return;
    }

    callAI("planner", {
      examDate,
      dailyHours: Number(dailyHours),
      startDate: new Date().toISOString().slice(0, 10),
      subjects: data.subjects.map((s) => s.name),
      tasks: data.tasks.map((t) => ({
        title: t.title,
        completed: t.completed,
        dueDate: t.dueDate
      })),
      weakSubjects: weakSubjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      priorities: []
    });
  };

  const generateQuiz = (e) => {
    e.preventDefault();

    if (!quizSubject.trim() || !quizTopic.trim()) {
      setError("Enter both subject and topic.");
      return;
    }

    callAI("quiz", {
      subject: quizSubject.trim(),
      topic: quizTopic.trim(),
      difficulty,
      questionCount: Number(questionCount)
    });
  };

  const generateNotes = (e) => {
    e.preventDefault();

    if (!noteContent.trim()) {
      setError("Please enter your study material.");
      return;
    }

    callAI("notes", {
      action: noteAction,
      title: noteTitle.trim() || "Study Notes",
      content: noteContent.trim()
    });
  };

  const generateTwin = () => {
    callAI("twin", {
      subjects: data.subjects,
      notes: data.notes.map((n) => ({
        title: n.title,
        content: n.content
      })),
      tasks: data.tasks.map((t) => ({
        title: t.title,
        completed: t.completed
      })),
      quizzes: data.quizzes,
      stats: data.stats
    });
  };

  const generateExamPlan = (e) => {
    e.preventDefault();

    if (!examSubject.trim() || !examDate || !syllabus.trim()) {
      setError("Enter subject, exam date and syllabus.");
      return;
    }

    callAI("exam-plan", {
      subject: examSubject.trim(),
      examDate,
      syllabus: syllabus.trim(),
      dailyHours: Number(dailyHours)
    });
  };

  const analyzePerformance = () => {
    callAI("performance", {
      subjects: data.subjects,
      tasks: data.tasks,
      quizzes: data.quizzes,
      stats: data.stats
    });
  };

  const submitGeneratedQuiz = async () => {
    if (!result?.quiz?.questions) return;

    const questions = result.quiz.questions;
    const score = questions.reduce(
      (total, q, index) =>
        total + (Number(answers[index]) === Number(q.correctAnswer) ? 1 : 0),
      0
    );

    setQuizScore({ score, total: questions.length });

    try {
      const response = await fetch(`${API}/learning/quizzes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: result.quiz.title || "AI Generated Quiz",
          score,
          total: questions.length
        })
      });

      if (!response.ok) {
        throw new Error("Quiz score could not be saved.");
      }

      setSaved(true);
      if (loadDashboard) await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveAIResultAsNote = async () => {
    if (!result) return;

    const content =
      result.result ||
      result.answer ||
      JSON.stringify(result.plan || result.insights || result.analysis || result, null, 2);

    try {
      setBusy(true);
      const response = await fetch(`${API}/learning/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: `AI ${tools.find((t) => t[0] === tool)?.[2] || "Result"} - ${new Date().toLocaleDateString()}`,
          content: typeof content === "string" ? content : JSON.stringify(content, null, 2)
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || "Could not save this result.");
      }

      setSaved(true);
      if (loadDashboard) await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const renderPlanner = () => (
    <form className="panel form-panel" onSubmit={generatePlanner}>
      <h2>Create your personalized study plan</h2>
      <label>Exam date</label>
      <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
      <label>Daily study hours</label>
      <input type="number" min="1" max="16" value={dailyHours} onChange={(e) => setDailyHours(e.target.value)} required />
      <label>Weak subjects (comma separated)</label>
      <input value={weakSubjects} onChange={(e) => setWeakSubjects(e.target.value)} placeholder="e.g. Python, DBMS" />
      <p className="muted-note">
        Your saved subjects and pending tasks will also be considered.
      </p>
      <button className="solid-action" disabled={busy}>
        {busy ? "Creating plan..." : "Generate my study plan"}
      </button>
    </form>
  );

  const renderQuiz = () => (
    <>
      <form className="panel form-panel" onSubmit={generateQuiz}>
        <h2>Generate a practice quiz</h2>
        <label>Subject</label>
        <input value={quizSubject} onChange={(e) => setQuizSubject(e.target.value)} placeholder="e.g. Artificial Intelligence" required />
        <label>Topic</label>
        <input value={quizTopic} onChange={(e) => setQuizTopic(e.target.value)} placeholder="e.g. Search Algorithms" required />
        <label>Difficulty</label>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
        <label>Number of questions</label>
        <select value={questionCount} onChange={(e) => setQuestionCount(e.target.value)}>
          <option value="5">5 Questions</option>
          <option value="10">10 Questions</option>
          <option value="15">15 Questions</option>
        </select>
        <button className="solid-action" disabled={busy}>
          {busy ? "Generating quiz..." : "Generate quiz"}
        </button>
      </form>

      {result?.quiz?.questions && (
        <section className="panel quiz-panel">
          <h2>{result.quiz.title}</h2>
          <p className="muted-note">{result.quiz.subject} · {result.quiz.topic} · {result.quiz.difficulty}</p>

          {result.quiz.questions.map((q, i) => (
            <div className="quiz-question" key={i}>
              <span className="eyebrow">QUESTION {i + 1}</span>
              <h3>{q.question}</h3>
              <div className="quiz-options">
                {(q.options || []).map((option, j) => (
                  <label className={Number(answers[i]) === j ? "selected" : ""} key={j}>
                    <input
                      type="radio"
                      name={`ai-q-${i}`}
                      checked={Number(answers[i]) === j}
                      onChange={() => setAnswers((old) => ({ ...old, [i]: j }))}
                      disabled={quizScore !== null}
                    />
                    {option}
                  </label>
                ))}
              </div>

              {quizScore && (
                <div className="muted-note">
                  <strong>
                    {Number(answers[i]) === Number(q.correctAnswer) ? "Correct" : "Correct answer: " + q.options[Number(q.correctAnswer)]}
                  </strong>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          ))}

          {!quizScore ? (
            <button className="solid-action" onClick={submitGeneratedQuiz} disabled={Object.keys(answers).length !== result.quiz.questions.length}>
              Submit answers
            </button>
          ) : (
            <div className="quiz-result">
              <strong>Your score: {quizScore.score}/{quizScore.total}</strong>
              <p>{saved ? "Your result has been saved." : "Your result is calculated."}</p>
            </div>
          )}
        </section>
      )}
    </>
  );

  const renderNotes = () => (
    <form className="panel form-panel" onSubmit={generateNotes}>
      <h2>AI Notes Assistant</h2>
      <label>Title (optional)</label>
      <input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Chapter or topic name" />
      <label>What should AI do?</label>
      <select value={noteAction} onChange={(e) => setNoteAction(e.target.value)}>
        <option value="summarize">Summarize notes</option>
        <option value="keypoints">Extract key points</option>
        <option value="flashcards">Create flashcards</option>
        <option value="questions">Generate important questions</option>
        <option value="revision">Create revision notes</option>
      </select>
      <label>Paste your study material</label>
      <textarea rows="9" value={noteContent} onChange={(e) => setNoteContent(e.target.value)} placeholder="Paste your chapter, notes or study material here..." required />
      <button className="solid-action" disabled={busy}>
        {busy ? "Working on your notes..." : "Generate"}
      </button>
    </form>
  );

  const renderExam = () => (
    <form className="panel form-panel" onSubmit={generateExamPlan}>
      <h2>Prepare for your examination</h2>
      <label>Subject</label>
      <input value={examSubject} onChange={(e) => setExamSubject(e.target.value)} placeholder="Enter subject name" required />
      <label>Exam date</label>
      <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
      <label>Daily study hours</label>
      <input type="number" min="1" max="16" value={dailyHours} onChange={(e) => setDailyHours(e.target.value)} required />
      <label>Syllabus / topics</label>
      <textarea rows="8" value={syllabus} onChange={(e) => setSyllabus(e.target.value)} placeholder="Paste your unit-wise syllabus..." required />
      <button className="solid-action" disabled={busy}>
        {busy ? "Preparing roadmap..." : "Create exam roadmap"}
      </button>
    </form>
  );

  const renderTwin = () => (
    <section className="panel form-panel">
      <h2>Understand your learning pattern</h2>
      <p className="muted-note">
        StudyTwin will analyze your saved subjects, notes, tasks and quiz results.
      </p>
      <button className="solid-action" onClick={generateTwin} disabled={busy}>
        {busy ? "Analyzing your activity..." : "Analyze my learning"}
      </button>
    </section>
  );

  const renderPerformance = () => (
    <section className="panel form-panel">
      <h2>Your academic performance</h2>
      <p className="muted-note">
        Generate an AI report using your saved task completion and quiz history.
      </p>
      <button className="solid-action" onClick={analyzePerformance} disabled={busy}>
        {busy ? "Analyzing performance..." : "Analyze performance"}
      </button>
    </section>
  );

  const renderResult = () => {
    if (!result || tool === "quiz") return null;

    const content =
      result.plan ||
      result.insights ||
      result.analysis ||
      result.result ||
      result;

    return (
      <section className="panel ai-result-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">GENERATED BY STUDYTWIN AI</span>
            <h2>Your result</h2>
          </div>
          <button className="outline-action" onClick={saveAIResultAsNote} disabled={busy || saved}>
            {saved ? "Saved ✓" : "Save as note"}
          </button>
        </div>
        <pre className="ai-result-content">
          {typeof content === "string" ? content : JSON.stringify(content, null, 2)}
        </pre>
      </section>
    );
  };

  return (
    <div className="ai-workspace">
      <div className="page-intro">
        <div>
          <span className="eyebrow">YOUR AI LEARNING TOOLS</span>
          <h1>AI Studio</h1>
          <p>Personalized tools to plan, practice, revise and improve.</p>
        </div>
      </div>

      <div className="ai-tool-grid">
        {tools.map(([id, icon, title, description]) => (
          <button
            key={id}
            className={`ai-tool-card ${tool === id ? "active" : ""}`}
            onClick={() => {
              setTool(id);
              setResult(null);
              setError("");
              setSaved(false);
              setQuizScore(null);
            }}
          >
            <span>{icon}</span>
            <strong>{title}</strong>
            <small>{description}</small>
          </button>
        ))}
      </div>

      {error && <div className="dashboard-message error">{error}</div>}

      {tool === "planner" && renderPlanner()}
      {tool === "quiz" && renderQuiz()}
      {tool === "notes" && renderNotes()}
      {tool === "twin" && renderTwin()}
      {tool === "exam" && renderExam()}
      {tool === "performance" && renderPerformance()}

      {renderResult()}
      {busy && <p className="muted-note">Please wait while StudyTwin AI prepares your result...</p>}
    </div>
  );
}