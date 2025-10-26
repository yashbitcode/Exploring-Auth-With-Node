const db = require("../db/index");
const { usersSession, usersTable } = require("../db/schema");
const { eq } = require("drizzle-orm");

const userSessionBasedAuth = async (req, res, next) => {
    try {
        const sessionId = req.get("sessionId");
        const [data] = await db
            .select({
                sessionId: usersSession.id,
                userId: usersTable.id,
                name: usersTable.name,
                email: usersTable.email,
            })
            .from(usersSession)
            .rightJoin(usersTable, eq(usersSession.userId, usersTable.id))
            .where(eq(usersSession.id, sessionId));

        if (data) req.user = data;
        next();
    } catch (error) {
        res.status(400).json({
            error: "Invalid session id",
        });
    }
};

module.exports = {
    userSessionBasedAuth
};