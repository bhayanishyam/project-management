import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import jwt from "jsonwebtoken";
import { User } from "../modules/User.modules.js";

export const authValidation = asyncHandler(async (req, res, next) => {


    const token = req.header("Authorization").split(" ")[1]
    // console.log(token)
    if (!token) {
        throw new ApiError(401, "Access Token is missing")
    }

    const userData = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

    // console.log(((new Date().getTime() + 1) / 1000).toFixed() > userData.exp)
    if (((new Date().getTime() + 1) / 1000).toFixed() > userData.exp) {
        throw new ApiError(401, "AccessToken is expired")
    }

    if (!userData) {
        throw new ApiError(401, "AccessToken is not valid")
    }

    const user = await User.findById(userData._id).select("-password -refreshToken -refreshTokenExpiry -emailVerificationToken -emailVerificationExpiry")

    req.user = user
    next()



})