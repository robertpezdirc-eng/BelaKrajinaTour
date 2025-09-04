import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const attractions = pgTable("attractions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  category: text("category").notNull(), // nature, culture, adventure
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  duration: text("duration"),
  category: text("category").notNull(), // adventure, nature, culture
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const cuisine = pgTable("cuisine", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  type: text("type").notNull(), // food, drink, specialty
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const accommodation = pgTable("accommodation", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  type: text("type").notNull(), // glamping, farm, camp
  price_per_night: real("price_per_night"),
  rating: real("rating"),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  date: timestamp("date").notNull(),
  category: text("category").notNull(), // culture, adventure, cuisine
  location: text("location"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertAttractionSchema = createInsertSchema(attractions).omit({
  id: true,
  created_at: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  created_at: true,
});

export const insertCuisineSchema = createInsertSchema(cuisine).omit({
  id: true,
  created_at: true,
});

export const insertAccommodationSchema = createInsertSchema(accommodation).omit({
  id: true,
  created_at: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  created_at: true,
});

export type Attraction = typeof attractions.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type Cuisine = typeof cuisine.$inferSelect;
export type Accommodation = typeof accommodation.$inferSelect;
export type Event = typeof events.$inferSelect;

export type InsertAttraction = z.infer<typeof insertAttractionSchema>;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type InsertCuisine = z.infer<typeof insertCuisineSchema>;
export type InsertAccommodation = z.infer<typeof insertAccommodationSchema>;
export type InsertEvent = z.infer<typeof insertEventSchema>;
