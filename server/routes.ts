import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { insertSurveyResponseSchema, insertPatientAnnotationSchema } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

// Role-based access middleware
const requireRole = (roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize database with sample data
  await initializeDatabase();

  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "24h" });
      
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    res.json({
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });
  });

  // Public survey routes (no authentication required)
  app.post("/api/survey/nps", async (req, res) => {
    try {
      const npsData = z.object({
        npsScore: z.number().min(0).max(10),
        npsComment: z.string().optional(),
      }).parse(req.body);

      res.json({ success: true, data: npsData });
    } catch (error) {
      res.status(400).json({ message: "Invalid NPS data" });
    }
  });

  // Public survey submission route
  app.post("/api/survey/satisfaction", async (req, res) => {
    try {
      const surveyData = insertSurveyResponseSchema.parse(req.body);
      const response = await storage.createSurveyResponse(surveyData);
      res.json({ success: true, data: response });
    } catch (error) {
      console.error("Survey submission error:", error);
      res.status(400).json({ message: "Invalid survey data" });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/metrics", authenticateToken, async (req: any, res) => {
    try {
      const { unitId, serviceId, startDate, endDate } = req.query;
      
      const filters: any = {};
      if (unitId) filters.unitId = unitId;
      if (serviceId) filters.serviceId = serviceId;
      if (startDate) filters.startDate = new Date(startDate);
      if (endDate) filters.endDate = new Date(endDate);

      const metrics = await storage.getMetrics(filters);
      res.json(metrics);
    } catch (error) {
      console.error("Metrics error:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  app.get("/api/dashboard/responses", authenticateToken, async (req: any, res) => {
    try {
      const { unitId, serviceId, startDate, endDate, page = 1, limit = 10 } = req.query;
      
      const filters: any = {};
      if (unitId) filters.unitId = unitId;
      if (serviceId) filters.serviceId = serviceId;
      if (startDate) filters.startDate = new Date(startDate);
      if (endDate) filters.endDate = new Date(endDate);

      const responses = await storage.getSurveyResponses(filters);
      
      // Simple pagination
      const startIndex = (parseInt(page) - 1) * parseInt(limit);
      const endIndex = startIndex + parseInt(limit);
      const paginatedResponses = responses.slice(startIndex, endIndex);

      res.json({
        responses: paginatedResponses,
        total: responses.length,
        page: parseInt(page),
        totalPages: Math.ceil(responses.length / parseInt(limit)),
      });
    } catch (error) {
      console.error("Responses error:", error);
      res.status(500).json({ message: "Failed to fetch responses" });
    }
  });

  // Patient annotations
  app.get("/api/patient-annotations/:responseId", authenticateToken, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const annotations = await storage.getPatientAnnotations(req.params.responseId);
      res.json(annotations);
    } catch (error) {
      console.error("Annotations error:", error);
      res.status(500).json({ message: "Failed to fetch annotations" });
    }
  });

  app.post("/api/patient-annotations", authenticateToken, requireRole(["admin", "manager"]), async (req: any, res) => {
    try {
      const annotationData = insertPatientAnnotationSchema.parse({
        ...req.body,
        userId: req.user.id,
      });
      
      const annotation = await storage.createPatientAnnotation(annotationData);
      res.json(annotation);
    } catch (error) {
      console.error("Create annotation error:", error);
      res.status(400).json({ message: "Invalid annotation data" });
    }
  });

  // User management routes
  app.get("/api/users", authenticateToken, requireRole(["admin"]), async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      })));
    } catch (error) {
      console.error("Users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", authenticateToken, requireRole(["admin"]), async (req, res) => {
    try {
      const userData = z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["admin", "manager", "viewer"]),
      }).parse(req.body);

      const user = await storage.createUser(userData);
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      });
    } catch (error) {
      console.error("Create user error:", error);
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.put("/api/users/:id", authenticateToken, requireRole(["admin"]), async (req, res) => {
    try {
      const userData = z.object({
        name: z.string().min(1).optional(),
        email: z.string().email().optional(),
        password: z.string().min(6).optional(),
        role: z.enum(["admin", "manager", "viewer"]).optional(),
        isActive: z.boolean().optional(),
      }).parse(req.body);

      const user = await storage.updateUser(req.params.id, userData);
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.delete("/api/users/:id", authenticateToken, requireRole(["admin"]), async (req, res) => {
    try {
      await storage.deleteUser(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // System data routes
  // Public route for units (needed for surveys)
  app.get("/api/units", async (req, res) => {
    try {
      const units = await storage.getUnits();
      res.json(units);
    } catch (error) {
      console.error("Units error:", error);
      res.status(500).json({ message: "Failed to fetch units" });
    }
  });

  // Public route for locations (needed for surveys)
  app.get("/api/locations/:unitId", async (req, res) => {
    try {
      const locations = await storage.getLocationsByUnit(req.params.unitId);
      res.json(locations);
    } catch (error) {
      console.error("Locations error:", error);
      res.status(500).json({ message: "Failed to fetch locations" });
    }
  });

  // Public route for services (needed for surveys)
  app.get("/api/services/:locationId", async (req, res) => {
    try {
      const services = await storage.getServicesByLocation(req.params.locationId);
      res.json(services);
    } catch (error) {
      console.error("Services error:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  // Public route for service details (needed for surveys)
  app.get("/api/service/:id", async (req, res) => {
    try {
      const service = await storage.getServiceById(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Service error:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Initialize database with sample data
async function initializeDatabase() {
  // This would be called once to set up initial data
  // In a real application, this would be handled by migrations
}
