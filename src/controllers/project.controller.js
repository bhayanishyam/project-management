import mongoose from "mongoose";
import { Projects } from "../modules/Project.modules.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";


// Route : GET /api/v1/project/
// Get all project 
const getAllProjects = asyncHandler(async (req, res) => {

    const projects = await Projects.find(
        {
            admin: { $eq: req.user._id }
        }
    )

    return res.status(200).json(new ApiResponse(200, "All project request fetch successfully", projects))

})


// Route: POST /api/v1/project/
// Create a project
const createProject = asyncHandler(async (req, res) => {
    const { title, description, members } = req.body

    // create a new project 
    const project = await Projects.create({
        title,
        description,
        members,
        admin: req.user._id
    })

    if (!project) {
        throw new ApiError(403, "something wrong while create a project")
    }

    return res.status(201).json(new ApiResponse(201, "New Project created successfully", project))
})

// Route: GET /api/v1/project/:projectId
// Get the all detail of project using projectId
const getProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params

    const project = await Projects.findById(projectId)

    if (!project) {
        throw new ApiError(404, "Project not found")
    }

    return res.status(200).json(new ApiResponse(200, "Project details fetch required successfully", project))
})

// Route: PUT /api/v1/project/:projectId
// Update the project title and description
const updateProject = asyncHandler(async (req, res) => {
    const { title, description } = req.body

    const updatedProjectData = {}
    if (title) updatedProjectData.title = title
    if (description) updatedProjectData.description = description


    // Update project a new project 
    const project = await Projects.findByIdAndUpdate(req.params.projectId, {
        $set: updatedProjectData
    }, { new: true })

    if (!project) {
        throw new ApiError(403, "Fail to update the project details")
    }

    return res.status(201).json(new ApiResponse(201, "Project details updated successfully", project))
})

// Route: DELETE /api/v1/project/:projectId
// Delete project
const deleteProject = asyncHandler(async (req, res) => {

    // Delete project  
    const project = await Projects.findByIdAndDelete(req.params.projectId)

    if (!project) {
        throw new ApiError(403, "Fail to delete the project details")
    }

    return res.status(201).json(new ApiResponse(201, "Project Deleted successfully", project))
})


// Members 


// Route : POST /api/v1/project/:projectId/members
// Add new members into project
const addMembers = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const { newMembers } = req.body

    if (newMembers === 0) {
        throw new ApiError(403, "Members Id is missing .")
    }

    const project = await Projects.findById(projectId)

    // check user is a member of project or not
    newMembers.map((item) => {
        if (project.members.includes(item.userId)) {
            throw new ApiError(403, "User is already member of project")
        }
    })

    const updatedProject = await Projects.updateOne({ _id: projectId }, {
        $push: { members: newMembers }
    })


    if (!updatedProject) {
        throw new ApiError(403, "Fail access the project members details")
    }

    return res.status(201).json(new ApiResponse(201, "New members added successfully", updatedProject))
})



// Route : GET /api/v1/project/:projectId/members
// Get all Project members
const getProjectMembers = asyncHandler(async (req, res) => {
    const { projectId } = req.params

    const membersData = await Projects.aggregate([
        { $match: { "_id": new mongoose.Types.ObjectId(projectId) } },
        {
            $lookup: {
                from: "users",
                localField: "members.userId",
                foreignField: "_id",
                as: "membersData"
            },
        },
        { $project: { "membersData.password": 0, "membersData.refreshToken": 0, "membersData.refreshTokenExpiry": 0, "membersData.emailVerificationToken": 0, "membersData.emailVerificationExpiry": 0 } },

        { $limit: 1 }

    ])

    // console.log(membersData)


    if (!membersData) {
        throw new ApiError(403, "Fail access the project members details")
    }

    return res.status(201).json(new ApiResponse(201, "Project members details fetch successfully", membersData))
})



// Route : PUT /api/v1/project/:projectId/members/:userId
// Update member role
const updateMemberRole = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params
    const { newRole } = req.body


    const updatedProject = await Projects.updateOne({
        _id: new mongoose.Types.ObjectId(projectId),
        "members.userId": new mongoose.Types.ObjectId(userId)
    },
        {
            $set: {
                "members.$.role": newRole
            }
        })



    if (!updatedProject) {
        throw new ApiError(403, "Fail access the project members details")
    }

    return res.status(201).json(new ApiResponse(201, "Member Role updated successfully", updatedProject))
})


// Route : DELETE /api/v1/project/:projectId/members/:userId
// Delete member role
const deleteMemberRole = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params

    const updatedProject = await Projects.updateOne({
        _id: new mongoose.Types.ObjectId(projectId),
    },
        {
            $pull: {
                members: { userId: new mongoose.Types.ObjectId(userId) }
            }
        })



    if (!updatedProject) {
        throw new ApiError(403, "Fail access the project members details")
    }

    return res.status(201).json(new ApiResponse(201, "Member Role updated successfully", updatedProject))
})


export { getAllProjects, createProject, getProject, updateProject, deleteProject, getProjectMembers, addMembers, updateMemberRole, deleteMemberRole }