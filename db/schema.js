const { text, pgTable, uuid, varchar, pgEnum } = require("drizzle-orm/pg-core");

const rolesEnum = pgEnum("roles", ["user", "admin"]);

const usersTable = pgTable("users", {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    password: text().notNull(),
    salt: text().notNull(),
    role: rolesEnum().default("user")
});

const usersSession = pgTable("usersSession", {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => usersTable.id)
});

module.exports = {
    usersTable,
    usersSession,
    rolesEnum
};