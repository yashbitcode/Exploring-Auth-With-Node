const { randomBytes, createHmac } = require("node:crypto");
const express = require("express");
const db = require("../db/index");
const { usersTable } = require("../db/schema");
const { eq } = require("drizzle-orm");

const router = express.Router();

router.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        const [user] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.email, email));

        console.log(user);

        if (user) throw Error("Email exists already");

        const salt = randomBytes(1208).toString("hex");
        const hash = createHmac("sha256", salt).update(password).digest("hex");

        console.log(hash);

        const userId = await db
            .insert(usersTable)
            .values({
                name,
                email,
                password: hash,
                salt,
            })
            .returning({
                id: usersTable.id,
            });

        res.status(201).json({
            sucess: true,
            data: {
                userId,
            },
        });
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const [user] = await db
            .select({
                salt: usersTable.salt,
                password: usersTable.password,
            })
            .from(usersTable)
            .where(eq(usersTable.email, email));

        console.log(user);

        if (!user) throw Error("Invalid creds.");

        const salt = user.salt;
        const actualPassword = user.password;
        const hash = createHmac("sha256", salt).update(password).digest("hex");

        if (hash === actualPassword)
            return res.json({
                sucess: true,
                message: "User logged in",
            });

        throw Error("Invalid creds.");
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
});

module.exports = router;
