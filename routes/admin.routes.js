const express = require("express");
const { ensureAuth, setRouteRestriction } = require("../middlewares/JWTBasedAuth.middleware");
const db = require("../db/index");
const { usersTable } = require("../db/schema");
const router = express.Router();

const adminRest = setRouteRestriction("admin");
router.use(ensureAuth);
router.use(adminRest);

router.get("/getAllUsers", async (req, res) => {
    try {
        const allUsers = await db.select({
            id: usersTable.id,
            name: usersTable.name,
            email: usersTable.email
        }).from(usersTable);

        res.json({
            sucesss: true,
            allUsers
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

module.exports = router;