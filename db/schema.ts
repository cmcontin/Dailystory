import {sqliteTable,text} from "drizzle-orm/sqlite-core";export const saves=sqliteTable("saves",{owner:text("owner").primaryKey(),data:text("data").notNull()})
export const plans=sqliteTable("plans",{id:text("id").primaryKey(),data:text("data").notNull()})
