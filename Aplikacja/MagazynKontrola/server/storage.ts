import {
  type User,
  type InsertUser,
  type Product,
  type InsertProduct,
  type InventoryOperation,
  type InsertInventoryOperation,
} from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  deleteUser(id: string): Promise<boolean>;
  
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductBySku(sku: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: InsertProduct): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Operations
  getOperations(): Promise<InventoryOperation[]>;
  getRecentOperations(limit?: number): Promise<InventoryOperation[]>;
  createOperation(operation: InsertInventoryOperation): Promise<InventoryOperation>;
  updateProductQuantity(productId: string, delta: number): Promise<void>;

  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private operations: Map<string, InventoryOperation>;
  public sessionStore: session.Store;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.operations = new Map();
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values()).sort((a, b) =>
      a.fullName.localeCompare(b.fullName, 'pl')
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  // Product methods
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'pl')
    );
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductBySku(sku: string): Promise<Product | undefined> {
    return Array.from(this.products.values()).find(
      (product) => product.sku === sku
    );
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(
    id: string,
    insertProduct: InsertProduct
  ): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;

    const updated: Product = { ...insertProduct, id };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Operation methods
  async getOperations(): Promise<InventoryOperation[]> {
    return Array.from(this.operations.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getRecentOperations(limit: number = 20): Promise<InventoryOperation[]> {
    const allOperations = await this.getOperations();
    return allOperations.slice(0, limit);
  }

  async createOperation(
    insertOperation: InsertInventoryOperation
  ): Promise<InventoryOperation> {
    const id = randomUUID();
    const operation: InventoryOperation = {
      ...insertOperation,
      id,
      createdAt: new Date(),
    };
    this.operations.set(id, operation);
    return operation;
  }

  async updateProductQuantity(productId: string, delta: number): Promise<void> {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error("Product not found");
    }
    
    const newQuantity = product.quantity + delta;
    if (newQuantity < 0) {
      throw new Error("Insufficient quantity");
    }
    
    product.quantity = newQuantity;
    this.products.set(productId, product);
  }
}

export const storage = new MemStorage();
