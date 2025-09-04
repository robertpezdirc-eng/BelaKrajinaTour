import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Attractions
  app.get("/api/attractions", async (req, res) => {
    try {
      const category = req.query.category as string;
      const attractions = category 
        ? await storage.getAttractionsByCategory(category)
        : await storage.getAttractions();
      res.json(attractions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch attractions" });
    }
  });

  app.get("/api/attractions/:id", async (req, res) => {
    try {
      const attraction = await storage.getAttraction(req.params.id);
      if (!attraction) {
        return res.status(404).json({ error: "Attraction not found" });
      }
      res.json(attraction);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch attraction" });
    }
  });

  // Activities
  app.get("/api/activities", async (req, res) => {
    try {
      const category = req.query.category as string;
      const activities = category 
        ? await storage.getActivitiesByCategory(category)
        : await storage.getActivities();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  app.get("/api/activities/:id", async (req, res) => {
    try {
      const activity = await storage.getActivity(req.params.id);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activity" });
    }
  });

  // Cuisine
  app.get("/api/cuisine", async (req, res) => {
    try {
      const cuisines = await storage.getCuisines();
      res.json(cuisines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cuisine" });
    }
  });

  // Accommodation
  app.get("/api/accommodation", async (req, res) => {
    try {
      const type = req.query.type as string;
      const accommodations = type 
        ? await storage.getAccommodationsByType(type)
        : await storage.getAccommodations();
      res.json(accommodations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch accommodation" });
    }
  });

  // Events
  app.get("/api/events", async (req, res) => {
    try {
      const upcoming = req.query.upcoming === 'true';
      const events = upcoming 
        ? await storage.getUpcomingEvents()
        : await storage.getEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  // Newsletter subscription
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }
      // In a real app, this would integrate with an email service
      res.json({ message: "Successfully subscribed to newsletter" });
    } catch (error) {
      res.status(500).json({ error: "Failed to subscribe to newsletter" });
    }
  });

  // Search
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Search query is required" });
      }

      const [attractions, activities, cuisines, accommodations] = await Promise.all([
        storage.getAttractions(),
        storage.getActivities(),
        storage.getCuisines(),
        storage.getAccommodations()
      ]);

      const searchTerm = query.toLowerCase();
      
      const results = {
        attractions: attractions.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm)
        ),
        activities: activities.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm)
        ),
        cuisines: cuisines.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm)
        ),
        accommodations: accommodations.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm)
        )
      };

      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Failed to perform search" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
