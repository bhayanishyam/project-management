class ApiError extends Error {


    constructor(
        statusCode,
        message,
        data,
        stack,
        error
    ) {
        super(message)
        this.statusCode = statusCode;
        this.message = message;
        this.error = error;
        this.data = data;

        if (stack) {
            this.stack = stack
        } else {
            Error.captureStackTrace(this, this.constructor)
        }
    }
}


export { ApiError }