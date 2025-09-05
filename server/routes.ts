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
  app.get("/api/zemljevid", (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const htmlContent = '<!DOCTYPE html><html><head><title>Bela krajina zemljevid</title><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/><style>body{margin:0;padding:0;font-family:Arial}#map{height:100vh;width:100vw;background:#e6f3ff}.status{position:fixed;top:10px;left:10px;background:rgba(255,255,255,0.9);padding:5px 10px;border-radius:4px;font-size:12px;z-index:10000;border:1px solid #333}.success{background:rgba(0,255,0,0.8);color:white}</style></head><body><div id="status" class="status">🔄 Loading...</div><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>const s=document.getElementById("status");function u(m,ok){s.textContent=m;if(ok)s.className="status success";console.log(m)}try{u("🗺️ Creating map...");const m=L.map("map").setView([45.583,15.133],11);u("🌍 Adding tiles...");const t=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OSM",maxZoom:18});let c=0;t.on("tileload",()=>{c++;if(c>=5){u("✅ Map works!",1);setTimeout(()=>s.style.display="none",2000)}});t.addTo(m);u("📍 Adding locations...");const loc=[{n:"🏰 Metliški grad",c:[45.5611,15.2286],d:"Historic castle"},{n:"🏕️ Kamp Bela krajina",c:[45.564,15.16],d:"Camping by Kolpa river"},{n:"🍴 Restavracija Kolpa",c:[45.5772,15.1234],d:"Traditional cuisine"},{n:"🌳 Park Vinica",c:[45.523,15.135],d:"Nature park for walks"}];loc.forEach((l,i)=>{const mk=L.marker(l.c).addTo(m);mk.bindPopup(`<div style="text-align:center;min-width:180px"><h3 style="margin:8px 0;color:#2c5530">${l.n}</h3><p style="margin:5px 0;color:#666;font-size:13px">${l.d}</p><small style="color:#999">GPS: ${l.c[0].toFixed(4)}, ${l.c[1].toFixed(4)}</small></div>`);console.log(`✅ Marker ${i+1}: ${l.n}`)});L.control.scale({imperial:false,position:"bottomright"}).addTo(m);u("🎯 Done - 4 locations!",1)}catch(e){console.error("ERROR:",e);u("❌ ERROR: "+e.message)}</script></body></html>';
    res.send(htmlContent);
  });

  // Serve static HTML file directly
  app.get("/static-zemljevid", (req, res) => {
    res.sendFile(path.join(process.cwd(), 'static-map.html'));
  });

  // Serve the proper public folder structure
  app.get("/projekt", (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
  });
  
  app.get("/map.js", (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'map.js'));
  });

  // Bypass Vite completely with a simple JSON route that returns HTML  
  app.get("/api/map-html", (req, res) => {
    res.json({
      html: '<!DOCTYPE html><html><head><title>Bela krajina</title><meta charset="utf-8"/><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/><style>body{margin:0;padding:0}#map{height:100vh;width:100vw;background:#e6f3ff}.status{position:fixed;top:10px;left:10px;background:rgba(255,255,255,0.9);padding:5px 10px;border-radius:4px;font-size:12px;z-index:10000;border:1px solid #333}.success{background:rgba(0,255,0,0.8);color:white}</style></head><body><div id="status" class="status">🔄 Loading...</div><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>const s=document.getElementById("status");function u(m,ok){s.textContent=m;if(ok)s.className="status success";console.log(m)}try{u("🗺️ Creating map...");const m=L.map("map").setView([45.583,15.133],11);u("🌍 Adding tiles...");const t=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OSM",maxZoom:18});let c=0;t.on("tileload",()=>{c++;if(c>=5){u("✅ Map works!",1);setTimeout(()=>s.style.display="none",2000)}});t.addTo(m);u("📍 Adding locations...");const loc=[{n:"🏰 Metliški grad",c:[45.5611,15.2286],d:"Historic castle"},{n:"🏕️ Kamp Bela krajina",c:[45.564,15.16],d:"Camping by Kolpa river"},{n:"🍴 Restavracija Kolpa",c:[45.5772,15.1234],d:"Traditional cuisine"},{n:"🌳 Park Vinica",c:[45.523,15.135],d:"Nature park for walks"}];loc.forEach((l,i)=>{const mk=L.marker(l.c).addTo(m);mk.bindPopup("<div style=\\"text-align:center;min-width:180px\\"><h3 style=\\"margin:8px 0;color:#2c5530\\">"+l.n+"</h3><p style=\\"margin:5px 0;color:#666;font-size:13px\\">"+l.d+"</p><small style=\\"color:#999\\">GPS: "+l.c[0].toFixed(4)+", "+l.c[1].toFixed(4)+"</small></div>");console.log("✅ Marker "+(i+1)+": "+l.n)});L.control.scale({imperial:false,position:"bottomright"}).addTo(m);u("🎯 Done - 4 locations!",1)}catch(e){console.error("ERROR:",e);u("❌ ERROR: "+e.message)}</script></body></html>'
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
