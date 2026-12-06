
import LearningItem from "../models/LearningItem.js";

const safeUserId = (req) => req.user?._id || req.user?.id;

export const getOverview = async (req, res) => {
  try {
    const user = safeUserId(req);

    const items = await LearningItem.find({ user })
      .sort({ createdAt: -1 })
      .lean();

    const subjects = items
      .filter((x) => x.type === "subject")
      .map((x) => ({ ...x, name: x.name || x.title }));

    const notes = items.filter((x) => x.type === "note");
    const tasks = items.filter((x) => x.type === "task");
    const quizzes = items.filter((x) => x.type === "quiz");

    res.json({
      subjects,
      notes,
      tasks,
      quizzes,
      stats: {
        totalTasks: tasks.length,
        completedTasks: tasks.filter((x) => x.completed).length
      }
    });
  } catch (error) {
    console.error("getOverview:", error);
    res.status(500).json({
      message: "Unable to load learning data."
    });
  }
};

export const createSubject = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    if (name.length < 2) {
      return res.status(400).json({
        message: "Subject name must contain at least 2 characters."
      });
    }

    const item = await LearningItem.create({
      user: safeUserId(req),
      type: "subject",
      name
    });

    res.status(201).json({ subject: item });
  } catch (error) {
    console.error("createSubject:", error);
    res.status(500).json({
      message: "Unable to create subject."
    });
  }
};

export const createNote = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const content = String(req.body.content || "").trim();

    if (!title || !content) {
      return res.status(400).json({
        message: "Note title and content are required."
      });
    }

    if (content.length > 20000) {
      return res.status(400).json({
        message: "Note is too long (maximum 20,000 characters)."
      });
    }

    const item = await LearningItem.create({
      user: safeUserId(req),
      type: "note",
      title,
      content
    });

    res.status(201).json({ note: item });
  } catch (error) {
    console.error("createNote:", error);
    res.status(500).json({
      message: "Unable to save note."
    });
  }
};

export const createTask = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();

    if (!title) {
      return res.status(400).json({
        message: "Task title is required."
      });
    }

    const dueDate = req.body.dueDate
      ? new Date(req.body.dueDate)
      : null;

    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid due date."
      });
    }

    const item = await LearningItem.create({
      user: safeUserId(req),
      type: "task",
      title,
      dueDate
    });

    res.status(201).json({ task: item });
  } catch (error) {
    console.error("createTask:", error);
    res.status(500).json({
      message: "Unable to create study task."
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const item = await LearningItem.findOneAndUpdate(
      {
        _id: req.params.id,
        user: safeUserId(req),
        type: "task"
      },
      {
        $set: {
          completed: Boolean(req.body.completed)
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!item) {
      return res.status(404).json({
        message: "Study task not found."
      });
    }

    res.json({ task: item });
  } catch (error) {
    console.error("updateTask:", error);
    res.status(400).json({
      message: "Unable to update task."
    });
  }
};

export const createQuiz = async (req, res) => {
  try {
    const score = Number(req.body.score);
    const total = Number(req.body.total);

    if (
      !Number.isFinite(score) ||
      !Number.isFinite(total) ||
      total < 1 ||
      score < 0 ||
      score > total
    ) {
      return res.status(400).json({
        message: "Invalid quiz score."
      });
    }

    const item = await LearningItem.create({
      user: safeUserId(req),
      type: "quiz",
      title: String(req.body.title || "Practice quiz").slice(0, 120),
      score,
      total
    });

    res.status(201).json({ quiz: item });
  } catch (error) {
    console.error("createQuiz:", error);
    res.status(500).json({
      message: "Unable to save quiz result."
    });
  }
};

export const deleteItem = async (req, res) => {
  try {
    const type =
      req.params.kind === "subjects"
        ? "subject"
        : req.params.kind === "notes"
          ? "note"
          : null;

    if (!type) {
      return res.status(400).json({
        message: "This item cannot be deleted."
      });
    }

    const deleted = await LearningItem.findOneAndDelete({
      _id: req.params.id,
      user: safeUserId(req),
      type
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Item not found."
      });
    }

    res.json({ message: "Item deleted." });
  } catch (error) {
    console.error("deleteItem:", error);
    res.status(400).json({
      message: "Unable to delete item."
    });
  }
};
