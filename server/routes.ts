import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import path from "path";
import fs from "fs/promises";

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

  // POIs
  app.get("/api/pois", async (req, res) => {
    try {
      const type = req.query.type as string;
      const pois = type 
        ? await storage.getPoisByType(type)
        : await storage.getPois();
      res.json(pois);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch POIs" });
    }
  });

  // Reservations
  app.get("/api/reservations", async (req, res) => {
    try {
      const reservations = await storage.getReservations();
      res.json(reservations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reservations" });
    }
  });

  app.post("/api/reservations", async (req, res) => {
    try {
      const { user_name, user_email, user_phone, reservation_type, target_id, date, guests, special_requests } = req.body;
      
      if (!user_name || !user_email || !reservation_type || !target_id || !date || !guests) {
        return res.status(400).json({ error: "Missing required reservation fields" });
      }

      const reservation = await storage.createReservation({
        user_name,
        user_email,
        user_phone,
        reservation_type,
        target_id,
        date: new Date(date),
        guests,
        special_requests
      });

      res.status(201).json(reservation);
    } catch (error) {
      res.status(500).json({ error: "Failed to create reservation" });
    }
  });

  app.patch("/api/reservations/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const reservation = await storage.updateReservationStatus(req.params.id, status);
      
      if (!reservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      
      res.json(reservation);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reservation status" });
    }
  });

  // Sustainability Tips
  app.get("/api/sustainability-tips", async (req, res) => {
    try {
      const category = req.query.category as string;
      const tips = category 
        ? await storage.getSustainabilityTipsByCategory(category)
        : await storage.getSustainabilityTips();
      res.json(tips);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sustainability tips" });
    }
  });

  // AI Guide Assistant (mock implementation)
  app.post("/api/ai-guide", async (req, res) => {
    try {
      const { query, language, location } = req.body;
      
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      // Simple AI response logic (in production would use actual AI service)
      let response = "";
      const lang = language || "sl";
      
      if (query.toLowerCase().includes("kje") || query.toLowerCase().includes("where")) {
        response = lang === "sl" 
          ? "Pomagam vam najti najbližje znamenitosti. Preverite interaktivni zemljevid za natančne lokacije."
          : lang === "de"
          ? "Ich helfe Ihnen, die nächsten Sehenswürdigkeiten zu finden. Schauen Sie sich die interaktive Karte für genaue Standorte an."
          : "I'll help you find the nearest attractions. Check the interactive map for exact locations.";
      } else if (query.toLowerCase().includes("aktivnosti") || query.toLowerCase().includes("activity") || query.toLowerCase().includes("aktivität")) {
        response = lang === "sl"
          ? "Priporočam kolesarjenje ob Kolpi, rafting ali pohode na Mirno goro. Vse aktivnosti so prilagojene različnim stopnjam zahtevnosti."
          : lang === "de"
          ? "Ich empfehle Radfahren entlang der Kolpa, Rafting oder Wanderungen auf den Berg Mirna. Alle Aktivitäten sind an verschiedene Schwierigkeitsgrade angepasst."
          : "I recommend cycling along Kolpa, rafting, or hiking on Mirna mountain. All activities are adapted to different difficulty levels.";
      } else {
        response = lang === "sl"
          ? "Hvala za vprašanje! Kako vam lahko pomagam pri odkrivanju Bele krajine?"
          : lang === "de"
          ? "Danke für Ihre Frage! Wie kann ich Ihnen bei der Entdeckung von Weißkrain helfen?"
          : "Thank you for your question! How can I help you discover White Carniola?";
      }

      res.json({ 
        response,
        language: lang,
        suggestions: [
          lang === "sl" ? "Kjer je najbližji WC?" : lang === "de" ? "Wo ist die nächste Toilette?" : "Where is the nearest restroom?",
          lang === "sl" ? "Katere aktivnosti priporočate?" : lang === "de" ? "Welche Aktivitäten empfehlen Sie?" : "What activities do you recommend?",
          lang === "sl" ? "Kako do Izvira Krupe?" : lang === "de" ? "Wie komme ich zur Krupa-Quelle?" : "How to get to Krupa Spring?"
        ]
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process AI guide request" });
    }
  });

  // Enhanced Search with new content
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Search query is required" });
      }

      const [attractions, activities, cuisines, accommodations, pois] = await Promise.all([
        storage.getAttractions(),
        storage.getActivities(),
        storage.getCuisines(),
        storage.getAccommodations(),
        storage.getPois()
      ]);

      const searchTerm = query.toLowerCase();
      
      const results = {
        attractions: attractions.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.name_de.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm) ||
          item.description_de.toLowerCase().includes(searchTerm)
        ),
        activities: activities.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.name_de.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm) ||
          item.description_de.toLowerCase().includes(searchTerm)
        ),
        cuisines: cuisines.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.name_de.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm) ||
          item.description_de.toLowerCase().includes(searchTerm)
        ),
        accommodations: accommodations.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.name_de.toLowerCase().includes(searchTerm) ||
          item.description_sl.toLowerCase().includes(searchTerm) ||
          item.description_en.toLowerCase().includes(searchTerm) ||
          item.description_de.toLowerCase().includes(searchTerm)
        ),
        pois: pois.filter(item => 
          item.name_sl.toLowerCase().includes(searchTerm) ||
          item.name_en.toLowerCase().includes(searchTerm) ||
          item.name_de.toLowerCase().includes(searchTerm) ||
          (item.description_sl && item.description_sl.toLowerCase().includes(searchTerm)) ||
          (item.description_en && item.description_en.toLowerCase().includes(searchTerm)) ||
          (item.description_de && item.description_de.toLowerCase().includes(searchTerm))
        )
      };

      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Failed to perform search" });
    }
  });

  // Locations data for map
  app.get("/api/locations", async (req, res) => {
    try {
      const locationsPath = path.join(process.cwd(), 'public', 'data', 'locations.json');
      const data = await fs.readFile(locationsPath, 'utf-8');
      const locations = JSON.parse(data);
      res.json(locations);
    } catch (error) {
      console.error('Failed to load locations:', error);
      res.status(500).json({ error: "Failed to load locations data" });
    }
  });

  // Visit counter - simple in-memory storage
  let visitCount = 0;

  app.get("/api/visits", async (req, res) => {
    try {
      res.json({ count: visitCount });
    } catch (error) {
      res.status(500).json({ error: "Failed to get visit count" });
    }
  });

  app.post("/api/visits", async (req, res) => {
    try {
      visitCount++;
      res.json({ count: visitCount, message: "Visit recorded" });
    } catch (error) {
      res.status(500).json({ error: "Failed to record visit" });
    }
  });

  // Direct zemljevid route (bypasses Vite)  
  app.get("/zemljevid", (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!DOCTYPE html>
<html lang="sl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bela krajina - Turistični zemljevid</title>
    
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin=""/>
    
    <style>
        body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
        #map { height: 100vh; width: 100vw; background: #e6f3ff; }
        .status {
            position: fixed; top: 15px; left: 15px;
            background: rgba(255,255,255,0.95); padding: 8px 15px;
            border-radius: 6px; font-size: 14px; font-weight: bold;
            z-index: 10000; border: 2px solid #2c5530;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        .success { background: rgba(100,200,100,0.9); color: white; border-color: green; }
    </style>
</head>
<body>
    <div id="status" class="status">🔄 Inicializacija...</div>
    <div id="map"></div>
    
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
    
    <script>
        const statusEl = document.getElementById('status');
        
        function updateStatus(message, success = false) {
            statusEl.textContent = message;
            if (success) statusEl.className = 'status success';
            console.log('[ZEMLJEVID]', message);
        }
        
        try {
            updateStatus('🗺️ Ustvarjam zemljevid...');
            
            const map = L.map('map').setView([45.5830, 15.1330], 11);
            
            updateStatus('🌍 Dodajam OpenStreetMap...');
            
            const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap',
                maxZoom: 18
            });
            
            let loadedTiles = 0;
            
            tileLayer.on('tileload', function() {
                loadedTiles++;
                if (loadedTiles >= 8) {
                    updateStatus('✅ Zemljevid deluje!', true);
                    setTimeout(() => statusEl.style.display = 'none', 2000);
                }
            });
            
            tileLayer.addTo(map);
            
            updateStatus('📍 Dodajam turistične lokacije...');
            
            const locations = [
                { name: "🏰 Metliški grad", coords: [45.5611, 15.2286], desc: "Zgodovinski grad v Metliki" },
                { name: "🏕️ Kamp Bela krajina", coords: [45.5640, 15.1600], desc: "Kamp ob kristalno čisti reki Kolpi" },
                { name: "🍴 Restavracija Kolpa", coords: [45.5772, 15.1234], desc: "Tradicionalna belokranjska kulinarika" },
                { name: "🌳 Park Vinica", coords: [45.5230, 15.1350], desc: "Krajinski park za sprehode ob Kolpi" }
            ];
            
            locations.forEach((loc, i) => {
                const marker = L.marker(loc.coords).addTo(map);
                marker.bindPopup(\`<div style="text-align: center; min-width: 200px;">
                    <h3 style="margin: 10px 0; color: #2c5530;">\${loc.name}</h3>
                    <p style="margin: 8px 0; color: #666; font-size: 14px;">\${loc.desc}</p>
                    <small style="color: #999;">GPS: \${loc.coords[0].toFixed(4)}, \${loc.coords[1].toFixed(4)}</small>
                </div>\`);
                console.log(\`✅ Marker \${i+1}: \${loc.name}\`);
            });
            
            L.control.scale({imperial: false, position: 'bottomright'}).addTo(map);
            
            updateStatus('🎯 Končano - 4 turistične lokacije!', true);
            
        } catch (error) {
            console.error('NAPAKA:', error);
            updateStatus('❌ NAPAKA: ' + error.message);
        }
    </script>
</body>
</html>`);
  });

  const httpServer = createServer(app);
  return httpServer;
}
