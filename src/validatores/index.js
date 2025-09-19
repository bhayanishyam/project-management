import { body } from "express-validator"

const registerUserValidation = () => {
    return [body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is not perfect"),
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required")
        .toLowerCase()
        .isLength({ min: 3 })
        .withMessage("Username must have 3 characters"),
    body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8 })
        .withMessage("Password must be 8 characters")]

}

const loginUserValidation = () => {
    return [body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is not perfect"),
    body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8 })
        .withMessage("Password must be 8 characters")]

}

const forgetPasswordValidation = () => {
    return [body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is not perfect")]
}


const resetPasswordValidation = () => {
    return [
        body("newPassword")
            .trim()
            .notEmpty()
            .withMessage("Password is required")
            .isLength({ min: 8 })
            .withMessage("Password must be 8 characters")]

}


const changePasswordValidation = () => {
    return [body("oldPassword")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8 })
        .withMessage("Password must be 8 characters"),
    body("newPassword")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8 })
        .withMessage("Password must be 8 characters")]

}


// project validation

const createProjectValidation = () => {
    return [body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required"),
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
    ]

}


// Task validation

const createTaskValidation = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Title is required"),
        body("description")
            .trim()
            .notEmpty()
            .withMessage("Description is required"),
    ]
}

export {
    registerUserValidation,
    loginUserValidation,
    forgetPasswordValidation,
    resetPasswordValidation,
    changePasswordValidation,
    createProjectValidation,
    createTaskValidation
}