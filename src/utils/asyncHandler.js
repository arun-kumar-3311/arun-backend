const asynceHandler = (requestHandler) => {
    return (req, res, next) => {  // req, res , next is a http request
         Promise.resolve(requestHandler(req,res,next)).catch((error) => {
            next(error)
        })
    }
}

export {asynceHandler}
    
    
           
    
// const asyncHandler = (func) => { () => {}}

// const asyncHandler = (fn) => async(req, res, next) => {
//     try {
//             await fn(req,res,next);
//     } catch(error) {   //it is error object thrown by throw new ApiError
//         res.status(err.code || 500).json({
//             success: false,
//             message: err.message
//         })
//     }
// }