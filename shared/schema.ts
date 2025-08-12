import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("viewer"), // admin, manager, viewer
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Units table
export const units = pgTable("units", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Locations table (within units)
export const locations = pgTable("locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull(),
  unitId: varchar("unit_id").notNull().references(() => units.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Services table (within locations)
export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull(),
  locationId: varchar("location_id").notNull().references(() => locations.id),
  unitId: varchar("unit_id").notNull().references(() => units.id),
  questions: jsonb("questions").notNull(), // Array of question objects
  createdAt: timestamp("created_at").defaultNow(),
});

// Survey responses table
export const surveyResponses = pgTable("survey_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  serviceDate: date("service_date").notNull(),
  unitId: varchar("unit_id").notNull().references(() => units.id),
  locationId: varchar("location_id").notNull().references(() => locations.id),
  serviceId: varchar("service_id").notNull().references(() => services.id),
  npsScore: integer("nps_score").notNull(),
  npsComment: text("nps_comment"),
  satisfactionResponses: jsonb("satisfaction_responses").notNull(), // Object with question answers
  finalComments: text("final_comments"),
  privacyAccepted: boolean("privacy_accepted").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Patient annotations table
export const patientAnnotations = pgTable("patient_annotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  responseId: varchar("response_id").notNull().references(() => surveyResponses.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  annotation: text("annotation").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const unitsRelations = relations(units, ({ many }) => ({
  locations: many(locations),
  services: many(services),
  surveyResponses: many(surveyResponses),
}));

export const locationsRelations = relations(locations, ({ one, many }) => ({
  unit: one(units, {
    fields: [locations.unitId],
    references: [units.id],
  }),
  services: many(services),
  surveyResponses: many(surveyResponses),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  unit: one(units, {
    fields: [services.unitId],
    references: [units.id],
  }),
  location: one(locations, {
    fields: [services.locationId],
    references: [locations.id],
  }),
  surveyResponses: many(surveyResponses),
}));

export const surveyResponsesRelations = relations(surveyResponses, ({ one, many }) => ({
  unit: one(units, {
    fields: [surveyResponses.unitId],
    references: [units.id],
  }),
  location: one(locations, {
    fields: [surveyResponses.locationId],
    references: [locations.id],
  }),
  service: one(services, {
    fields: [surveyResponses.serviceId],
    references: [services.id],
  }),
  annotations: many(patientAnnotations),
}));

export const patientAnnotationsRelations = relations(patientAnnotations, ({ one }) => ({
  response: one(surveyResponses, {
    fields: [patientAnnotations.responseId],
    references: [surveyResponses.id],
  }),
  user: one(users, {
    fields: [patientAnnotations.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  annotations: many(patientAnnotations),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true,
  createdAt: true,
});

export const insertPatientAnnotationSchema = createInsertSchema(patientAnnotations).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Unit = typeof units.$inferSelect;
export type Location = typeof locations.$inferSelect;
export type Service = typeof services.$inferSelect;
export type SurveyResponse = typeof surveyResponses.$inferSelect;
export type PatientAnnotation = typeof patientAnnotations.$inferSelect;
export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type InsertPatientAnnotation = z.infer<typeof insertPatientAnnotationSchema>;
