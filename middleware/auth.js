import { verifyToken } from "../helpers/generateToken.js";

export const checkAuth = async (req, res, next) => {
    try {
        /*const authHeader = req.headers.authorization;
        
        // Verificar si el encabezado Authorization está presente
        if (!authHeader) {
            return res.status(401).json({ msg: 'No token provided' });
        }

        // Verificar que el formato del token sea correcto (debería ser "Bearer <token>")
        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ msg: 'Invalid token format' });
        }

        // Verificar el token usando la función verifyToken
        const tokenData = await verifyToken(token);
        console.log(tokenData);*/
        
      //  if (tokenData && tokenData.id) {
            next();  // Si el token es válido, continuar con la siguiente función middleware
        //} else {
        //    return res.status(403).json({ msg: 'No tienes acceso, contacta con el administrador' });
       // }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ msg: 'Error en el servidor' });
    }
};
