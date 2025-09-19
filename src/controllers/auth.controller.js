import { ApiError } from "../utils/api-error.js"
import { asyncHandler } from "../utils/async-handler.js"
import { ApiResponse } from "../utils/api-response.js"
import { User } from "../modules/User.modules.js"
import { emailVerification, forgotPasswordEmail, sendMail } from "../utils/email.js"
import crypto from "crypto"
import jwt from "jsonwebtoken"

// helper function to generate Access and Refresh token
const generateAccessAndRefreshToken = async (userId) => {

    try {
        const user = await User.findById(userId)
        const accessToken = await user.generateAccessToken()
        const refreshToken = await user.generateRefreshToken()

        user.refreshToken = refreshToken;
        // console.log(accessToken, refreshToken)
        user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }
    } catch (error) {
        throw new ApiError(500, "something wrong while generating AccessToken and RefreshToken")
    }
}

// Route :POST /api/v1/user/auth/registration
// Registering new user
const registerUser = asyncHandler(async (req, res) => {
    const { email, username, password, role } = req.body

    // check user is existed or not
    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    })

    // throw error if user is exist
    if (existedUser) {
        throw new ApiError(409, "Try different username or email, this allrady existed")
    }

    // create a new user 
    const user = await User.create({
        email,
        username,
        password,
        isEmailVerify: false
    })

    // Generate Temp Token
    const { unHashToken, hashToken, tokenExpiry } = user.generateTempToken()
    // console.log(unHashToken, hashToken, tokenExpiry)

    user.emailVerificationToken = hashToken
    user.emailVerificationExpiry = tokenExpiry

    user.save({ validateBeforeSave: false })

    // call the function to generate and save refreshToken and generate AccessToken
    generateAccessAndRefreshToken(user._id)

    // send the email
    await sendMail({
        email: user?.email,
        subject: "Verify you email",
        mailgenContent: emailVerification(
            user?.username,
            `${req.protocol}://${req.host}/api/v1/user/verify-email/${unHashToken}`
        )
    })


    // filter the response data
    const createdUser = await User.findById(user?._id).select("-password -refreshToken -refreshTokenExpiry -emailVerificationToken -emailVerificationExpiry")

    // check the createdUser 
    if (!createdUser) {
        throw new ApiError(500, "something wrong while register the user")
    }

    // send the response to user
    res.status(201).
        json(new ApiResponse(200, "User created successfully and email verification mail send to your email!", createdUser))


})


// Route :POST /api/v1/user/auth/login
// Login 
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body

    if (!email) {
        throw new ApiError(400, "Email is required")
    }

    // check user is exist or not
    const user = await User.findOne({ email })

    if (!user) {
        throw new ApiError(404, "User not fount")
    }

    // check the user password is correct or not
    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(400, "Wrong User Credential")
    }

    // generate Tokens and send to user

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

    const options = {
        httpOnly: true,
        secure: true
    }

    // filter the response data
    const loginUser = await User.findById(user?._id).select("-password -refreshToken -refreshTokenExpiry -emailVerificationToken -emailVerificationExpiry")

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, "User Login successfully", {
                loginUser, accessToken,
                refreshToken
            }),

        )

})

// Route :POST /api/v1/user/auth/logout
// logout
const logoutUser = asyncHandler(async (req, res) => {
    const user = req.user

    // find the user and update the refresh token to empty

    await User.findByIdAndUpdate(user._id, {
        $set: { refreshToken: "" }
    },
        { new: true })

    // clear the cookies
    const options = {
        httpOnly: true,
        secure: true
    }

    return res.status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, "User Logout successfully"))
})


// Route : GET /api/v1/user/auth/current-user
// get the current user data
const getCurrentUserData = asyncHandler(async (req, res) => {
    // console.log(req.user)
    return res.status(200).json(new ApiResponse(200, "Successfully Fetch the current user data", req.user))
})

// Route : Post /api/v1/user/auth/resend-email-verification
// Resend email verification
const resendVerificationEmail = asyncHandler(async (req, res) => {

    // console.log("user Id ", req.user._id)
    const user = await User.findById(req.user._id)

    if (!user) {
        throw new ApiError(404, "User not exist")
    }

    if (user.isEmailVerified) {
        throw new ApiError(409, "user is already verified ")
    }

    const { unHashToken, hashToken, tokenExpiry } = user.generateTempToken()

    user.emailVerificationToken = hashToken;
    user.emailVerificationExpiry = tokenExpiry;

    await user.save({ validateBeforeSave: false })

    // send email
    await sendMail({
        email: user.email,
        subject: "Verify you email",
        mailgenContent: emailVerification(user.username,
            `${req.protocol}://${req.host}/api/v1/auth/verify-email/${unHashToken}`
        )
    })

    return res.status(200).json(new ApiResponse(200, "Email Verification mail send successfully"))

})

// Route :POST /api/v1/user/auth/verify-email/:verificationToken
// Verify the user email
const verifyEmail = asyncHandler(async (req, res) => {
    const { verificationToken } = req.params

    if (!verificationToken) {
        throw new ApiError(400, "Email Verification Token is missing")
    }

    // convert the unHash token to hash token 
    const hashToken = crypto.createHash("sha256").update(verificationToken).digest("hex")

    const user = await User.findOne({
        emailVerificationExpiry: hashToken,
        emailVerificationExpiry: { $gt: Date.now() }
    })

    if (!user) {
        throw new ApiError(400, "Token is invalid or expired")
    }

    user.emailVerificationExpiry = undefined
    user.emailVerificationToken = undefined


    // update the email verification status
    user.isEmailVerified = true;

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, "Successfully verify the user email",
        req.user
    ))
})


// Route : POST /api/v1/user/auth/forget-password
// send the email to the user email for reset the password
const forgetPasswordRequest = asyncHandler(async (req, res) => {
    const { email } = req.body

    if (!email) {
        throw new ApiError(401, "Email is required")
    }

    // check the user is exist of not
    const user = await User.findOne({ email })

    if (!user) {
        throw new ApiError(404, "User not fount")
    }


    // generate the token and sand in email 
    const { unHashToken, hashToken, tokenExpiry } = user.generateTempToken()

    user.forgetPasswordToken = hashToken
    user.forgetPasswordExpiry = tokenExpiry

    user.save({ validateBeforeSave: false })

    // send the mail 
    await sendMail({
        email,
        subject: "Reset you password",
        mailgenContent: forgotPasswordEmail(user.username,
            `${process.env.FORGET_PASSWORD_REDIRECT_URL}{unHashToken}`
        )
    })

    return res.status(200).json(new ApiResponse(200, "Password reset link send to you email"))
})

// Route : POST /api/v1/auth/reset-password/:resetToken
// Reset the password
const resetPassword = asyncHandler(async (req, res) => {
    const { newPassword } = req.body
    const { resetToken } = req.params

    const hashToken = crypto.createHash("sha256").update(resetToken).digest("hex")

    const user = await User.findOne({
        forgetPasswordToken: hashToken,
        forgetPasswordExpiry: { $gt: Date.now() }
    })

    if (!user) {
        throw new ApiError(401, "Token is invalid or expired")
    }

    user.forgetPasswordExpiry = undefined
    user.forgetPasswordToken = undefined

    user.password = newPassword

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(
        new ApiResponse(200, "password updated successfully")
    )



})

// Route : Post /api/v1/auth/change-password
// change the password
const changePassword = asyncHandler(async (req, res) => {

    const { oldPassword, newPassword } = req.body

    const user = await User.findById(req.user._id)

    const isPasswordCorrect = user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Your Old Password is not correct")
    }

    user.password = newPassword

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, "Your Password changed successfully"))

})

// Route : POST /api/v1/auth/refresh-access-token
// generate new access token and send to front end
// send refreshToken into body
const refreshAccessToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body

    if (!refreshToken) {
        throw new ApiError(401, "refreshToken is missing")
    }

    const decodedUser = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
    const user = User.findOne({
        refreshToken: refreshToken,
    })

    if (!user || ((new Date().getTime() + 1) / 1000).toFixed() < decodedUser.exp) {
        throw new ApiError(401, "refreshToken is expired or not valid")
    }

    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshToken(user._id)

    const options = {
        httpOnly: true,
        secure: true
    }

    // filter the response data
    const loginUser = await User.findById(user?._id).select("-password -refreshToken -refreshTokenExpiry -emailVerificationToken -emailVerificationExpiry")

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(200, "User Login successfully", {
                loginUser, accessToken,
                newRefreshToken
            }),

        )


})

export {
    registerUser,
    login,
    logoutUser,
    getCurrentUserData,
    verifyEmail,
    resendVerificationEmail,
    forgetPasswordRequest,
    resetPassword,
    changePassword,
    refreshAccessToken
}