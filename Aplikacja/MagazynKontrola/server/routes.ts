import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import { insertProductSchema, insertInventoryOperationSchema, insertUserSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Middleware to check if user is authenticated
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    next();
  };

  // Middleware to check if user is admin
  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden - Admin access required" });
    }
    next();
  };

  // User management routes (admin only)
  app.get("/api/users", requireAdmin, async (_req, res) => {
    try {
      const users = await storage.getUsers();
      // Don't send passwords to frontend
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", requireAdmin, async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Nazwa użytkownika już istnieje" });
      }

      const user = await storage.createUser({
        ...validatedData,
        password: await hashPassword(validatedData.password),
      });

      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error: any) {
      console.error("Error creating user:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid user data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.delete("/api/users/:id", requireAdmin, async (req, res) => {
    try {
      // Prevent deleting yourself
      if (req.params.id === req.user!.id) {
        return res.status(400).json({ error: "Nie możesz usunąć własnego konta" });
      }

      const deleted = await storage.deleteUser(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "User not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Product routes (authenticated users)
  app.get("/api/products", requireAuth, async (_req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", requireAuth, async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", requireAuth, async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      
      const existingProduct = await storage.getProductBySku(validatedData.sku);
      if (existingProduct) {
        return res.status(400).json({ error: "Produkt z tym kodem SKU już istnieje" });
      }

      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error: any) {
      console.error("Error creating product:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid product data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.patch("/api/products/:id", requireAuth, async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      
      const existingProduct = await storage.getProduct(req.params.id);
      if (!existingProduct) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (validatedData.sku !== existingProduct.sku) {
        const skuConflict = await storage.getProductBySku(validatedData.sku);
        if (skuConflict) {
          return res.status(400).json({ error: "Produkt z tym kodem SKU już istnieje" });
        }
      }

      const updated = await storage.updateProduct(req.params.id, validatedData);
      if (!updated) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(updated);
    } catch (error: any) {
      console.error("Error updating product:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid product data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Operation routes (authenticated users) - simplified version
  app.get("/api/operations", requireAuth, async (_req, res) => {
    try {
      const operations = await storage.getOperations();
      const users = await storage.getUsers();
      
      const operationsWithUserNames = operations.map((op) => {
        const user = users.find((u) => u.id === op.userId);
        return {
          ...op,
          userName: user?.fullName || "Nieznany użytkownik",
        };
      });
      
      res.json(operationsWithUserNames);
    } catch (error) {
      console.error("Error fetching operations:", error);
      res.status(500).json({ error: "Failed to fetch operations" });
    }
  });

  app.get("/api/operations/recent", requireAuth, async (_req, res) => {
    try {
      const operations = await storage.getRecentOperations(20);
      const users = await storage.getUsers();
      
      const operationsWithUserNames = operations.map((op) => {
        const user = users.find((u) => u.id === op.userId);
        return {
          ...op,
          userName: user?.fullName || "Nieznany użytkownik",
        };
      });
      
      res.json(operationsWithUserNames);
    } catch (error) {
      console.error("Error fetching recent operations:", error);
      res.status(500).json({ error: "Failed to fetch recent operations" });
    }
  });

  app.post("/api/operations", requireAuth, async (req, res) => {
    try {
      const validatedData = insertInventoryOperationSchema.parse({
        ...req.body,
        userId: req.user!.id,
      });

      const operation = await storage.createOperation(validatedData);
      res.status(201).json(operation);
    } catch (error: any) {
      console.error("Error creating operation:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid operation data", details: error.errors });
      }
      res.status(500).json({ error: error.message || "Failed to create operation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
