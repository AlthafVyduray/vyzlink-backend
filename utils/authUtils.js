import jwt from "jsonwebtoken"
import bcrypt from 'bcryptjs'


export const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

export const comparePassword = async (password, hashed) => {
    return await bcrypt.compare(password, hashed)
}

export const generateToken = (user, role) => {
    return jwt.sign(
        { id: user._id, role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    )
}