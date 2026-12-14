
import jwt from 'jsonwebtoken';

const authenticateToken = (req, res, next) => {

    // Retrieve token from request headers
    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            message: 'No token provided'
        });
    }

    // Verify token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {

        if (err) {
            return res.status(403).json({
                message: 'Invalid or expired token'
            });
        }

        // Attach user information to request
        req.user = decoded;

        next();
    });
};

export default authenticateToken;
