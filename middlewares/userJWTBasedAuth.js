const jwt = require("jsonwebtoken");

const userJWTBasedAuth = async (req, res, next) => {
    try {
        const tokenHeader = req.get("authorization");
        if (!tokenHeader) return next();
        if (!tokenHeader.startsWith("Bearer")) throw Error("Bearer Missing");

        const decoded = jwt.verify(
            tokenHeader.split(" ")[1],
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
};

module.exports = {
    userJWTBasedAuth,
};
