
import mongoose from "mongoose";

const learningItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    type: {
      type: String,
      enum: ["subject", "note", "task", "quiz"],
      required: true,
      index: true
    },

    name: {
      type: String,
      trim: true
    },

    title: {
      type: String,
      trim: true
    },

    content: {
      type: String,
      trim: true
    },

    description: {
      type: String,
      trim: true
    },

    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    dueDate: {
      type: Date,
      default: null
    },

    completed: {
      type: Boolean,
      default: false
    },

    score: {
      type: Number,
      min: 0
    },

    total: {
      type: Number,
      min: 1
    }
  },
  { timestamps: true }
);

const LearningItem =
  mongoose.models.LearningItem ||
  mongoose.model("LearningItem", learningItemSchema);

export default LearningItem;
