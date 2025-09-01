import { apiRequest } from "./queryClient";
import type { 
  Member, 
  InsertMember, 
  Trainer, 
  InsertTrainer,
  Equipment,
  InsertEquipment,
  CheckIn,
  InsertCheckIn,
  Payment,
  InsertPayment
} from "@shared/schema";

// Members
export const memberApi = {
  getAll: (params?: { limit?: number; offset?: number; search?: string }) => 
    apiRequest("GET", `/api/members?${new URLSearchParams(params as any)}`),
  
  getById: (id: string) => 
    apiRequest("GET", `/api/members/${id}`),
  
  create: (data: InsertMember) => 
    apiRequest("POST", "/api/members", data),
  
  update: (id: string, data: Partial<InsertMember>) => 
    apiRequest("PUT", `/api/members/${id}`, data),
  
  delete: (id: string) => 
    apiRequest("DELETE", `/api/members/${id}`),
};

// Trainers
export const trainerApi = {
  getAll: () => 
    apiRequest("GET", "/api/trainers"),
  
  create: (data: InsertTrainer) => 
    apiRequest("POST", "/api/trainers", data),
  
  update: (id: string, data: Partial<InsertTrainer>) => 
    apiRequest("PUT", `/api/trainers/${id}`, data),
};

// Equipment
export const equipmentApi = {
  getAll: () => 
    apiRequest("GET", "/api/equipment"),
  
  create: (data: InsertEquipment) => 
    apiRequest("POST", "/api/equipment", data),
  
  update: (id: string, data: Partial<InsertEquipment>) => 
    apiRequest("PUT", `/api/equipment/${id}`, data),
};

// Check-ins
export const checkInApi = {
  getAll: (params?: { limit?: number; date?: string }) => 
    apiRequest("GET", `/api/check-ins?${new URLSearchParams(params as any)}`),
  
  getActive: () => 
    apiRequest("GET", "/api/check-ins/active"),
  
  create: (data: InsertCheckIn) => 
    apiRequest("POST", "/api/check-ins", data),
  
  checkOut: (id: string) => 
    apiRequest("PUT", `/api/check-ins/${id}/checkout`),
};

// Payments
export const paymentApi = {
  getAll: (params?: { limit?: number; memberId?: string }) => 
    apiRequest("GET", `/api/payments?${new URLSearchParams(params as any)}`),
  
  create: (data: InsertPayment) => 
    apiRequest("POST", "/api/payments", data),
};
