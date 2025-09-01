import {
  users,
  members,
  membershipPlans,
  trainers,
  equipment,
  checkIns,
  payments,
  trainingSchedule,
  type User,
  type InsertUser,
  type Member,
  type InsertMember,
  type MemberWithPlan,
  type MembershipPlan,
  type InsertMembershipPlan,
  type Trainer,
  type InsertTrainer,
  type Equipment,
  type InsertEquipment,
  type CheckIn,
  type InsertCheckIn,
  type CheckInWithMember,
  type Payment,
  type InsertPayment,
  type PaymentWithMember,
  type TrainingSchedule,
  type InsertTrainingSchedule,
  type TrainingScheduleWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte, lte, ilike } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Members
  getMembers(limit?: number, offset?: number, search?: string): Promise<{ members: MemberWithPlan[]; total: number }>;
  getMember(id: string): Promise<MemberWithPlan | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(id: string, member: Partial<InsertMember>): Promise<Member>;
  deleteMember(id: string): Promise<void>;

  // Membership Plans
  getMembershipPlans(): Promise<MembershipPlan[]>;
  createMembershipPlan(plan: InsertMembershipPlan): Promise<MembershipPlan>;

  // Trainers
  getTrainers(): Promise<Trainer[]>;
  getTrainer(id: string): Promise<Trainer | undefined>;
  createTrainer(trainer: InsertTrainer): Promise<Trainer>;
  updateTrainer(id: string, trainer: Partial<InsertTrainer>): Promise<Trainer>;

  // Equipment
  getEquipment(): Promise<Equipment[]>;
  getEquipmentItem(id: string): Promise<Equipment | undefined>;
  createEquipment(equipment: InsertEquipment): Promise<Equipment>;
  updateEquipment(id: string, equipment: Partial<InsertEquipment>): Promise<Equipment>;

  // Check-ins
  getCheckIns(limit?: number, date?: string): Promise<CheckInWithMember[]>;
  createCheckIn(checkIn: InsertCheckIn): Promise<CheckIn>;
  updateCheckOut(id: string): Promise<CheckIn>;
  getActiveCheckIns(): Promise<CheckInWithMember[]>;

  // Payments
  getPayments(limit?: number, memberId?: string): Promise<PaymentWithMember[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;

  // Training Schedule
  getTrainingSchedule(trainerId?: string, memberId?: string): Promise<TrainingScheduleWithDetails[]>;
  createTrainingSchedule(schedule: InsertTrainingSchedule): Promise<TrainingSchedule>;

  // Dashboard Stats
  getDashboardStats(): Promise<{
    totalMembers: number;
    todayCheckIns: number;
    activeTrainers: number;
    monthlyRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getMembers(limit = 50, offset = 0, search?: string): Promise<{ members: MemberWithPlan[]; total: number }> {
    let query = db
      .select()
      .from(members)
      .leftJoin(membershipPlans, eq(members.membershipPlanId, membershipPlans.id))
      .orderBy(desc(members.createdAt));

    if (search) {
      query = query.where(
        sql`${members.firstName} ILIKE ${`%${search}%`} OR ${members.lastName} ILIKE ${`%${search}%`} OR ${members.email} ILIKE ${`%${search}%`}`
      ) as any;
    }

    const result = await query.limit(limit).offset(offset);
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(members);

    const membersWithPlan = result.map(row => ({
      ...row.members,
      membershipPlan: row.membership_plans,
    }));

    return { members: membersWithPlan, total: count };
  }

  async getMember(id: string): Promise<MemberWithPlan | undefined> {
    const [result] = await db
      .select()
      .from(members)
      .leftJoin(membershipPlans, eq(members.membershipPlanId, membershipPlans.id))
      .where(eq(members.id, id));

    if (!result) return undefined;

    return {
      ...result.members,
      membershipPlan: result.membership_plans,
    };
  }

  async createMember(member: InsertMember): Promise<Member> {
    const [newMember] = await db.insert(members).values(member).returning();
    return newMember;
  }

  async updateMember(id: string, member: Partial<InsertMember>): Promise<Member> {
    const [updatedMember] = await db
      .update(members)
      .set({ ...member, updatedAt: new Date() })
      .where(eq(members.id, id))
      .returning();
    return updatedMember;
  }

  async deleteMember(id: string): Promise<void> {
    await db.delete(members).where(eq(members.id, id));
  }

  async getMembershipPlans(): Promise<MembershipPlan[]> {
    return await db.select().from(membershipPlans).orderBy(membershipPlans.price);
  }

  async createMembershipPlan(plan: InsertMembershipPlan): Promise<MembershipPlan> {
    const [newPlan] = await db.insert(membershipPlans).values(plan).returning();
    return newPlan;
  }

  async getTrainers(): Promise<Trainer[]> {
    return await db.select().from(trainers).orderBy(trainers.firstName);
  }

  async getTrainer(id: string): Promise<Trainer | undefined> {
    const [trainer] = await db.select().from(trainers).where(eq(trainers.id, id));
    return trainer || undefined;
  }

  async createTrainer(trainer: InsertTrainer): Promise<Trainer> {
    const [newTrainer] = await db.insert(trainers).values(trainer).returning();
    return newTrainer;
  }

  async updateTrainer(id: string, trainer: Partial<InsertTrainer>): Promise<Trainer> {
    const [updatedTrainer] = await db
      .update(trainers)
      .set(trainer)
      .where(eq(trainers.id, id))
      .returning();
    return updatedTrainer;
  }

  async getEquipment(): Promise<Equipment[]> {
    return await db.select().from(equipment).orderBy(equipment.category, equipment.name);
  }

  async getEquipmentItem(id: string): Promise<Equipment | undefined> {
    const [item] = await db.select().from(equipment).where(eq(equipment.id, id));
    return item || undefined;
  }

  async createEquipment(equipmentData: InsertEquipment): Promise<Equipment> {
    const [newEquipment] = await db.insert(equipment).values(equipmentData).returning();
    return newEquipment;
  }

  async updateEquipment(id: string, equipmentData: Partial<InsertEquipment>): Promise<Equipment> {
    const [updatedEquipment] = await db
      .update(equipment)
      .set(equipmentData)
      .where(eq(equipment.id, id))
      .returning();
    return updatedEquipment;
  }

  async getCheckIns(limit = 50, date?: string): Promise<CheckInWithMember[]> {
    let query = db
      .select()
      .from(checkIns)
      .leftJoin(members, eq(checkIns.memberId, members.id))
      .orderBy(desc(checkIns.checkInTime));

    if (date) {
      const startOfDay = new Date(date);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query = query.where(
        and(
          gte(checkIns.checkInTime, startOfDay),
          lte(checkIns.checkInTime, endOfDay)
        )
      ) as any;
    }

    const result = await query.limit(limit);

    return result.map(row => ({
      ...row.check_ins,
      member: row.members!,
    }));
  }

  async createCheckIn(checkIn: InsertCheckIn): Promise<CheckIn> {
    const [newCheckIn] = await db.insert(checkIns).values(checkIn).returning();
    return newCheckIn;
  }

  async updateCheckOut(id: string): Promise<CheckIn> {
    const [updatedCheckIn] = await db
      .update(checkIns)
      .set({ checkOutTime: new Date() })
      .where(eq(checkIns.id, id))
      .returning();
    return updatedCheckIn;
  }

  async getActiveCheckIns(): Promise<CheckInWithMember[]> {
    const result = await db
      .select()
      .from(checkIns)
      .leftJoin(members, eq(checkIns.memberId, members.id))
      .where(sql`${checkIns.checkOutTime} IS NULL`)
      .orderBy(desc(checkIns.checkInTime));

    return result.map(row => ({
      ...row.check_ins,
      member: row.members!,
    }));
  }

  async getPayments(limit = 50, memberId?: string): Promise<PaymentWithMember[]> {
    let query = db
      .select()
      .from(payments)
      .leftJoin(members, eq(payments.memberId, members.id))
      .orderBy(desc(payments.paymentDate));

    if (memberId) {
      query = query.where(eq(payments.memberId, memberId)) as any;
    }

    const result = await query.limit(limit);

    return result.map(row => ({
      ...row.payments,
      member: row.members!,
    }));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async getTrainingSchedule(trainerId?: string, memberId?: string): Promise<TrainingScheduleWithDetails[]> {
    let query = db
      .select()
      .from(trainingSchedule)
      .leftJoin(trainers, eq(trainingSchedule.trainerId, trainers.id))
      .leftJoin(members, eq(trainingSchedule.memberId, members.id))
      .orderBy(desc(trainingSchedule.sessionDate));

    if (trainerId) {
      query = query.where(eq(trainingSchedule.trainerId, trainerId)) as any;
    }

    if (memberId) {
      query = query.where(eq(trainingSchedule.memberId, memberId)) as any;
    }

    const result = await query;

    return result.map(row => ({
      ...row.training_schedule,
      trainer: row.trainers!,
      member: row.members!,
    }));
  }

  async createTrainingSchedule(schedule: InsertTrainingSchedule): Promise<TrainingSchedule> {
    const [newSchedule] = await db.insert(trainingSchedule).values(schedule).returning();
    return newSchedule;
  }

  async getDashboardStats(): Promise<{
    totalMembers: number;
    todayCheckIns: number;
    activeTrainers: number;
    monthlyRevenue: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [totalMembersResult] = await db.select({ count: sql<number>`count(*)` }).from(members);
    
    const [todayCheckInsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(checkIns)
      .where(and(
        gte(checkIns.checkInTime, today),
        lte(checkIns.checkInTime, tomorrow)
      ));

    const [activeTrainersResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(trainers)
      .where(eq(trainers.status, 'active'));

    const [monthlyRevenueResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(amount::numeric), 0)` })
      .from(payments)
      .where(and(
        gte(payments.paymentDate, firstOfMonth),
        eq(payments.status, 'completed')
      ));

    return {
      totalMembers: totalMembersResult.count,
      todayCheckIns: todayCheckInsResult.count,
      activeTrainers: activeTrainersResult.count,
      monthlyRevenue: monthlyRevenueResult.total,
    };
  }
}

export const storage = new DatabaseStorage();
