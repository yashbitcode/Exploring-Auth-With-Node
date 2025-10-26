
const { createHmac } = require("node:crypto");
const db = require("../db/index");
const { usersTable, usersSession } = require("../db/schema");
const { eq } = require("drizzle-orm");

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const [user] = await db
            .select({
                id: usersTable.id,
                salt: usersTable.salt,
                password: usersTable.password,
            })
            .from(usersTable)
            .where(eq(usersTable.email, email));

        if (!user) throw Error("Invalid creds.");

        const salt = user.salt;
        const actualPassword = user.password;

        // const [s] = await db.select().from(usersSession).where(eq(usersSession.userId, userId));

        // if(s) throw Error("Session already exists");

        const hash = createHmac("sha256", salt).update(password).digest("hex");

        if (!(hash === actualPassword)) throw Error("Invalid creds.");

        const [session] = await db
            .insert(usersSession)
            .values({
                userId: user.id,
            })
            .returning({
                id: usersSession.id,
            });

        // console.log(session)

        return res.json({
            sucess: true,
            message: "User logged in",
            sessionToken: session.id,
        });
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
};

module.exports = {
    loginUser,
};
