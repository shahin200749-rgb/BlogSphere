
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied! Token required.'
            });
        }

        const token = authHeader.split(' ')[1];

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is missing!');
            return res.status(500).json({
                message: 'JWT configuration error!'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {
        console.error('JWT VERIFICATION ERROR:', error.message);

        return res.status(401).json({
            message: 'Invalid or expired token!',
            error: error.message
        });
    }
};

module.exports = verifyToken;
