import mongoose, { Schema } from "mongoose"

const taskSchema = new Schema({
    title: {
        type: String,
        require: [true, "Task Title is required"]
    },
    description: {
        type: String,
        require: [true, "Task Description required"]
    },
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        require: true
    },
    parentTaskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task"
    },
    status: {
        type: String,
        enum: ["to-do", "in-progress", "done"],
        default: "to-do"
    },
    creatorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        require: true
    },
    assignee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, {
    timestamps: true
})


export const Tasks = new mongoose.model("Task", taskSchema)