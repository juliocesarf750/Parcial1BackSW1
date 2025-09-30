import jwt from 'jsonwebtoken';



export const tokenSign = async (user) => {
    return jwt.sign(
        {
            id:user.id,
            email:user.email,
            nombre:user.nombre
        },
        process.env.JWT_SECRET,
        {expiresIn:"12h"}
    )
}

export const verifyToken = async (token) => {
    try{
     return jwt.verify(token, process.env.JWT_SECRET)
    }catch(error){
       return null
    }
}