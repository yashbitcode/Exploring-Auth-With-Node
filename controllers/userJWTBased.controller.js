const { createHmac } = require("node:crypto");
const db = require("../db/index");
const jwt = require("jsonwebtoken");
const { usersTable } = require("../db/schema");
const { eq } = require("drizzle-orm");

const loginUserJWT = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const [user] = await db
            .select({
                id: usersTable.id,
                salt: usersTable.salt,
                password: usersTable.password,
                name: usersTable.name,
                email: usersTable.email,
                role: usersTable.role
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

        const payload = {
            userId: user.id,
            email: user.email,
            role: user.role
        };

        console.log(payload);

        const token = jwt.sign(payload, process.env.JWT_SECRET);

        return res.json({
            sucess: true,
            message: "User logged in",
            token
        });
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
};

module.exports = {
    loginUserJWT
};

