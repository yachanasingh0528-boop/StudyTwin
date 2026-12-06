import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  chatWithAI,
  generateStudyPlan,
  generateQuiz,
  assistWithNotes,
  generateTwinInsights,
  generateExamPlan,
  analyzePerformance
} from "../controllers/aiController.js";

const router = express.Router();

// All AI routes require login
router.use(protect);

// Existing AI chat
router.post("/chat", chatWithAI);

// AI personalized planner
router.post("/planner", generateStudyPlan);

// AI quiz generator
router.post("/quiz", generateQuiz);

// AI notes assistant
router.post("/notes", assistWithNotes);

// Personalized learning twin
router.post("/twin", generateTwinInsights);

// Exam preparation assistant
router.post("/exam-plan", generateExamPlan);

// Academic performance analysis
router.post("/performance", analyzePerformance);

export default router;