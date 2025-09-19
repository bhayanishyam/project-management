import { Router } from "express"
import { createTask, deleteTask, getProjectTask, getTask, updateTask } from "../controllers/task.controller.js"
import { authValidation } from "../middlewares/auth.middleware.js"
import { createTaskValidation } from "../validatores/index.js"
import { validate } from "../middlewares/validatore.middleware.js"

const routes = Router()

// secure route - only login user can access these routes
routes.get("/:projectId", authValidation, getProjectTask)
routes.get("/:projectId/t/:taskId", authValidation, getTask)
routes.post("/:projectId", createTaskValidation(), validate, authValidation, createTask)
routes.put("/:projectId/t/:taskId", authValidation, updateTask)
routes.delete("/:projectId/t/:taskId", authValidation, deleteTask)


export default routes 