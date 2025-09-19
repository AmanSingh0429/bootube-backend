import asyncHandler from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const registerUser = asyncHandler(async (req, res) => {

  // GET USER DETAILS FROM FRONT END
  const { fullName, email, username, password } = req.body
  console.log("email ", email)

  // VALIDATION NOT EMPTY
  if ([fullName, email, username, password].some((field) => field?.trim() == "")) {
    throw new ApiError(400, "All fields are required")
  }

  // CHECK IF USER ALREADY EXISTS: USERNAME, EMAIL
  const existedUser = await User.findOne({
    $or: [{ username }, { email }]
  })
  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists")
  }
  console.log("req.files at user controller ", req.files)
  console.log("req.files.avatar at user controller ", req.files.avatar)
  console.log("req.files.avatar[0].path at user controller ", req.files?.avatar[0]?.path)

  // CHECK FOR IMAGES, CHECK FOR AVATAR
  const avatarLocalPath = req.files?.avatar[0]?.path
  console.log("avatarLocalPath", avatarLocalPath)
  let coverImageLocalPath;
  if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
    coverImageLocalPath = req.files.coverImage[0].path
  }
  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar is required at local")
  }

  // UPLOAD THEM TO CLOUDINARY, AVATAR 
  const avatar = await uploadOnCloudinary(avatarLocalPath)
  const coverImage = await uploadOnCloudinary(coverImageLocalPath)

  if (!avatar) {
    throw new ApiError(400, "Avatar is required")
  }
  console.log("avatar ", avatar)
  console.log("coverImage ", coverImage)

  // CREATE USER OBJECT - CREATE ENTRY IN DB
  const user = await User.create({
    fullName,
    avatar: avatar.url,
    coverImage: coverImage?.url || "",
    username: username.toLowerCase(),
    password,
    email,
  })

  // REMOVE PASS AND REFRESH TOKEN 
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  )

  // CHECK FOR USER CREATION 
  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while creating the user")
  }

  // RETURN RESPONSE
  return res.status(201).json(
    new ApiResponse(200, createdUser, "User Registered Successfully")
  )

})

export { registerUser }