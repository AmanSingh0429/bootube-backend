

const asyncHandler = (handler) => {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((error) => {
      next(error)
    })
  }
}


// const asyncHandler = (handler)=> async (req,res,next) =>{
//   try {
//     await handler(req,res,next)
//   } catch (error) {

//   }
// }
export default asyncHandler