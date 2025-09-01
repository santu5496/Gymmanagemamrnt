import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMemberSchema, insertTrainerSchema, insertEquipmentSchema, insertCheckInSchema, insertPaymentSchema, insertMembershipPlanSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Members
  app.get("/api/members", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const search = req.query.search as string;
      
      const result = await storage.getMembers(limit, offset, search);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch members" });
    }
  });

  app.get("/api/members/:id", async (req, res) => {
    try {
      const member = await storage.getMember(req.params.id);
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      res.json(member);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch member" });
    }
  });

  app.post("/api/members", async (req, res) => {
    try {
      const validatedData = insertMemberSchema.parse(req.body);
      const member = await storage.createMember(validatedData);
      res.status(201).json(member);
    } catch (error) {
      res.status(400).json({ error: "Invalid member data" });
    }
  });

  app.put("/api/members/:id", async (req, res) => {
    try {
      const validatedData = insertMemberSchema.partial().parse(req.body);
      const member = await storage.updateMember(req.params.id, validatedData);
      res.json(member);
    } catch (error) {
      res.status(400).json({ error: "Failed to update member" });
    }
  });

  app.delete("/api/members/:id", async (req, res) => {
    try {
      await storage.deleteMember(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete member" });
    }
  });

  // Membership Plans
  app.get("/api/membership-plans", async (req, res) => {
    try {
      const plans = await storage.getMembershipPlans();
      res.json(plans);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch membership plans" });
    }
  });

  app.post("/api/membership-plans", async (req, res) => {
    try {
      const validatedData = insertMembershipPlanSchema.parse(req.body);
      const plan = await storage.createMembershipPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ error: "Invalid membership plan data" });
    }
  });

  // Trainers
  app.get("/api/trainers", async (req, res) => {
    try {
      const trainers = await storage.getTrainers();
      res.json(trainers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trainers" });
    }
  });

  app.post("/api/trainers", async (req, res) => {
    try {
      const validatedData = insertTrainerSchema.parse(req.body);
      const trainer = await storage.createTrainer(validatedData);
      res.status(201).json(trainer);
    } catch (error) {
      res.status(400).json({ error: "Invalid trainer data" });
    }
  });

  app.put("/api/trainers/:id", async (req, res) => {
    try {
      const validatedData = insertTrainerSchema.partial().parse(req.body);
      const trainer = await storage.updateTrainer(req.params.id, validatedData);
      res.json(trainer);
    } catch (error) {
      res.status(400).json({ error: "Failed to update trainer" });
    }
  });

  // Equipment
  app.get("/api/equipment", async (req, res) => {
    try {
      const equipment = await storage.getEquipment();
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  app.post("/api/equipment", async (req, res) => {
    try {
      const validatedData = insertEquipmentSchema.parse(req.body);
      const equipment = await storage.createEquipment(validatedData);
      res.status(201).json(equipment);
    } catch (error) {
      res.status(400).json({ error: "Invalid equipment data" });
    }
  });

  app.put("/api/equipment/:id", async (req, res) => {
    try {
      const validatedData = insertEquipmentSchema.partial().parse(req.body);
      const equipment = await storage.updateEquipment(req.params.id, validatedData);
      res.json(equipment);
    } catch (error) {
      res.status(400).json({ error: "Failed to update equipment" });
    }
  });

  // Check-ins
  app.get("/api/check-ins", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const date = req.query.date as string;
      const checkIns = await storage.getCheckIns(limit, date);
      res.json(checkIns);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch check-ins" });
    }
  });

  app.get("/api/check-ins/active", async (req, res) => {
    try {
      const activeCheckIns = await storage.getActiveCheckIns();
      res.json(activeCheckIns);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active check-ins" });
    }
  });

  app.post("/api/check-ins", async (req, res) => {
    try {
      const validatedData = insertCheckInSchema.parse(req.body);
      const checkIn = await storage.createCheckIn(validatedData);
      res.status(201).json(checkIn);
    } catch (error) {
      res.status(400).json({ error: "Invalid check-in data" });
    }
  });

  app.put("/api/check-ins/:id/checkout", async (req, res) => {
    try {
      const checkIn = await storage.updateCheckOut(req.params.id);
      res.json(checkIn);
    } catch (error) {
      res.status(400).json({ error: "Failed to check out" });
    }
  });

  // Payments
  app.get("/api/payments", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const memberId = req.query.memberId as string;
      const payments = await storage.getPayments(limit, memberId);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const validatedData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(validatedData);
      res.status(201).json(payment);
    } catch (error) {
      res.status(400).json({ error: "Invalid payment data" });
    }
  });

  // Training Schedule
  app.get("/api/training-schedule", async (req, res) => {
    try {
      const trainerId = req.query.trainerId as string;
      const memberId = req.query.memberId as string;
      const schedule = await storage.getTrainingSchedule(trainerId, memberId);
      res.json(schedule);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch training schedule" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
