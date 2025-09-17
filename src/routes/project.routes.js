import { Router } from "express"
import { addMembers, createProject, deleteMemberRole, deleteProject, getAllProjects, getProject, getProjectMembers, updateMemberRole, updateProject } from "../controllers/project.controller.js"
import { authValidation } from "../middelwares/auth.middelware.js"
import { createProjectValidation } from "../validatores/index.js"
import { validate } from "../middelwares/validatore.middelware.js"


const routes = Router()

// secure route - only login user can access these routes
routes.get("/", authValidation, getAllProjects)
routes.post("/", createProjectValidation(), validate, authValidation, createProject)
routes.get("/:projectId", authValidation, getProject)
routes.put("/:projectId", authValidation, updateProject)
routes.delete("/:projectId", authValidation, deleteProject)

// Members
routes.get("/:projectId/members", authValidation, getProjectMembers)
routes.post("/:projectId/members", authValidation, addMembers)
routes.put("/:projectId/members/:userId", authValidation, updateMemberRole)
routes.delete("/:projectId/members/:userId", authValidation, deleteMemberRole)

export default routes 