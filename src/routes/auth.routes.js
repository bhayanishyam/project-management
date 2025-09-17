import { Router } from "express"
import { changePassword, forgetPasswordRequest, getCurrentUserData, login, logoutUser, refreshAccessToken, registerUser, resendVerificationEmail, resetPassword, verifyEmail } from "../controllers/auth.controller.js"
import { validate } from "../middelwares/validatore.middelware.js"
import { changePasswordValidation, forgetPasswordValidation, loginUserValidation, registerUserValidation, resetPasswordValidation } from "../validatores/index.js"
import { authValidation } from "../middelwares/auth.middelware.js"

const router = Router()

router.post("/register", registerUserValidation(), validate, registerUser)
router.post("/login", loginUserValidation(), validate, login)
router.post("/forget-password", forgetPasswordValidation(), validate, forgetPasswordRequest)
router.post("/reset-password/:resetToken", resetPasswordValidation(), validate, resetPassword)


// secure routes
router.post("/logout", authValidation, logoutUser)
router.get("/current-user", authValidation, getCurrentUserData)
router.get("/change-password", changePasswordValidation(), validate, authValidation, changePassword)
router.post("/verify-email/:verificationToken", authValidation, verifyEmail)
router.post("/resend-email-verification", authValidation, resendVerificationEmail)
router.post("/refresh-access-token", authValidation, refreshAccessToken)

export default router