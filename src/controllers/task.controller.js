import { Tasks } from "../modules/Task.modules.js"
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import mongoose from "mongoose"


// Route : GET api/v1/tasks/:projectId
// get all project Task
const getProjectTask = asyncHandler(async (req, res) => {
    const { projectId } = req.params

    const task = await Tasks.aggregate([
        {
            $match: {
                projectId: new mongoose.Types.ObjectId(projectId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "creatorId",
                foreignField: "_id",
                as: "creatorData",
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "assignee",
                foreignField: "_id",
                as: "userData",
            },
        },
        {
            $lookup: {
                from: "projects",
                localField: "projectId",
                foreignField: "_id",
                as: "projectData",
            },
        },
        {
            $project: {
                "creatorData.username": 1,
                "creatorData._id": 1,
                "creatorData.avatar": 1,
                "creatorData.email": 1,
                "userData.username": 1,
                "userData._id": 1,
                "userData.avatar": 1,
                "userData.email": 1,
                title: 1,
                description: 1,
                status: 1,
                "projectData.title": 1,
                "projectData.description": 1,
                "projectData._id": 1
            },
        },
    ])

    if (!task) {
        throw new ApiError(409, "Error while fetching project task")
    }

    return res.status(200).json(new ApiResponse(200, "Project Task fetch successfully", task))

})


// Route : POST api/v1/tasks/:projectId
// Create a task

const createTask = asyncHandler(async (req, res) => {
    const { title,
        description,
        assignee
    } = req.body

    const { projectId } = req.params
    const creatorId = req.user._id


    const task = await Tasks.create({
        title,
        description,
        assignee,
        projectId,
        creatorId
    })

    if (!task) {
        throw new ApiError(409, "Something wrong while creating task")
    }

    return res.status(201)
        .json(new ApiResponse(201, "New task created successfully", task))
})


// Route : GET api/v1/tasks/:projectId/t/:taskId
// Get task details
const getTask = asyncHandler(async (req, res) => {
    const { taskId, projectId } = req.params

    const task = await Tasks.aggregate([
        {
            $match: {
                projectId: new mongoose.Types.ObjectId(projectId),
                _id: new mongoose.Types.ObjectId(taskId),
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "creatorId",
                foreignField: "_id",
                as: "creatorData",
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "assignee",
                foreignField: "_id",
                as: "userData",
            },
        },
        {
            $lookup: {
                from: "projects",
                localField: "projectId",
                foreignField: "_id",
                as: "projectData",
            },
        },
        {
            $project: {
                "creatorData.username": 1,
                "creatorData._id": 1,
                "creatorData.avatar": 1,
                "creatorData.email": 1,
                "userData.username": 1,
                "userData._id": 1,
                "userData.avatar": 1,
                "userData.email": 1,
                title: 1,
                description: 1,
                status: 1,
                "projectData.title": 1,
                "projectData.description": 1,
                "projectData._id": 1
            },
        },
    ])

    if (!task) {
        throw new ApiError(404, "Tak not found")
    }

    return res.status(200).json(new ApiResponse(200, "Task fetch successfully", task))


})


// Route : PUT api/v1/tasks/:projectId/t/:taskId
// Create a task

const updateTask = asyncHandler(async (req, res) => {
    const { title,
        description,
        assignee,
        status
    } = req.body

    // const updatedData = {}


    const { projectId, taskId } = req.params
    const creatorId = req.user._id

    // check if task is exist or not

    const task = await Tasks.findOne({
        _id: taskId,
        creatorId: creatorId,
        projectId: projectId
    })

    console.log(task)
    if (!task) {
        throw new ApiError(404, "Task not found")
    }

    // updated the task
    // console.log(updatedData)

    // const task = await Tasks.findByIdAndUpdate(taskId,
    //     {
    //         updatedData
    //     })

    if (title) task.title = title
    if (description) task.description = description
    if (assignee) task.assignee = assignee
    if (status) task.status = status

    task.save({ validateBeforeSave: false })

    // if (!task) {
    //     new ApiError(409, "Something wrong while updating task details")
    // }

    return res.status(200)
        .json(new ApiResponse(200, "Task updated successfully", task))
})



// Route : DELETE api/v1/tasks/:projectId/t/:taskId
// Delete the main task and corresponding subtask

const deleteTask = asyncHandler(async (req, res) => {

    const { projectId, taskId } = req.params
    const creatorId = req.user._id

    // check if task is exist or not

    const task = await Tasks.findOne({
        _id: taskId,
        creatorId: creatorId,
        projectId: projectId
    })

    if (!task) {
        throw new ApiError(404, "Task not found")
    }

    // task = undefined
    const isDeleted = await Tasks.findByIdAndDelete(task._id)

    if(!isDeleted){
        throw new ApiError(500, "something wrong while deleting task")
    }



    return res.status(200)
        .json(new ApiResponse(200, "Task delete successfully", isDeleted))
})



export {
    getProjectTask,
    getTask,
    createTask,
    updateTask,
    deleteTask
}