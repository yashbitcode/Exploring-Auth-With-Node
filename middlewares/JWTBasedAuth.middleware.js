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

const ensureAuth = async (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "you must be authenticated" });
    next();
};

const setRouteRestriction = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role)
            res.status(401).json({
                error: "You are not authorized to access this resource",
            });

        next();
    };
};

module.exports = {
    userJWTBasedAuth,
    ensureAuth,
    setRouteRestriction
};
