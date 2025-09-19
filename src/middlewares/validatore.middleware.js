import {validationResult} from "express-validator"
import {ApiError} from "../utils/api-error.js"


export const validate = (req, res, next) => {
    const errors = validationResult(req)
    if(errors.isEmpty()){
        return next()
    }

    const extractError = []
    errors.array().map((error) => extractError.push({[error.path] : error.msg}))

    throw new ApiError(422, "Received data is not valid", extractError)    

}