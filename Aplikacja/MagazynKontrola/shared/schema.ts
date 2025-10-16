import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("worker"), // "admin" or "worker"
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
}).extend({
  username: z.string().min(3, "Nazwa użytkownika musi mieć min. 3 znaki"),
  password: z.string().min(6, "Hasło musi mieć min. 6 znaków"),
  fullName: z.string().min(1, "Imię i nazwisko jest wymagane"),
  role: z.enum(["admin", "worker"]).default("worker"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Products table
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sku: text("sku").notNull().unique(),
  quantity: integer("quantity").notNull().default(0),
  minQuantity: integer("min_quantity").notNull().default(10),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
}).extend({
  name: z.string().min(1, "Nazwa produktu jest wymagana"),
  sku: z.string().min(1, "Kod SKU jest wymagany"),
  quantity: z.number().int().min(0, "Ilość nie może być ujemna"),
  minQuantity: z.number().int().min(0, "Minimalna ilość nie może być ujemna"),
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// Inventory operations table - simplified for name/quantity/description
export const inventoryOperations = pgTable("inventory_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productName: text("product_name").notNull(), // Direct product name input
  type: text("type").notNull(), // 'receipt' or 'issue'
  quantity: integer("quantity").notNull(),
  description: text("description"), // Description/notes
  userId: varchar("user_id").notNull(), // Who performed the operation
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInventoryOperationSchema = createInsertSchema(inventoryOperations).omit({
  id: true,
  createdAt: true,
}).extend({
  productName: z.string().min(1, "Nazwa produktu jest wymagana"),
  type: z.enum(["receipt", "issue"], {
    errorMap: () => ({ message: "Typ musi być 'receipt' lub 'issue'" }),
  }),
  quantity: z.coerce.number().int().positive("Ilość musi być większa od 0"),
  description: z.string().optional(),
  userId: z.string().min(1, "ID użytkownika jest wymagane"),
});

export type InsertInventoryOperation = z.infer<typeof insertInventoryOperationSchema>;
export type InventoryOperation = typeof inventoryOperations.$inferSelect;
