const express = require("express");
const { loginUser } = require("../controllers/userSessionBased.controller");
const db = require("../db/index");
const { eq } = require("drizzle-orm");
const { loginUserJWT } = require("../controllers/userJWTBased.controller");
const { usersTable } = require("../db/schema");
const { randomBytes, createHmac } = require("node:crypto");
const { ensureAuth } = require("../middlewares/JWTBasedAuth.middleware");
const router = express.Router();

router.get("/user", ensureAuth, (req, res) => {
    try {
        res.json(req.user);
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
});

router.patch("/user", ensureAuth, async (req, res) => {
    try {
        const user = req.user;
        const { name } = req.body;
        const v = await db.update(usersTable).set({
            name
        }).where(eq(usersTable.id, user.userId)).returning({
            name: usersTable.name
        });

        res.json({
            sucess: true,
            message: "Update successful!"
        });
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
});

router.post("/signup", async (req, res) => {
    try {
        const { name, email, password, role } = req.body || {};

        const [user] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.email, email));

        if (user) throw Error("Email exists already");

        const salt = randomBytes(1208).toString("hex");
        const hash = createHmac("sha256", salt).update(password).digest("hex");

        const [userData] = await db
            .insert(usersTable)
            .values({
                name,
                email,
                password: hash,
                salt,
                role: ["user", "admin"].includes(role) ? role : "user"
            })
            .returning({
                id: usersTable.id,
            });

        res.status(201).json({
            sucess: true,
            data: {
                id: userData.id,
            },
        });
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
});


// session based approach
// router.post("/login", loginUser);

// JWT token based approach
router.post("/login", loginUserJWT);

module.exports = router;
