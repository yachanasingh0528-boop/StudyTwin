
import express from "express";
import protect from "../middleware/authMiddleware.js";
import * as controller from "../controllers/learningController.js";

const router = express.Router();

router.use(protect);

router.get("/overview", controller.getOverview);

router.post("/subjects", controller.createSubject);

router.post("/notes", controller.createNote);

router.post("/tasks", controller.createTask);

router.patch("/tasks/:id", controller.updateTask);

router.post("/quizzes", controller.createQuiz);

router.delete("/:kind/:id", controller.deleteItem);

export default router;
