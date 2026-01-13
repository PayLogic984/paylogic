import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.calculations.list.path, async (req, res) => {
    const history = await storage.getCalculations();
    res.json(history);
  });

  app.post(api.calculations.create.path, async (req, res) => {
    try {
      const input = api.calculations.create.input.parse(req.body);
      const calculation = await storage.createCalculation(input);
      res.status(201).json(calculation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed data if empty
  const existing = await storage.getCalculations();
  if (existing.length === 0) {
    await storage.createCalculation({
      type: "Кредитен",
      inputs: { amount: 600000, rate: 5.5, term: 120 },
      results: { 
        monthlyPayment: 6511, 
        totalInterest: 181320, 
        totalAmount: 781320 
      }
    });
    await storage.createCalculation({
      type: "Инвестиционен",
      inputs: { initial: 60000, monthly: 6000, rate: 7, years: 10 },
      results: { 
        futureValue: 1180000, 
        totalInvested: 780000, 
        interestEarned: 400000 
      }
    });
  }

  return httpServer;
}
