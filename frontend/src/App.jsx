import AIWorkspace from "./AIWorkspace";
import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";
import "./Auth.css";
import "./Dashboard.css";
import "./Theme.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API = "https://studytwin-backend-4xpn.onrender.com/api";

const features = [
  ["🧠", "AI Learning Twin", "Personalized learning recommendations based on your performance."],
  ["⚡", "Smart Study Planner", "Create adaptive daily and weekly study schedules."],
  ["✦", "AI Quiz Generator", "Practice questions and discover your weak topics."],
  ["📊", "Progress Analytics", "Track study hours, quiz scores and academic growth."],
  ["📚", "AI Notes Assistant", "Organize learning materials and revision notes."],
  ["👥", "Study Together", "Build consistent learning habits with your peers."]
];

const navItems = [
  ["overview", "▦", "Overview"],
  ["twin", "✦", "Learning Twin"],
  ["subjects", "▤", "My Subjects"],
  ["notes", "▧", "Study Notes"],
  ["assistant", "✧", "AI Assistant"],
  ["ai-studio", "✦", "AI Studio"],
  ["quiz", "✓", "Quizzes"],
  ["planner", "◷", "Study Planner"],
  ["analytics", "▥", "Analytics"],
  ["profile", "⚙", "My Profile"]
];

function readSession() {
  try {
    return {
      token: sessionStorage.getItem("studyTwinToken"),
      user: JSON.parse(sessionStorage.getItem("studyTwinUser") || "null")
    };
  } catch {
    return { token: null, user: null };
  }
}

async function request(path, token, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Something went wrong. Please try again."
    );
  }

  return data;
}

export default function App() {
  const [session, setSession] = useState(readSession);

  const [page, setPage] = useState(() =>
    session.token ? "dashboard" : "home"
  );

  const [section, setSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [busy, setBusy] = useState(false);

  const [data, setData] = useState({
    subjects: [],
    notes: [],
    tasks: [],
    quizzes: [],
    stats: {}
  });
  const [twinInsight, setTwinInsight] = useState("");
  const [twinBusy, setTwinBusy] = useState(false);
  const [twinError, setTwinError] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDate, setTaskDate] = useState("");

  
const initialChat = {
  id: String(Date.now()),
  title: "New Chat",
  messages: [
    {
      role: "assistant",
      content: "Hi! I'm your StudyTwin study assistant. Ask me to explain a concept, make a revision plan, or suggest what to study next."
    }
  ],
  updatedAt: new Date().toISOString()
};

const [chatSessions, setChatSessions] = useState(() => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("studytwin_chat_sessions") || "[]"
    );
    return Array.isArray(saved) && saved.length ? saved : [initialChat];
  } catch {
    return [initialChat];
  }
});

const [activeChatId, setActiveChatId] = useState(() => {
  try {
    return localStorage.getItem("studytwin_active_chat") || null;
  } catch {
    return null;
  }
});

const [chatInput, setChatInput] = useState("");
const [chatBusy, setChatBusy] = useState(false);

const activeChat =
  chatSessions.find((item) => item.id === activeChatId) ||
  chatSessions[0];

const chat = activeChat?.messages || [];


  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  
useEffect(() => {
  localStorage.setItem(
    "studytwin_chat_sessions",
    JSON.stringify(chatSessions)
  );
}, [chatSessions]);

useEffect(() => {
  if (activeChat?.id && activeChatId !== activeChat.id) {
    setActiveChatId(activeChat.id);
  }
}, [activeChat, activeChatId]);

useEffect(() => {
  if (activeChatId) {
    localStorage.setItem("studytwin_active_chat", activeChatId);
  }
}, [activeChatId]);


const createNewChat = () => {
  if (chatBusy) return;

  const newSession = {
    id: String(Date.now()),
    title: "New Chat",
    messages: [
      {
        role: "assistant",
        content: "Hi! I'm your StudyTwin study assistant. Ask me to explain a concept, make a revision plan, or suggest what to study next."
      }
    ],
    updatedAt: new Date().toISOString()
  };

  setChatSessions((old) => [newSession, ...old]);
  setActiveChatId(newSession.id);
  setChatInput("");
};

const openChat = (id) => {
  if (chatBusy) return;
  setActiveChatId(id);
  setChatInput("");
};

  const navigate = (next) => {
    setPage(next);
    setMessage("");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showMessage = useCallback((text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  }, []);

  const loadDashboard = useCallback(async (token = session.token) => {
    if (!token) return;

    try {
      const result = await request("/learning/overview", token);

      setData({
        subjects: result.subjects || [],
        notes: result.notes || [],
        tasks: result.tasks || [],
        quizzes: result.quizzes || [],
        stats: result.stats || {}
      });
    } catch (error) {
      showMessage(error.message);
    }
  }, [session.token, showMessage]);
const generateTwinInsight = async () => {
  setTwinBusy(true);
  setTwinError("");
  setTwinInsight("");

  try {
    const response = await request("/ai/twin", session.token, {
      method: "POST",
      body: JSON.stringify({
        subjects: data.subjects,
        notes: data.notes.map(note => ({
          title: note.title,
          content: note.content?.slice(0, 1000)
        })),
        tasks: data.tasks,
        quizzes: data.quizzes,
        stats: data.stats
      })
    });

    const insights = response.insights;

    if (!insights) {
      throw new Error("AI returned an empty learning insight.");
    }

    const formattedInsight = [
      `## Your Learning Overview\n${insights.overview || "Not enough data yet."}`,
      `## Your Strengths\n${(insights.strengths || []).map(item => `- ${item}`).join("\n")}`,
      `## Areas to Improve\n${(insights.weaknesses || []).map(item => `- ${item}`).join("\n")}`,
      `## Personalized Recommendations\n${(insights.recommendations || []).map(item => `- ${item}`).join("\n")}`,
      `## Suggested Next Topics\n${(insights.nextTopics || []).map(item => `- ${item}`).join("\n")}`,
      `## Your Weekly Goal\n${insights.weeklyGoal || ""}`,
      `## Motivation\n${insights.motivation || ""}`
    ].join("\n\n");

    setTwinInsight(formattedInsight);

  } catch (error) {
    setTwinError(error.message);
  } finally {
    setTwinBusy(false);
  }
};

 useEffect(() => {
  if (!session.token) return;

  let cancelled = false;

  request("/learning/overview", session.token)
    .then((result) => {
      if (cancelled) return;

      setData({
        subjects: result.subjects || [],
        notes: result.notes || [],
        tasks: result.tasks || [],
        quizzes: result.quizzes || [],
        stats: result.stats || {}
      });
    })
    .catch((error) => {
      if (!cancelled) {
        showMessage(error.message);
      }
    });

  return () => {
    cancelled = true;
  };
}, [session.token, showMessage]);

  const finishAuth = (result) => {
    const token = result.token;
    const user = result.user;

    sessionStorage.setItem("studyTwinToken", token);
    sessionStorage.setItem("studyTwinUser", JSON.stringify(user));

    setSession({ token, user });
    setPassword("");
    setConfirmPassword("");
    setPage("dashboard");
    setSection("overview");

    showMessage("Welcome to StudyTwin! Your account is ready.", "success");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (name.trim().length < 2) {
      return showMessage("Please enter your full name.");
    }

    if (password.length < 8) {
      return showMessage("Password must contain at least 8 characters.");
    }

    if (password !== confirmPassword) {
      return showMessage("Passwords do not match.");
    }

    if (!course || !semester) {
      return showMessage("Please select your course and semester.");
    }

    setBusy(true);

    try {
      const result = await request("/auth/register", null, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          course,
          semester: Number(semester)
        })
      });

      finishAuth(result);
    } catch (error) {
      showMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      const result = await request("/auth/login", null, {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password
        })
      });

      finishAuth(result);
    } catch (error) {
      showMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = (e) => {
    e.preventDefault();
    showMessage(
      "Password reset is not enabled yet. Please contact the administrator to recover your account."
    );
  };

  const logout = () => {
    sessionStorage.removeItem("studyTwinToken");
    sessionStorage.removeItem("studyTwinUser");

    setSession({ token: null, user: null });

    setData({
      subjects: [],
      notes: [],
      tasks: [],
      quizzes: [],
      stats: {}
    });

    navigate("home");
  };

  const addSubject = async (e) => {
    e.preventDefault();

    if (!subjectName.trim()) return;

    try {
      await request("/learning/subjects", session.token, {
        method: "POST",
        body: JSON.stringify({ name: subjectName.trim() })
      });

      setSubjectName("");
      await loadDashboard();
      showMessage("Subject added successfully.", "success");
    } catch (error) {
      showMessage(error.message);
    }
  };

  const addNote = async (e) => {
    e.preventDefault();

    if (!noteTitle.trim() || !noteBody.trim()) return;

    try {
      await request("/learning/notes", session.token, {
        method: "POST",
        body: JSON.stringify({
          title: noteTitle.trim(),
          content: noteBody.trim()
        })
      });

      setNoteTitle("");
      setNoteBody("");
      await loadDashboard();
      showMessage("Note saved successfully.", "success");
    } catch (error) {
      showMessage(error.message);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();

    if (!taskTitle.trim()) return;

    try {
      await request("/learning/tasks", session.token, {
        method: "POST",
        body: JSON.stringify({
          title: taskTitle.trim(),
          dueDate: taskDate || null
        })
      });

      setTaskTitle("");
      setTaskDate("");
      await loadDashboard();
      showMessage("Study task added.", "success");
    } catch (error) {
      showMessage(error.message);
    }
  };

  const toggleTask = async (task) => {
    try {
      await request(`/learning/tasks/${task._id}`, session.token, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed })
      });

      await loadDashboard();
    } catch (error) {
      showMessage(error.message);
    }
  };

  const deleteItem = async (kind, id) => {
    try {
      await request(`/learning/${kind}/${id}`, session.token, {
        method: "DELETE"
      });

      await loadDashboard();
    } catch (error) {
      showMessage(error.message);
    }
  };


const sendChat = async (e) => {
  e.preventDefault();

  if (!chatInput.trim() || chatBusy || !activeChat) return;

  const question = chatInput.trim();
  const chatId = activeChat.id;

  setChatInput("");
  setChatBusy(true);

  const userMessage = {
    role: "user",
    content: question
  };

  setChatSessions((old) =>
    old.map((item) =>
      item.id === chatId
        ? {
            ...item,
            title:
              item.messages.length === 1
                ? question.slice(0, 35) +
                  (question.length > 35 ? "..." : "")
                : item.title,
            messages: [...item.messages, userMessage],
            updatedAt: new Date().toISOString()
          }
        : item
    )
  );

  try {
    const result = await request("/ai/chat", session.token, {
      method: "POST",
      body: JSON.stringify({
        message: question,
        subjects: data.subjects.map((s) => s.name),
        tasks: data.tasks.map((t) => ({
          title: t.title,
          completed: t.completed
        }))
      })
    });

    const assistantMessage = {
      role: "assistant",
      content:
        result.answer ||
        "I couldn't generate an answer. Please try again."
    };

    setChatSessions((old) =>
      old.map((item) =>
        item.id === chatId
          ? {
              ...item,
              messages: [...item.messages, assistantMessage],
              updatedAt: new Date().toISOString()
            }
          : item
      )
    );
  } catch (error) {
    setChatSessions((old) =>
      old.map((item) =>
        item.id === chatId
          ? {
              ...item,
              messages: [
                ...item.messages,
                {
                  role: "assistant",
                  content: `Sorry, I couldn't connect to the AI assistant. ${error.message}`
                }
              ],
              updatedAt: new Date().toISOString()
            }
          : item
      )
    );
  } finally {
    setChatBusy(false);
  }
};


  const quiz = useMemo(() => [
    {
      q: "Which data structure follows the LIFO principle?",
      options: ["Queue", "Stack", "Tree", "Graph"],
      answer: 1,
      topic: "Data Structures"
    },
    {
      q: "Which language is commonly used for data analysis and machine learning?",
      options: ["HTML", "CSS", "Python", "XML"],
      answer: 2,
      topic: "Python"
    },
    {
      q: "What does SQL stand for?",
      options: [
        "Structured Query Language",
        "Simple Question List",
        "System Quality Logic",
        "Sequential Queue Language"
      ],
      answer: 0,
      topic: "DBMS"
    },
    {
      q: "Which protocol provides reliable, connection-oriented data transfer?",
      options: ["UDP", "IP", "TCP", "DNS"],
      answer: 2,
      topic: "Networking"
    },
    {
      q: "Which algorithmic technique solves a problem by combining subproblem solutions?",
      options: [
        "Greedy only",
        "Dynamic programming",
        "Linear search",
        "Hashing"
      ],
      answer: 1,
      topic: "Algorithms"
    }
  ], []);

  const submitQuiz = async () => {
    const score = quiz.reduce(
      (n, q, i) => n + (Number(quizAnswers[i]) === q.answer ? 1 : 0),
      0
    );

    setQuizResult({ score, total: quiz.length });

    try {
      await request("/learning/quizzes", session.token, {
        method: "POST",
        body: JSON.stringify({
          title: "StudyTwin Quick Practice",
          score,
          total: quiz.length
        })
      });

      await loadDashboard();
    } catch {
      // The quiz result remains available locally.
    }
  };

  return (
    <div className="app">
      {page === "home" && (
        <>
          <header className="navbar">
            <button
              className="brand brand-button"
              onClick={() => navigate("home")}
            >
              <span className="brand-icon">S</span>
              <span>
                Study<span className="brand-highlight">Twin</span>
              </span>
            </button>

            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? "✕" : "☰"}
            </button>

            <nav className={menuOpen ? "nav-links open" : "nav-links"}>
              <a href="#home">Home</a>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
              <a href="#about">About</a>
            </nav>

            <div className="nav-actions">
              <button
                className="login-link nav-text-button"
                onClick={() => navigate("login")}
              >
                Log in
              </button>

              <button
                className="nav-cta"
                onClick={() => navigate("signup")}
              >
                Get Started ↗
              </button>
            </div>
          </header>

          <main>
            <section className="hero section-container" id="home">
              <div className="hero-content">
                <div className="announcement">
                  <span className="announcement-dot"></span>
                  YOUR PERSONAL AI LEARNING COMPANION ✦
                </div>

                <h1>
                  Study smarter.
                  <br />
                  Grow <span className="gradient-text">faster.</span>
                  <br />
                  Achieve more.
                </h1>

                <p className="hero-description">
                  Meet your AI-powered learning twin. Understand your strengths,
                  improve your weaknesses and build a smarter study routine
                  designed around you.
                </p>

                <div className="hero-buttons">
                  <button
                    className="primary-button"
                    onClick={() => navigate("signup")}
                  >
                    Start learning free →
                  </button>

                  <a href="#features" className="secondary-button">
                    Explore features ↗
                  </a>
                </div>

                <div className="hero-trust">
                  <div className="avatar-stack">
                    <span>Y</span>
                    <span>A</span>
                    <span>S</span>
                    <span>+</span>
                  </div>

                  <div>
                    <strong>Learn at your own pace</strong>
                    <small>One learning journey. Designed around you.</small>
                  </div>
                </div>
              </div>

              <div className="hero-visual">
                <div className="visual-glow"></div>

                <div className="dashboard-window">
                  <div className="window-top">
                    <div className="window-dots">
                      <i></i><i></i><i></i>
                    </div>

                    <span>STUDYTWIN / YOUR LEARNING SPACE</span>
                    <span className="window-status">● LIVE</span>
                  </div>

                  <div className="dashboard-content">
                    <div className="preview-sidebar">
                      <div className="mini-brand">S.</div>
                      <span className="side-active">▦</span>
                      <span>◷</span>
                      <span>▤</span>
                      <span>✧</span>
                      <span>⚙</span>
                    </div>

                    <div className="preview-main">
                      <div className="preview-heading">
                        <div>
                          <small>YOUR LEARNING JOURNEY</small>
                          <h3>Good morning, Learner! ☀️</h3>
                        </div>
                        <div className="profile-circle">ST</div>
                      </div>

                      <div className="preview-welcome">
                        <div>
                          <span className="small-label">YOUR LEARNING TWIN</span>
                          <h3>You're making progress.</h3>
                          <p>Keep showing up. Every session counts.</p>
                        </div>
                        <div className="twin-symbol">✦</div>
                      </div>

                      <div className="stat-grid">
                        <div className="stat-card">
                          <span>📖 Study hours</span>
                          <strong>24.5h</strong>
                          <small>Weekly activity</small>
                        </div>

                        <div className="stat-card">
                          <span>🎯 Quiz average</span>
                          <strong>82%</strong>
                          <small>Practice performance</small>
                        </div>

                        <div className="stat-card">
                          <span>🔥 Study streak</span>
                          <strong>7 days</strong>
                          <small>Keep it going!</small>
                        </div>
                      </div>

                      <div className="preview-bottom">
                        <div className="subject-card">
                          <div className="subject-heading">
                            <strong>Subject progress</strong>
                            <span>View all ↗</span>
                          </div>

                          {[
                            ["Python Programming", "82%", 82],
                            ["Database Management", "68%", 68],
                            ["Computer Networks", "54%", 54]
                          ].map(([subject, score, width]) => (
                            <div className="progress-item" key={subject}>
                              <div className="progress-label">
                                <span>{subject}</span>
                                <strong>{score}</strong>
                              </div>
                              <div className="progress-track">
                                <div
                                  className="progress-fill"
                                  style={{ width: `${width}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="ai-tip">
                          <span>✦ AI INSIGHT</span>
                          <h4>Your next focus</h4>
                          <p>
                            Spend more time on Computer Networks to improve your
                            mastery.
                          </p>
                          <a href="#features">Explore insight →</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="floating-note">
                  <span>✦</span>
                  <div>
                    <strong>Personalized for you</strong>
                    <small>Your twin learns with you.</small>
                  </div>
                </div>
              </div>
            </section>

            <section className="trust-strip section-container">
              <p>ONE PLATFORM. YOUR COMPLETE LEARNING JOURNEY.</p>
              <div>
                <span>✦ Adaptive learning</span>
                <span>✦ Smart recommendations</span>
                <span>✦ Progress tracking</span>
                <span>✦ AI-powered insights</span>
              </div>
            </section>

            <section
              className="features-section section-container"
              id="features"
            >
              <div className="section-heading">
                <span className="eyebrow">✦ EVERYTHING YOU NEED</span>
                <h2>
                  Your studies, <span className="gradient-text">reimagined.</span>
                </h2>
                <p>
                  A smarter way to learn, practice and improve. Everything works
                  together to make your learning journey personal.
                </p>
              </div>

              <div className="feature-grid">
                {features.map(([icon, title, description], index) => (
                  <article className="feature-card" key={title}>
                    <div className="feature-top">
                      <div className="feature-icon">{icon}</div>
                      <span className="feature-number">0{index + 1}</span>
                    </div>

                    <span className="feature-tag">STUDYTWIN FEATURE</span>
                    <h3>{title}</h3>
                    <p>{description}</p>

                    <button
                      className="feature-link"
                      onClick={() => navigate("signup")}
                    >
                      Explore feature <span>→</span>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <section className="how-section" id="how-it-works">
              <div className="section-container">
                <div className="section-heading">
                  <span className="eyebrow">✦ SIMPLE BY DESIGN</span>
                  <h2>
                    Three steps to{" "}
                    <span className="gradient-text">smarter learning.</span>
                  </h2>
                  <p>
                    Let your learning twin help you understand how you learn
                    best.
                  </p>
                </div>

                <div className="steps-grid">
                  {[
                    ["01", "👤", "Create your profile", "Tell StudyTwin about your subjects, academic goals and study routine."],
                    ["02", "🧠", "Learn and practice", "Study, take quizzes and let your learning twin understand your progress."],
                    ["03", "🚀", "Improve continuously", "Receive personalized recommendations and build better learning habits."]
                  ].map(([number, icon, title, description]) => (
                    <div className="step-card" key={number}>
                      <span className="step-number">{number}</span>
                      <div className="step-icon">{icon}</div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="cta-section section-container" id="get-started">
              <div className="cta-card">
                <div className="cta-decoration">✦</div>
                <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
                <h2>
                  Ready to meet your
                  <br />
                  <span>learning twin?</span>
                </h2>
                <p>
                  Take control of your learning journey. Build smarter habits
                  and make every study session count.
                </p>
                <button
                  className="primary-button"
                  onClick={() => navigate("signup")}
                >
                  Get started →
                </button>
                <small>Study smarter. Not harder.</small>
              </div>
            </section>

            <footer className="footer section-container" id="about">
              <button
                className="brand brand-button"
                onClick={() => navigate("home")}
              >
                <span className="brand-icon">S</span>
                <span>
                  Study<span className="brand-highlight">Twin</span>
                </span>
              </button>

              <p>Made for curious minds and ambitious learners.</p>
              <span>© 2026 StudyTwin. All rights reserved.</span>
            </footer>
          </main>
        </>
      )}

      {page === "login" && (
        <AuthLayout navigate={navigate}>
          <div className="auth-heading">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h1>
              Good to see you <span>again.</span>
            </h1>
            <p>Continue your learning journey with StudyTwin.</p>
          </div>

          <form className="auth-form" onSubmit={handleLogin}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="password-label">
              <label>Password</label>
              <button type="button" onClick={() => navigate("forgot")}>
                Forgot password?
              </button>
            </div>

            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {message && (
              <div className={`form-message ${messageType}`}>{message}</div>
            )}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait..." : "Log in to StudyTwin →"}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?{" "}
            <button onClick={() => navigate("signup")}>Create account</button>
          </div>
        </AuthLayout>
      )}

      {page === "signup" && (
        <AuthLayout navigate={navigate}>
          <div className="auth-heading">
            <span className="auth-eyebrow">START YOUR JOURNEY</span>
            <h1>
              Create your <span>learning twin.</span>
            </h1>
            <p>Set up your student profile and begin learning smarter.</p>
          </div>

          <form className="auth-form" onSubmit={handleRegister}>
            <label>Full name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="auth-two-columns">
              <div>
                <label>Course</label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  required
                >
                  <option value="">Select course</option>
                  <option value="BCA">BCA</option>
                  <option value="BCA AIML">BCA (AI/ML)</option>
                  <option value="BTech">B.Tech</option>
                  <option value="MCA">MCA</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label>Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  required
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label>Password</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label>Confirm password</label>
            <div className="password-field">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>

            {message && (
              <div className={`form-message ${messageType}`}>{message}</div>
            )}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Creating account..." : "Create my account →"}
            </button>

            <small className="terms-note">
              By creating an account, you agree to use StudyTwin responsibly.
            </small>
          </form>

          <div className="auth-switch">
            Already have an account?{" "}
            <button onClick={() => navigate("login")}>Log in</button>
          </div>
        </AuthLayout>
      )}

      {page === "forgot" && (
        <AuthLayout navigate={navigate}>
          <div className="auth-heading">
            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
            <h1>
              Forgot your <span>password?</span>
            </h1>
            <p>
              Enter your email address to begin the password recovery process.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleForgot}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {message && (
              <div className={`form-message ${messageType}`}>{message}</div>
            )}

            <button className="auth-submit" type="submit">
              Continue →
            </button>
          </form>

          <div className="auth-switch">
            Remember your password?{" "}
            <button onClick={() => navigate("login")}>Back to login</button>
          </div>
        </AuthLayout>
      )}

      {page === "dashboard" && session.user && (
        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <button
              className="dashboard-brand brand-button"
              onClick={() => setSection("overview")}
            >
              <span className="brand-icon">S</span>
              <span>
                Study<span className="brand-highlight">Twin</span>
              </span>
            </button>
            <div className="sidebar-label">LEARNING SPACE</div>

            <nav className="dashboard-nav">
              {navItems.map(([key, icon, label]) => (
                <button
                  key={key}
                  className={
                    section === key
                      ? "dashboard-nav-item active"
                      : "dashboard-nav-item"
                  }
                  onClick={() => setSection(key)}
                >
                  <span>{icon}</span>
                  {label}
                </button>
              ))}
            </nav>

            {session.user.role === "admin" && (
              <button
                className={
                  section === "admin"
                    ? "dashboard-nav-item active"
                    : "dashboard-nav-item"
                }
                onClick={() => setSection("admin")}
              >
                <span>♙</span>
                Admin Panel
              </button>
            )}

            <div className="sidebar-bottom">
              <div className="sidebar-user">
                <div className="user-avatar">
                  {(session.user.name || "S").slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <strong>{session.user.name}</strong>
                  <small>{session.user.role || "Student"}</small>
                </div>
              </div>

              <button className="sidebar-logout" onClick={logout}>
                ↪ Log out
              </button>
            </div>
          </aside>

          <main className="dashboard-main">
            <header className="dashboard-topbar">
              <div>
                <span className="eyebrow">YOUR PERSONAL LEARNING SPACE</span>
                <p>Welcome back, {session.user.name} 👋</p>
              </div>

              <button
                className="topbar-profile"
                onClick={() => setSection("profile")}
              >
                {(session.user.name || "S").slice(0, 1).toUpperCase()}
              </button>
            </header>

            <div className="dashboard-content-area">
              {message && (
                <div className={`dashboard-message ${messageType}`}>
                  {message}
                  <button onClick={() => setMessage("")}>×</button>
                </div>
              )}

              {section === "overview" && (
                <>
                  <PageIntro
                    eyebrow="YOUR LEARNING JOURNEY"
                    title="Dashboard Overview"
                    subtitle="A clear view of your learning activity and next steps."
                  />

                  <div className="welcome-panel">
                    <div>
                      <span className="eyebrow">✦ YOUR LEARNING TWIN</span>
                      <h2>Small steps create big progress.</h2>
                      <p>
                        Keep learning consistently. Your StudyTwin workspace
                        grows with your activity.
                      </p>
                    </div>
                    <div className="welcome-symbol">✦</div>
                  </div>

                  <div className="metric-grid">
                    <Metric
                      icon="▤"
                      label="Subjects"
                      value={data.subjects.length}
                      hint="Your learning areas"
                    />
                    <Metric
                      icon="▧"
                      label="Study notes"
                      value={data.notes.length}
                      hint="Saved notes"
                    />
                    <Metric
                      icon="◷"
                      label="Pending tasks"
                      value={data.tasks.filter((t) => !t.completed).length}
                      hint="Tasks to complete"
                    />
                    <Metric
                      icon="✓"
                      label="Quiz attempts"
                      value={data.quizzes.length}
                      hint="Saved practice results"
                    />
                  </div>

                  <div className="dashboard-two-column">
                    <section className="panel">
                      <div className="panel-heading">
                        <div>
                          <h2>Upcoming study tasks</h2>
                          <p>Your next learning actions</p>
                        </div>
                        <button
                          className="text-action"
                          onClick={() => setSection("planner")}
                        >
                          View planner →
                        </button>
                      </div>

                      {data.tasks.filter((t) => !t.completed).length ? (
                        data.tasks
                          .filter((t) => !t.completed)
                          .slice(0, 4)
                          .map((task) => (
                            <TaskRow
                              key={task._id}
                              task={task}
                              onToggle={() => toggleTask(task)}
                            />
                          ))
                      ) : (
                        <EmptyState
                          icon="◷"
                          title="No pending tasks"
                          text="Add a study task to organize your learning."
                        />
                      )}
                    </section>

                    <section className="panel">
                      <div className="panel-heading">
                        <div>
                          <h2>Recent subjects</h2>
                          <p>Your learning areas</p>
                        </div>
                        <button
                          className="text-action"
                          onClick={() => setSection("subjects")}
                        >
                          View all →
                        </button>
                      </div>

                      {data.subjects.length ? (
                        data.subjects.slice(0, 4).map((subject) => (
                          <div className="subject-row" key={subject._id}>
                            <span className="subject-row-icon">▤</span>
                            <strong>{subject.name}</strong>
                            <small>{subject.progress || 0}%</small>
                          </div>
                        ))
                      ) : (
                        <EmptyState
                          icon="▤"
                          title="No subjects yet"
                          text="Add your first subject to get started."
                        />
                      )}
                    </section>
                  </div>
                </>
              )}
{section === "twin" && (
  <>
    <PageIntro
      eyebrow="PERSONALIZED LEARNING"
      title="Your AI Learning Twin"
      subtitle="AI-powered recommendations based on your actual learning activity."
    />

    <div className="twin-feature-panel">
      <div className="twin-feature-icon">✦</div>
      <div>
        <span className="eyebrow">YOUR LEARNING PROFILE</span>
        <h2>Hello, {session.user?.name || "Learner"}!</h2>
        <p>
          Your Learning Twin analyses your subjects, saved notes,
          study tasks and quiz performance to recommend your next steps.
        </p>
      </div>
    </div>

    <div className="metric-grid">
      <Metric icon="▤" label="Subjects" value={data.subjects.length} hint="Learning areas" />
      <Metric icon="▧" label="Notes" value={data.notes.length} hint="Saved notes" />
      <Metric icon="◷" label="Pending tasks" value={data.tasks.filter(t => !t.completed).length} hint="Tasks remaining" />
      <Metric icon="✓" label="Quiz attempts" value={data.quizzes.length} hint="Saved results" />
    </div>

    <section className="panel recommendation-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">✦ AI PERSONALIZED ANALYSIS</span>
          <h2>Your learning insights</h2>
          <p>Recommendations generated using your saved learning data.</p>
        </div>
        <button
          className="solid-action"
          onClick={generateTwinInsight}
          disabled={twinBusy}
        >
          {twinBusy ? "Analysing..." : "Generate insights ↗"}
        </button>
      </div>

      {twinBusy && (
        <p className="muted-note">
          Your Learning Twin is analysing your study progress...
        </p>
      )}

      {twinError && (
        <div className="form-message error">{twinError}</div>
      )}

      {twinInsight && (
        <div className="twin-ai-response">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {twinInsight}
          </ReactMarkdown>
        </div>
      )}

      {!twinBusy && !twinInsight && !twinError && (
        <EmptyState
          icon="✦"
          title="Your AI insights are waiting"
          text="Generate insights to get personalized study recommendations."
        />
      )}
    </section>
  </>
)}

              {section === "subjects" && (
                <>
                  <PageIntro
                    eyebrow="ORGANIZE YOUR STUDIES"
                    title="My Subjects"
                    subtitle="Create and manage the subjects you are currently learning."
                  />

                  <form className="inline-create" onSubmit={addSubject}>
                    <input
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder="Enter a subject name"
                      required
                    />
                    <button className="solid-action">＋ Add subject</button>
                  </form>

                  <div className="content-card-grid">
                    {data.subjects.map((s) => (
                      <article className="content-card" key={s._id}>
                        <div className="card-icon">▤</div>
                        <h3>{s.name}</h3>
                        <p>{s.description || "Your subject workspace"}</p>
                        <div className="card-footer">
                          <span>{s.progress || 0}% progress</span>
                          <button onClick={() => deleteItem("subjects", s._id)}>
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {!data.subjects.length && (
                    <EmptyState
                      icon="▤"
                      title="No subjects added"
                      text="Use the box above to add your first subject."
                    />
                  )}
                </>
              )}

              {section === "notes" && (
                <>
                  <PageIntro
                    eyebrow="YOUR KNOWLEDGE SPACE"
                    title="Study Notes"
                    subtitle="Save important concepts and revision notes in one place."
                  />

                  <form className="panel form-panel" onSubmit={addNote}>
                    <h2>Create a note</h2>
                    <input
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Note title"
                      required
                    />
                    <textarea
                      value={noteBody}
                      onChange={(e) => setNoteBody(e.target.value)}
                      placeholder="Write your notes here…"
                      rows="4"
                      required
                    />
                    <button className="solid-action">Save note</button>
                  </form>

                  <div className="content-card-grid">
                    {data.notes.map((n) => (
                      <article className="content-card" key={n._id}>
                        <span className="eyebrow">STUDY NOTE</span>
                        <h3>{n.title}</h3>
                        <p className="note-preview">{n.content}</p>
                        <div className="card-footer">
                          <small>{new Date(n.createdAt).toLocaleDateString()}</small>
                          <button onClick={() => deleteItem("notes", n._id)}>
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {!data.notes.length && (
                    <EmptyState
                      icon="▧"
                      title="Your notes will appear here"
                      text="Create your first note using the form above."
                    />
                  )}
                </>
              )}

              {section === "assistant" && (
                <>
                  <PageIntro
                    eyebrow="STUDY SUPPORT"
                    title="Study Assistant"
                    subtitle="Ask for a simple explanation, study strategy or revision suggestion."
                  />

                  <div className="chat-panel">

<div className="chat-history-header">
  <h3>My Conversations</h3>
  <button
    type="button"
    className="solid-action"
    onClick={createNewChat}
    disabled={chatBusy}
  >
    + New Chat
  </button>
</div>

<div className="chat-history-list">
  {chatSessions.map((item) => (
    <button
      type="button"
      key={item.id}
      className={`chat-history-item ${
        activeChat?.id === item.id ? "active" : ""
      }`}
      onClick={() => openChat(item.id)}
      disabled={chatBusy}
    >
      <span>{item.title}</span>
    </button>
  ))}
</div>

                    <div className="chat-messages">
                      {chat.map((m, i) => (
                        <div className={`chat-bubble ${m.role}`} key={i}>
                          <span>{m.role === "assistant" ? "✦" : "You"}</span>
                        
                        <div className="chat-markdown">
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      pre: ({ children, ...props }) => {
        const codeText = String(
          children?.props?.children ?? ""
        ).replace(/\n$/, "");

        const copyCode = async () => {
          try {
            await navigator.clipboard.writeText(codeText);
          } catch (error) {
            console.error("Copy failed:", error);
          }
        };

        return (
          <div className="code-block-wrapper">
            <button
              type="button"
              className="copy-code-button"
              onClick={copyCode}
            >
              Copy Code
            </button>
            <pre {...props}>{children}</pre>
          </div>
        );
      }
    }}
  >
    {m.content}
  </ReactMarkdown>
</div>

                        </div>
                      ))}
                    </div>

                    <form className="chat-compose" onSubmit={sendChat}>
  <input
    value={chatInput}
    onChange={(e) => setChatInput(e.target.value)}
    placeholder="Ask a study question…"
    disabled={chatBusy}
  />
  <button className="solid-action" disabled={chatBusy || !chatInput.trim()}>
    {chatBusy ? "Thinking..." : "Send ↑"}
  </button>
</form>

                  <small className="muted-note">
  Powered by Gemini AI. Avoid sharing sensitive personal information.
</small>  
                  </div>
                </>
              )}
{section === "ai-studio" && (
  <AIWorkspace
    token={session.token}
    data={data}
    loadDashboard={loadDashboard}
  />
)}
              {section === "quiz" && (
                <>
                  <PageIntro
                    eyebrow="PRACTICE AND IMPROVE"
                    title="Quick Practice Quiz"
                    subtitle="Try these sample questions and check your score."
                  />

                  <div className="panel quiz-panel">
                    {quiz.map((q, i) => (
                      <div className="quiz-question" key={q.q}>
                        <span className="eyebrow">
                          QUESTION {i + 1} · {q.topic}
                        </span>
                        <h3>{q.q}</h3>

                        <div className="quiz-options">
                          {q.options.map((o, j) => (
                            <label
                              key={o}
                              className={
                                Number(quizAnswers[i]) === j ? "selected" : ""
                              }
                            >
                              <input
                                type="radio"
                                name={`q-${i}`}
                                checked={Number(quizAnswers[i]) === j}
                                onChange={() => {
                                  setQuizAnswers((a) => ({ ...a, [i]: j }));
                                  setQuizResult(null);
                                }}
                              />
                              {o}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      className="solid-action"
                      onClick={submitQuiz}
                      disabled={Object.keys(quizAnswers).length !== quiz.length}
                    >
                      Submit quiz
                    </button>

                    {quizResult && (
                      <div className="quiz-result">
                        <strong>
                          Your score: {quizResult.score}/{quizResult.total}
                        </strong>
                        <p>
                          {quizResult.score === quizResult.total
                            ? "Excellent work!"
                            : "Review the topics you missed and try again."}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {section === "planner" && (
                <>
                  <PageIntro
                    eyebrow="BUILD A CONSISTENT ROUTINE"
                    title="Study Planner"
                    subtitle="Add tasks, set a due date and mark each task when complete."
                  />

                  <form
                    className="inline-create planner-form"
                    onSubmit={addTask}
                  >
                    <input
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="What do you need to study?"
                      required
                    />
                    <input
                      type="date"
                      value={taskDate}
                      onChange={(e) => setTaskDate(e.target.value)}
                    />
                    <button className="solid-action">＋ Add task</button>
                  </form>

                  <section className="panel">
                    <div className="panel-heading">
                      <div>
                        <h2>All study tasks</h2>
                        <p>
                          {data.tasks.filter((t) => !t.completed).length} remaining
                        </p>
                      </div>
                    </div>

                    {data.tasks.length ? (
                      data.tasks.map((t) => (
                        <TaskRow
                          key={t._id}
                          task={t}
                          onToggle={() => toggleTask(t)}
                        />
                      ))
                    ) : (
                      <EmptyState
                        icon="◷"
                        title="Your planner is empty"
                        text="Add your first study task above."
                      />
                    )}
                  </section>
                </>
              )}

              {section === "analytics" && (
                <>
                  <PageIntro
                    eyebrow="MEASURE YOUR PROGRESS"
                    title="Learning Analytics"
                    subtitle="A summary of your saved learning activity."
                  />

                  <div className="metric-grid">
                    <Metric
                      icon="▤"
                      label="Subjects"
                      value={data.subjects.length}
                      hint="Added subjects"
                    />
                    <Metric
                      icon="▧"
                      label="Notes"
                      value={data.notes.length}
                      hint="Saved notes"
                    />
                    <Metric
                      icon="✓"
                      label="Tasks completed"
                      value={data.tasks.filter((t) => t.completed).length}
                      hint={`of ${data.tasks.length} tasks`}
                    />
                    <Metric
                      icon="✦"
                      label="Quizzes taken"
                      value={data.quizzes.length}
                      hint="Saved attempts"
                    />
                  </div>

                  <section className="panel">
                    <h2>Recent quiz attempts</h2>

                    {data.quizzes.length ? (
                      data.quizzes.map((q) => (
                        <div className="subject-row" key={q._id}>
                          <strong>{q.title || "Practice quiz"}</strong>
                          <small>
                            {q.score}/{q.total} · {Math.round((q.score / q.total) * 100)}%
                          </small>
                        </div>
                      ))
                    ) : (
                      <EmptyState
                        icon="✓"
                        title="No quiz data yet"
                        text="Complete a practice quiz to see your results here."
                      />
                    )}
                  </section>
                </>
              )}

              {section === "profile" && (
                <>
                  <PageIntro
                    eyebrow="ACCOUNT SETTINGS"
                    title="My Profile"
                    subtitle="Your StudyTwin account details."
                  />

                  <div className="panel profile-panel">
                    <div className="profile-large">
                      {(session.user?.name || "S").slice(0, 1).toUpperCase()}
                    </div>

                    <h2>{session.user?.name}</h2>
                    <p>{session.user?.email}</p>

                    <div className="profile-details">
                      <span>
                        Course
                        <strong>{session.user?.course || "Not provided"}</strong>
                      </span>
                      <span>
                        Semester
                        <strong>{session.user?.semester || "Not provided"}</strong>
                      </span>
                      <span>
                        Account role
                        <strong>{session.user?.role || "student"}</strong>
                      </span>
                    </div>

                    <button className="outline-action" onClick={logout}>
                      Log out of StudyTwin
                    </button>
                  </div>
                </>
              )}

              {section === "admin" && session.user?.role === "admin" && (
                <>
                  <PageIntro
                    eyebrow="ADMINISTRATION"
                    title="Admin Panel"
                    subtitle="Administrative overview for the StudyTwin platform."
                  />

                  <div className="metric-grid">
                    <Metric
                      icon="♙"
                      label="Student accounts"
                      value="—"
                      hint="Admin reporting endpoint pending"
                    />
                    <Metric
                      icon="▤"
                      label="Subjects"
                      value="—"
                      hint="Platform-wide summary pending"
                    />
                  </div>

                  <div className="panel">
                    <h2>Admin tools</h2>
                    <p className="muted-note">
                      Role-protected admin reporting and user-management APIs
                      are a separate backend milestone. This panel is a
                      placeholder until those endpoints are added.
                    </p>
                  </div>
                </>
              )}
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

function AuthLayout({ children, navigate }) {
  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one"></div>
      <div className="auth-decoration auth-decoration-two"></div>

      <div className="auth-back">
        <button onClick={() => navigate("home")}>
          ← Back to homepage
        </button>
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          <span className="brand-icon">S</span>
          <span>
            Study<span className="brand-highlight">Twin</span>
          </span>
        </div>
        {children}
      </div>

      <p className="auth-footer">
        © 2026 StudyTwin · Your personal AI learning companion
      </p>
    </main>
  );
}

function Metric({ icon, label, value, hint }) {
  return (
    <article className="metric-card">
      <span className="metric-icon">{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <p>{hint}</p>
      </div>
    </article>
  );
}

function PageIntro({ eyebrow, title, subtitle }) {
  return (
    <div className="page-intro">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="empty-state">
      <span>{icon}</span>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function TaskRow({ task, onToggle }) {
  return (
    <div className={`task-row ${task.completed ? "done" : ""}`}>
      <button className="task-check" onClick={onToggle}>
        {task.completed ? "✓" : ""}
      </button>
      <div>
        <strong>{task.title}</strong>
        <small>
          {task.dueDate
            ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
            : "No due date"}
        </small>
      </div>
      <span className="task-status">
        {task.completed ? "Completed" : "Pending"}
      </span>
    </div>
  );
}

