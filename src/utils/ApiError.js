class ApiError extends Error {   //it inherits the property from built-in class(Error) bcz Error class does not provide statuscode , success, errors
    constructor(
        statusCode,
        message = "something went wrong",
        errors = [],  //It stores additional error message
        // eg:- new ApiError(
        //             400,
        //             "Validation failed",
        //             ["Email is required", "Password is too short"]   // it is additional error message
        //         );
        stack = "" 

    ) {
        super(message)  //passing the error message in parent class(Error) constructor
        this.statusCode = statusCode,
        this.message = message,  //we already pass message in parent class , so do not necessary to do it again
        this.data = null,     //it is used for maintain consistency in code
        this.errors = errors,
        this.success = false   // it is used for maintain consistentency in reponse
        
        if (stack) {
            this.stack= stack
        } else {
            Error.captureStackTrace(this, this.constructor)
            //here this: current ApiError class  object 
            //     this.constructor : ApiError class constructor
        }
    }
}

export {ApiError}



/*
example :-
if(!user) {
    throw new ApiError(404,"user not found")  // it creates an object error an throws this error object which is handled by a wrror handler
}

error handler like:
const errorHandler = (err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        success: err.success,
        message: err.message
    });
};
*/