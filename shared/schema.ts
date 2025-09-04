import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const attractions = pgTable("attractions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  name_de: text("name_de").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  description_de: text("description_de").notNull(),
  category: text("category").notNull(), // nature, culture, adventure
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  accessibility_features: text("accessibility_features").array(),
  sustainability_rating: real("sustainability_rating"),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  name_de: text("name_de").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  description_de: text("description_de").notNull(),
  duration: text("duration"),
  category: text("category").notNull(), // adventure, nature, culture
  difficulty_level: text("difficulty_level"),
  equipment_needed: text("equipment_needed").array(),
  accessibility_features: text("accessibility_features").array(),
  sustainability_rating: real("sustainability_rating"),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const cuisine = pgTable("cuisine", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  name_de: text("name_de").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  description_de: text("description_de").notNull(),
  type: text("type").notNull(), // food, drink, specialty
  local_ingredients: text("local_ingredients").array(),
  allergens: text("allergens").array(),
  dietary_options: text("dietary_options").array(),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const accommodation = pgTable("accommodation", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  name_de: text("name_de").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  description_de: text("description_de").notNull(),
  type: text("type").notNull(), // glamping, farm, camp
  price_per_night: real("price_per_night"),
  rating: real("rating"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  accessibility_features: text("accessibility_features").array(),
  amenities: text("amenities").array(),
  sustainability_certifications: text("sustainability_certifications").array(),
  contact_info: jsonb("contact_info"),
  availability: jsonb("availability"),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  name_de: text("name_de").notNull(),
  description_sl: text("description_sl").notNull(),
  description_en: text("description_en").notNull(),
  description_de: text("description_de").notNull(),
  date: timestamp("date").notNull(),
  category: text("category").notNull(), // culture, adventure, cuisine
  location: text("location"),
  created_at: timestamp("created_at").defaultNow(),
});

// Enhanced POI types for comprehensive tourism
export const pois = pgTable("pois", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name_sl: text("name_sl").notNull(),
  name_en: text("name_en").notNull(),
  name_de: text("name_de").notNull(),
  description_sl: text("description_sl"),
  description_en: text("description_en"),
  description_de: text("description_de"),
  type: text("type").notNull(), // wc, parking, gas_station, rv_stop, restaurant, info_point
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  accessibility_features: text("accessibility_features").array(),
  real_time_data: jsonb("real_time_data"), // occupancy, availability, etc.
  operating_hours: jsonb("operating_hours"),
  contact_info: jsonb("contact_info"),
  created_at: timestamp("created_at").defaultNow(),
});

// Reservations system
export const reservations = pgTable("reservations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_name: text("user_name").notNull(),
  user_email: text("user_email").notNull(),
  user_phone: text("user_phone"),
  reservation_type: text("reservation_type").notNull(), // accommodation, restaurant, activity
  target_id: varchar("target_id").notNull(), // ID of accommodation/restaurant/activity
  date: timestamp("date").notNull(),
  guests: real("guests").notNull(),
  special_requests: text("special_requests"),
  status: text("status").notNull().default("pending"), // pending, confirmed, cancelled
  created_at: timestamp("created_at").defaultNow(),
});

// AI Guide interactions
export const ai_interactions = pgTable("ai_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: text("user_id"), // Anonymous or session-based
  query: text("query").notNull(),
  response: text("response").notNull(),
  language: text("language").notNull().default("sl"),
  location: jsonb("location"), // User's current location
  interaction_type: text("interaction_type").notNull(), // voice, text, recommendation
  created_at: timestamp("created_at").defaultNow(),
});

// Sustainability tips and local community features
export const sustainability_tips = pgTable("sustainability_tips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title_sl: text("title_sl").notNull(),
  title_en: text("title_en").notNull(),
  title_de: text("title_de").notNull(),
  content_sl: text("content_sl").notNull(),
  content_en: text("content_en").notNull(),
  content_de: text("content_de").notNull(),
  category: text("category").notNull(), // transport, waste, energy, local_support
  icon: text("icon"),
  priority: real("priority").default(1),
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

export const insertPoiSchema = createInsertSchema(pois).omit({
  id: true,
  created_at: true,
});

export const insertReservationSchema = createInsertSchema(reservations).omit({
  id: true,
  created_at: true,
});

export const insertAiInteractionSchema = createInsertSchema(ai_interactions).omit({
  id: true,
  created_at: true,
});

export const insertSustainabilityTipSchema = createInsertSchema(sustainability_tips).omit({
  id: true,
  created_at: true,
});

export type Attraction = typeof attractions.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type Cuisine = typeof cuisine.$inferSelect;
export type Accommodation = typeof accommodation.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Poi = typeof pois.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type AiInteraction = typeof ai_interactions.$inferSelect;
export type SustainabilityTip = typeof sustainability_tips.$inferSelect;

export type InsertAttraction = z.infer<typeof insertAttractionSchema>;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type InsertCuisine = z.infer<typeof insertCuisineSchema>;
export type InsertAccommodation = z.infer<typeof insertAccommodationSchema>;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type InsertPoi = z.infer<typeof insertPoiSchema>;
export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type InsertAiInteraction = z.infer<typeof insertAiInteractionSchema>;
export type InsertSustainabilityTip = z.infer<typeof insertSustainabilityTipSchema>;
