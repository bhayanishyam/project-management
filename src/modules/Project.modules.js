import mongoose, { Schema } from "mongoose"

const projectSchema = new Schema({
    title: {
        type: String,
        require: [true, "Project title is required"],
        trim: true
    },
    description: {
        type: String,
        require: [true, "Project description is required"],
        trim: true
    },

    members: {
        type: Array({
            role: { type: String },
            userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
        })
    }
    ,
    memberCounts: {
        type: Number,
        default: 0
    },
    admin: {
        type: mongoose.Schema.Types?.ObjectId,
        ref: "User",
        require: true
    }
}, {
    timestamp: true
})

projectSchema.pre("save", async function (next) {
    if (!this.isModified("members")) return next()
    this.memberCounts = this.members.length
    next()
})

export const Projects = mongoose.model("Project", projectSchema)