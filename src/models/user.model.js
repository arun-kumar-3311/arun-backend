import mongoose from "mongoose"
import bcrypt from "bcryptjs"   //bcrypt is a password hashing library used to store safe password on database
import jwt from "jsonwebtoken"   //jwt is a token authentication mechanism used to generate and verify token 


const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        fullName: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        password: {
            type: String,
            required: [true, "password is required"]
        },
        avatar: {
            type: String ,   //cloudinary url
            required:true 
        },
        coverImg: {
            type: String  //cloudinary url
        },
        watchHistory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video"
        },
        refreshToken: {
            type: String
        }

    },{timestamps: true}
)


userSchema.pre("save",async function() { //when we use async fucntion for middleware we don't need next() it automatically retruns a promise once it resolves it goes on another. if we use both we got error in this
    if(!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password,10);   //this refers to the current document(user) being saved in database
})

userSchema.methods.generateAccessToken = function() {
    return jwt.sign(    //jwt.sign method is used to generate token
        {                     
            _id: this._id,
            email: this.email,
            username: this.username,
            fullName: this.fullName
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
};
userSchema.methods.generateRefreshToken = function() {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

userSchema.methods.isPasswordCorrect = async function(password) {  //here methods is a custom instance  methods for a schema
    // these method available for document create using userSchema
    //note-> isPasswordCorrect is a method name give by programmer it may be different example : .passwordChecker
    return await bcrypt.compare(password,this.password)
}

export const User = mongoose.model("User",userSchema);