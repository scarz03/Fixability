import { AsyncHandler } from "../util/asyncHandler.js";
import { ApiError } from "../util/ApiErrors.js";
import { User } from "../models/user.models.js";
import { ApiResponse } from "../util/ApiResponse.js";


const generateRefreshAndAccessToken = async (userId) => {

    try {
        const userDoc = await User.findById(userId)
        
        if(!userDoc){
            throw new ApiError(404, "user not found")
        }

        const refreshToken = userDoc.generateRefreshToken()
        const accessToken = userDoc.generateAccessToken()

        userDoc.refreshToken = refreshToken
        await userDoc.save({ validateBeforeSave: false })

        return { refreshToken, accessToken }

    } catch (error) {
        if (error instanceof ApiError) {
            throw error
        }
        throw new ApiError(502, "Something went wrong while generating access and refresh token")
    }
}

const registerUser = AsyncHandler(async (req, res) => {

    console.log("Step 1 start");

    const {fullname, username, password} = req.body || {};

    if(
        [fullname, username, password].some((fields) => 
            fields?.trim() === "")
    ){
        throw new ApiError(400, "All fields are required")
    }

    const existingUser = await User.findOne({
        username
    })
    if(existingUser){
        throw new ApiError(409, "user with username exists")
    }

    const user = await User.create({
        fullname,
        username,
        password
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if(!createdUser){
        throw new ApiError(500, "something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User Registered Successfully")
    )
})

const loginUser = AsyncHandler(async (req, res) => {

    console.log("step 2 start")

    const {username, password} = req.body

    if(!username || !password){
        throw new ApiError(400, "username and password is required")
    }

    const existingUser = await User.findOne({
        username
    })

    if(!existingUser){
        throw new ApiError(404, "User not found")
    }

    const passwordValidation = await existingUser.isPasswordCorrect(password)

    if(!passwordValidation){
        throw new ApiError(401, "password is incorrect")
    }

    const loggedInUser = await User.findById(existingUser._id).select("-password")

    const options = {
        httpOnly: true,
        secure: true
    }

    res
      .status(200)
      .json(
        new ApiResponse(
            200,
            {
                user: loggedInUser
            },
            "user loggedn in successfully"
        )
      )
})

export { registerUser,
        loginUser,
     };     
