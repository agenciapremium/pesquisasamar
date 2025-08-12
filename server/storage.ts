import {
  users,
  units,
  locations,
  services,
  surveyResponses,
  patientAnnotations,
  type User,
  type InsertUser,
  type Unit,
  type Location,
  type Service,
  type SurveyResponse,
  type PatientAnnotation,
  type InsertSurveyResponse,
  type InsertPatientAnnotation,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, count, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getUsers(): Promise<User[]>;

  // Survey operations
  createSurveyResponse(response: InsertSurveyResponse): Promise<SurveyResponse>;
  getSurveyResponses(filters?: {
    unitId?: string;
    serviceId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<SurveyResponse[]>;
  getSurveyResponseById(id: string): Promise<SurveyResponse | undefined>;

  // Metrics operations
  getMetrics(filters?: {
    unitId?: string;
    serviceId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<{
    totalResponses: number;
    npsScore: number;
    promoters: number;
    neutrals: number;
    detractors: number;
  }>;

  // Patient annotations
  createPatientAnnotation(annotation: InsertPatientAnnotation): Promise<PatientAnnotation>;
  getPatientAnnotations(responseId: string): Promise<PatientAnnotation[]>;

  // System data
  getUnits(): Promise<Unit[]>;
  getLocationsByUnit(unitId: string): Promise<Location[]>;
  getServicesByLocation(locationId: string): Promise<Service[]>;
  getServiceById(id: string): Promise<Service | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User> {
    const updateData: any = { ...userData };
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    updateData.updatedAt = new Date();

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async createSurveyResponse(responseData: InsertSurveyResponse): Promise<SurveyResponse> {
    const [response] = await db
      .insert(surveyResponses)
      .values(responseData)
      .returning();
    return response;
  }

  async getSurveyResponses(filters?: {
    unitId?: string;
    serviceId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<SurveyResponse[]> {
    const conditions = [];
    if (filters?.unitId) {
      conditions.push(eq(surveyResponses.unitId, filters.unitId));
    }
    if (filters?.serviceId) {
      conditions.push(eq(surveyResponses.serviceId, filters.serviceId));
    }
    if (filters?.startDate) {
      conditions.push(gte(surveyResponses.createdAt, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(surveyResponses.createdAt, filters.endDate));
    }

    const query = db
      .select({
        id: surveyResponses.id,
        name: surveyResponses.name,
        phone: surveyResponses.phone,
        email: surveyResponses.email,
        serviceDate: surveyResponses.serviceDate,
        unitId: surveyResponses.unitId,
        locationId: surveyResponses.locationId,
        serviceId: surveyResponses.serviceId,
        npsScore: surveyResponses.npsScore,
        npsComment: surveyResponses.npsComment,
        satisfactionResponses: surveyResponses.satisfactionResponses,
        finalComments: surveyResponses.finalComments,
        privacyAccepted: surveyResponses.privacyAccepted,
        createdAt: surveyResponses.createdAt,
        unitName: units.name,
        locationName: locations.name,
        serviceName: services.name,
      })
      .from(surveyResponses)
      .leftJoin(units, eq(surveyResponses.unitId, units.id))
      .leftJoin(locations, eq(surveyResponses.locationId, locations.id))
      .leftJoin(services, eq(surveyResponses.serviceId, services.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(surveyResponses.createdAt));

    return await query as any;
  }

  async getSurveyResponseById(id: string): Promise<SurveyResponse | undefined> {
    const [response] = await db
      .select()
      .from(surveyResponses)
      .where(eq(surveyResponses.id, id));
    return response;
  }

  async getMetrics(filters?: {
    unitId?: string;
    serviceId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<{
    totalResponses: number;
    npsScore: number;
    promoters: number;
    neutrals: number;
    detractors: number;
  }> {
    const conditions = [];
    if (filters?.unitId) {
      conditions.push(eq(surveyResponses.unitId, filters.unitId));
    }
    if (filters?.serviceId) {
      conditions.push(eq(surveyResponses.serviceId, filters.serviceId));
    }
    if (filters?.startDate) {
      conditions.push(gte(surveyResponses.createdAt, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(surveyResponses.createdAt, filters.endDate));
    }

    const query = db
      .select()
      .from(surveyResponses)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    const responses = await query;

    const totalResponses = responses.length;
    let promoters = 0;
    let neutrals = 0;
    let detractors = 0;

    responses.forEach(response => {
      if (response.npsScore >= 9) {
        promoters++;
      } else if (response.npsScore >= 7) {
        neutrals++;
      } else {
        detractors++;
      }
    });

    const npsScore = totalResponses > 0 
      ? Math.round(((promoters - detractors) / totalResponses) * 100)
      : 0;

    return {
      totalResponses,
      npsScore,
      promoters,
      neutrals,
      detractors,
    };
  }

  async createPatientAnnotation(annotationData: InsertPatientAnnotation): Promise<PatientAnnotation> {
    const [annotation] = await db
      .insert(patientAnnotations)
      .values(annotationData)
      .returning();
    return annotation;
  }

  async getPatientAnnotations(responseId: string): Promise<PatientAnnotation[]> {
    return await db
      .select({
        id: patientAnnotations.id,
        responseId: patientAnnotations.responseId,
        userId: patientAnnotations.userId,
        annotation: patientAnnotations.annotation,
        createdAt: patientAnnotations.createdAt,
        userName: users.name,
      })
      .from(patientAnnotations)
      .leftJoin(users, eq(patientAnnotations.userId, users.id))
      .where(eq(patientAnnotations.responseId, responseId))
      .orderBy(desc(patientAnnotations.createdAt)) as any;
  }

  async getUnits(): Promise<Unit[]> {
    // Check if units already exist
    const existingUnits = await db.select().from(units);
    if (existingUnits.length === 0) {
      // Seed with Samar units
      await db.insert(units).values([
        { name: "Samar Porto Velho", code: "PVH" },
        { name: "Samar Ji-Paraná", code: "JPR" },
        { name: "Samar Cacoal", code: "CAC" }
      ]);
    }
    return await db.select().from(units).orderBy(units.name);
  }

  async getLocationsByUnit(unitId: string): Promise<Location[]> {
    return await db
      .select()
      .from(locations)
      .where(eq(locations.unitId, unitId))
      .orderBy(locations.name);
  }

  async getServicesByLocation(locationId: string): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(eq(services.locationId, locationId))
      .orderBy(services.name);
  }

  async getServiceById(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }
}

export const storage = new DatabaseStorage();
