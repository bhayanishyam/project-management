import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import { connectDB } from "./src/db/index.js"
import healthCheckRoute from "./src/routes/healthcheck.routes.js"
import authRoute from "./src/routes/auth.routes.js"
import cookieParser from "cookie-parser"
import projectRoute from "./src/routes/project.routes.js"
import taskRoute from "./src/routes/task.routes.js"

dotenv.config({
    path: "./.env"
})

let port = process.env.PORT || 3000

const app = express()
// basic configration
app.use(cookieParser())
app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({
    extended: true, limit: "16kb"
}))
app.use(express.static("public"))


// cors config
app.use(cors({
    origin: process.env.ORIGIN_LIST?.split(",") || "http://localhost:5173",
    methods: ["POST", "GET", "PUT", "PATCH", "DELETE", "OPTION"],
    credential: true,
    allowedHeaders: ["Content-Type", "Authorization"]
}))


connectDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`Server is listening to PORT : 192.168.1.66:${port}`)
        })

    })


app.use("/api/v1", healthCheckRoute)
app.use("/api/v1/auth", authRoute)
app.use("/api/v1/project", projectRoute)
app.use("/api/v1/tasks", taskRoute)
