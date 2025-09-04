import { 
  type Attraction, type Activity, type Cuisine, type Accommodation, type Event, type Poi, type Reservation, type SustainabilityTip,
  type InsertAttraction, type InsertActivity, type InsertCuisine, type InsertAccommodation, type InsertEvent, type InsertPoi, type InsertReservation, type InsertSustainabilityTip
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Attractions
  getAttractions(): Promise<Attraction[]>;
  getAttractionsByCategory(category: string): Promise<Attraction[]>;
  getAttraction(id: string): Promise<Attraction | undefined>;
  createAttraction(attraction: InsertAttraction): Promise<Attraction>;

  // Activities
  getActivities(): Promise<Activity[]>;
  getActivitiesByCategory(category: string): Promise<Activity[]>;
  getActivity(id: string): Promise<Activity | undefined>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Cuisine
  getCuisines(): Promise<Cuisine[]>;
  getCuisine(id: string): Promise<Cuisine | undefined>;
  createCuisine(cuisine: InsertCuisine): Promise<Cuisine>;

  // Accommodation
  getAccommodations(): Promise<Accommodation[]>;
  getAccommodationsByType(type: string): Promise<Accommodation[]>;
  getAccommodation(id: string): Promise<Accommodation | undefined>;
  createAccommodation(accommodation: InsertAccommodation): Promise<Accommodation>;

  // Events
  getEvents(): Promise<Event[]>;
  getUpcomingEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;

  // POIs
  getPois(): Promise<Poi[]>;
  getPoisByType(type: string): Promise<Poi[]>;
  createPoi(poi: InsertPoi): Promise<Poi>;

  // Reservations
  getReservations(): Promise<Reservation[]>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservationStatus(id: string, status: string): Promise<Reservation | undefined>;

  // Sustainability Tips
  getSustainabilityTips(): Promise<SustainabilityTip[]>;
  getSustainabilityTipsByCategory(category: string): Promise<SustainabilityTip[]>;
}

export class MemStorage implements IStorage {
  private attractions: Map<string, Attraction>;
  private activities: Map<string, Activity>;
  private cuisines: Map<string, Cuisine>;
  private accommodations: Map<string, Accommodation>;
  private events: Map<string, Event>;
  private pois: Map<string, Poi>;
  private reservations: Map<string, Reservation>;
  private sustainabilityTips: Map<string, SustainabilityTip>;

  constructor() {
    this.attractions = new Map();
    this.activities = new Map();
    this.cuisines = new Map();
    this.accommodations = new Map();
    this.events = new Map();
    this.pois = new Map();
    this.reservations = new Map();
    this.sustainabilityTips = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed attractions
    const attractionsData: InsertAttraction[] = [
      {
        name_sl: "Krajinski park Kolpa",
        name_en: "Kolpa Landscape Park",
        name_de: "Kolpa Landschaftspark",
        description_sl: "Čudovit naravni park ob reki Kolpi z bogato biodiverziteto in kristalno čisto vodo.",
        description_en: "Beautiful natural park along the Kolpa River with rich biodiversity and crystal-clear water.",
        description_de: "Wunderschöner Naturpark entlang des Flusses Kolpa mit reicher Biodiversität und kristallklarem Wasser.",
        category: "nature",
        latitude: 45.57,
        longitude: 15.31,
        accessibility_features: ["wheelchair_accessible_paths", "accessible_parking"],
        sustainability_rating: 4.8,
        image_url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Izvir Krupe",
        name_en: "Krupa Spring",
        name_de: "Krupa Quelle",
        description_sl: "Mogočen kraški izvir z izjemno modro barvo vode in slikovito okolico.",
        description_en: "Powerful karst spring with exceptionally blue water and picturesque surroundings.",
        description_de: "Mächtige Karstquelle mit außergewöhnlich blauem Wasser und malerischer Umgebung.",
        category: "nature",
        latitude: 45.58,
        longitude: 15.32,
        accessibility_features: ["accessible_viewing_area"],
        sustainability_rating: 4.9,
        image_url: "https://pixabay.com/get/ge5bfa0e24f05ead4f502936659e9e7968ff32fe20d15fcb66d4503fcd6edb8018f51db57ecd7df1b12c6248c5cb131cd400c2849592afaf7e402793bd343fc41_1280.jpg"
      },
      {
        name_sl: "Metliški grad",
        name_en: "Metlika Castle",
        name_de: "Schloss Metlika",
        description_sl: "Srednjeveški grad iz 13. stoletja z bogato zgodovino in čudovitim razgledom.",
        description_en: "13th-century medieval castle with rich history and beautiful views.",
        description_de: "Mittelalterliche Burg aus dem 13. Jahrhundert mit reicher Geschichte und schöner Aussicht.",
        category: "culture",
        latitude: 45.65,
        longitude: 15.31,
        accessibility_features: ["wheelchair_accessible_entrance", "accessible_restrooms"],
        sustainability_rating: 4.2,
        image_url: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Belokranjski muzej",
        name_en: "White Carniola Museum",
        name_de: "Weißkrainer Museum",
        description_sl: "Muzej z bogato zbirko belokranjske kulturne dediščine in tradicije.",
        description_en: "Museum with rich collection of White Carniola cultural heritage and tradition.",
        description_de: "Museum mit reicher Sammlung des Weißkrainer Kulturerbes und Tradition.",
        category: "culture",
        latitude: 45.64,
        longitude: 15.30,
        accessibility_features: ["wheelchair_accessible", "audio_guide", "braille_descriptions"],
        sustainability_rating: 4.0,
        image_url: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Mirna gora",
        name_en: "Mirna Mountain",
        name_de: "Berg Mirna",
        description_sl: "Najvišji vrh Bele krajine s čudovitimi razgledi na okoliške hribe in doline.",
        description_en: "Highest peak of White Carniola with beautiful views of surrounding hills and valleys.",
        description_de: "Höchster Gipfel von Weißkrain mit wunderschönen Ausblicken auf umliegende Hügel und Täler.",
        category: "nature",
        latitude: 45.55,
        longitude: 15.28,
        accessibility_features: ["marked_hiking_trails"],
        sustainability_rating: 4.7,
        image_url: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      }
    ];

    attractionsData.forEach(data => {
      const id = randomUUID();
      this.attractions.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        image_url: data.image_url || null,
        accessibility_features: data.accessibility_features || null,
        sustainability_rating: data.sustainability_rating || null
      });
    });

    // Seed activities
    const activitiesData: InsertActivity[] = [
      {
        name_sl: "Kolesarjenje",
        name_en: "Cycling",
        name_de: "Radfahren",
        description_sl: "Raziskujte čudovite kolesarske poti skozi vinograde in ob reki Kolpi.",
        description_en: "Explore beautiful cycling routes through vineyards and along the Kolpa River.",
        description_de: "Erkunden Sie wunderschöne Radwege durch Weinberge und entlang der Kolpa.",
        duration: "2-6 ur",
        category: "adventure",
        difficulty_level: "easy",
        equipment_needed: ["bicycle", "helmet", "water_bottle"],
        accessibility_features: ["easy_terrain", "rest_stops"],
        sustainability_rating: 4.9,
        image_url: "https://pixabay.com/get/g4240e27c8cd636a4693545ad476ee948d9c387748b0c8a6afc783e1445552cac39106b66972412cf9e57348beb82b4a250299d65c9e259af059347c82bc6e3eb_1280.jpg"
      },
      {
        name_sl: "Rafting na Kolpi",
        name_en: "Kolpa River Rafting",
        name_de: "Rafting auf der Kolpa",
        description_sl: "Adrenalinsko spuščanje po najčistejši reki v Sloveniji.",
        description_en: "Adrenaline descent on Slovenia's cleanest river.",
        description_de: "Adrenalinabfahrt auf Sloweniens sauberstem Fluss.",
        duration: "3-4 ure",
        category: "adventure",
        difficulty_level: "moderate",
        equipment_needed: ["life_jacket", "helmet", "waterproof_clothing"],
        accessibility_features: ["guide_assistance"],
        sustainability_rating: 4.6,
        image_url: "https://pixabay.com/get/g0d58f99e0d9d159750b36d6c2d7f15f4156671dda0746349575c24e55c002e50704432350f240ebfb2134c7e91ac67e5a4d727ed42a78508f2cb373f11560d92_1280.jpg"
      },
      {
        name_sl: "Pohodništvo",
        name_en: "Hiking",
        name_de: "Wandern",
        description_sl: "Odkrijte skrite poti preko Mirne gore in uživajte v čudovitih razgledih.",
        description_en: "Discover hidden trails across Mirna mountain and enjoy beautiful views.",
        description_de: "Entdecken Sie versteckte Pfade über den Berg Mirna und genießen Sie wunderschöne Ausblicke.",
        duration: "1-8 ur",
        category: "adventure",
        difficulty_level: "variable",
        equipment_needed: ["hiking_boots", "backpack", "map"],
        accessibility_features: ["multiple_difficulty_levels", "marked_trails"],
        sustainability_rating: 4.8,
        image_url: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      }
    ];

    activitiesData.forEach(data => {
      const id = randomUUID();
      this.activities.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        duration: data.duration || null,
        image_url: data.image_url || null,
        difficulty_level: data.difficulty_level || null,
        equipment_needed: data.equipment_needed || null,
        accessibility_features: data.accessibility_features || null,
        sustainability_rating: data.sustainability_rating || null
      });
    });

    // Seed cuisine
    const cuisineData: InsertCuisine[] = [
      {
        name_sl: "Belokranjska pogača",
        name_en: "White Carniola Flatbread",
        name_de: "Weißkrainer Fladenbrot",
        description_sl: "Tradicionalni kruh iz ajde",
        description_en: "Traditional buckwheat bread",
        description_de: "Traditionelles Buchweizenbrot",
        type: "food",
        local_ingredients: ["buckwheat", "local_flour"],
        allergens: ["gluten"],
        dietary_options: ["vegetarian"],
        image_url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      },
      {
        name_sl: "Metliška črnina",
        name_en: "Metlika Black Wine",
        name_de: "Metlika Schwarzwein",
        description_sl: "Kakovostno rdeče vino",
        description_en: "Quality red wine",
        description_de: "Hochwertiger Rotwein",
        type: "drink",
        local_ingredients: ["local_grapes", "traditional_methods"],
        allergens: ["sulfites"],
        dietary_options: ["vegan"],
        image_url: "https://pixabay.com/get/g61ae49e01aed7fac41495a69d382a3b9206db6d63e16dd49a50aa9df7063271289cd2ed4aa5c782db4932a301f72db2ae7e6d3b5b0f5fe01d72f1a67fefd59cb_1280.jpg"
      },
      {
        name_sl: "Domače pijače",
        name_en: "Homemade Drinks",
        name_de: "Hausgemachte Getränke",
        description_sl: "Žgane pijače in likerji",
        description_en: "Spirits and liqueurs",
        description_de: "Spirituosen und Liköre",
        type: "drink",
        local_ingredients: ["local_herbs", "fruit_from_region"],
        allergens: [],
        dietary_options: ["gluten_free"],
        image_url: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      },
      {
        name_sl: "Lokalne specialitete",
        name_en: "Local Specialties",
        name_de: "Lokale Spezialitäten",
        description_sl: "Tradicionalne jedi regije",
        description_en: "Traditional regional dishes",
        description_de: "Traditionelle regionale Gerichte",
        type: "food",
        local_ingredients: ["seasonal_vegetables", "local_meat", "herbs"],
        allergens: ["varies_by_dish"],
        dietary_options: ["vegetarian_options", "vegan_options"],
        image_url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      }
    ];

    cuisineData.forEach(data => {
      const id = randomUUID();
      this.cuisines.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        image_url: data.image_url || null,
        local_ingredients: data.local_ingredients || null,
        allergens: data.allergens || null,
        dietary_options: data.dietary_options || null
      });
    });

    // Seed accommodation
    const accommodationData: InsertAccommodation[] = [
      {
        name_sl: "Glamping Resort Kolpa",
        name_en: "Glamping Resort Kolpa",
        name_de: "Glamping Resort Kolpa",
        description_sl: "Luksuzno kampiranje v srcu narave ob reki Kolpi.",
        description_en: "Luxury camping in the heart of nature by the Kolpa River.",
        description_de: "Luxuscämping im Herzen der Natur am Fluss Kolpa.",
        type: "glamping",
        price_per_night: 85,
        rating: 4.8,
        latitude: 45.58,
        longitude: 15.31,
        accessibility_features: ["wheelchair_accessible_units", "accessible_bathrooms"],
        amenities: ["river_access", "restaurant", "wifi", "parking"],
        sustainability_certifications: ["eco_friendly", "local_sourcing"],
        contact_info: {"email": "info@glampingkolpa.si", "phone": "+386 7 305 8100"},
        availability: {"seasons": ["spring", "summer", "autumn"]},
        image_url: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Turistična kmetija Zoran",
        name_en: "Tourist Farm Zoran",
        name_de: "Touristischer Bauernhof Zoran",
        description_sl: "Pristno doživetje podeželskega življenja z domačo hrano.",
        description_en: "Authentic rural life experience with homemade food.",
        description_de: "Authentisches ländliches Lebenserlebnis mit hausgemachtem Essen.",
        type: "farm",
        price_per_night: 60,
        rating: 4.9,
        latitude: 45.56,
        longitude: 15.29,
        accessibility_features: ["ground_floor_rooms"],
        amenities: ["homemade_meals", "farm_animals", "organic_garden", "parking"],
        sustainability_certifications: ["organic_certified", "local_community_support"],
        contact_info: {"email": "zoran@kmetija.si", "phone": "+386 7 306 7200"},
        availability: {"seasons": ["all_year"]},
        image_url: "https://pixabay.com/get/g1a2f8919f7abfdd055bb17d6bc5bd20a6580048723c2546f02cdacfbeac6a92910626a46cce179f9218659fe361269a32ffe90aab2ff93b43af0293a0f463a91_1280.jpg"
      },
      {
        name_sl: "Kamp Podzemelj",
        name_en: "Camp Podzemelj",
        name_de: "Campingplatz Podzemelj",
        description_sl: "Mirno kampiranje ob reki z možnostjo najema opreme.",
        description_en: "Peaceful camping by the river with equipment rental available.",
        description_de: "Ruhiges Campen am Fluss mit Ausrüstungsverleih.",
        type: "camp",
        price_per_night: 25,
        rating: 4.6,
        latitude: 45.57,
        longitude: 15.32,
        accessibility_features: ["accessible_facilities", "level_terrain"],
        amenities: ["river_access", "equipment_rental", "shower_facilities", "electricity"],
        sustainability_certifications: ["waste_management", "water_conservation"],
        contact_info: {"email": "info@kamp-podzemelj.si", "phone": "+386 7 305 6500"},
        availability: {"seasons": ["spring", "summer", "autumn"]},
        image_url: "https://images.unsplash.com/photo-1487730116645-74489c95b41b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      }
    ];

    accommodationData.forEach(data => {
      const id = randomUUID();
      this.accommodations.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        image_url: data.image_url || null,
        price_per_night: data.price_per_night || null,
        rating: data.rating || null,
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        accessibility_features: data.accessibility_features || null,
        amenities: data.amenities || null,
        sustainability_certifications: data.sustainability_certifications || null,
        contact_info: data.contact_info || null,
        availability: data.availability || null
      });
    });

    // Seed events
    const eventsData: InsertEvent[] = [
      {
        name_sl: "Belokranjski večeri",
        name_en: "White Carniola Evenings",
        name_de: "Weißkrainer Abende",
        description_sl: "Tradicionalna glasba in ples v kulturnem domu Metlika",
        description_en: "Traditional music and dance at Metlika Cultural Center",
        description_de: "Traditionelle Musik und Tanz im Kulturzentrum Metlika",
        date: new Date('2024-03-15'),
        category: "culture",
        location: "Metlika"
      },
      {
        name_sl: "Pohodniški dan na Mirni gori",
        name_en: "Hiking Day on Mirna Mountain",
        name_de: "Wandertag auf dem Berg Mirna",
        description_sl: "Vodeni pohod z lokalnim vodnikom in degustacijo",
        description_en: "Guided hike with local guide and tasting",
        description_de: "Geführte Wanderung mit lokalem Führer und Verkostung",
        date: new Date('2024-03-22'),
        category: "adventure",
        location: "Mirna gora"
      },
      {
        name_sl: "Festival belokranjske kulinarike",
        name_en: "White Carniola Culinary Festival",
        name_de: "Weißkrainer Kulinarikfestival",
        description_sl: "Okušajte tradicionalne jedi in pijače regije",
        description_en: "Taste traditional dishes and drinks of the region",
        description_de: "Probieren Sie traditionelle Gerichte und Getränke der Region",
        date: new Date('2024-04-05'),
        category: "cuisine",
        location: "Semič"
      }
    ];

    eventsData.forEach(data => {
      const id = randomUUID();
      this.events.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        location: data.location || null
      });
    });

    // Seed POIs (Points of Interest for enhanced features)
    const poisData: InsertPoi[] = [
      {
        name_sl: "Javni WC Metlika",
        name_en: "Public WC Metlika",
        name_de: "Öffentliche Toilette Metlika",
        description_sl: "Čist in dostopen javni WC",
        description_en: "Clean and accessible public restroom",
        description_de: "Saubere und zugängliche öffentliche Toilette",
        type: "wc",
        latitude: 45.65,
        longitude: 15.31,
        accessibility_features: ["wheelchair_accessible", "baby_changing"],
        real_time_data: { occupancy: "available", last_cleaned: "2024-01-15T10:00:00Z" },
        operating_hours: { open: "06:00", close: "22:00" }
      },
      {
        name_sl: "Parkirišče Kolpa",
        name_en: "Kolpa Parking",
        name_de: "Kolpa Parkplatz",
        description_sl: "Veliko parkirišče ob reki",
        description_en: "Large parking area by the river",
        description_de: "Großer Parkplatz am Fluss",
        type: "parking",
        latitude: 45.57,
        longitude: 15.31,
        accessibility_features: ["disabled_parking_spaces"],
        real_time_data: { available_spaces: 45, total_spaces: 80 },
        operating_hours: { open: "24/7" }
      },
      {
        name_sl: "Petrol postaja Semič",
        name_en: "Petrol Station Semič",
        name_de: "Tankstelle Semič",
        description_sl: "Bencinska postaja z osnovno oskrbo",
        description_en: "Gas station with basic supplies",
        description_de: "Tankstelle mit Grundversorgung",
        type: "gas_station",
        latitude: 45.67,
        longitude: 15.32,
        accessibility_features: ["accessible_pump"],
        real_time_data: { fuel_available: true, shop_open: true },
        operating_hours: { open: "06:00", close: "22:00" },
        contact_info: { phone: "+386 7 356 7100" }
      },
      {
        name_sl: "Postajališče za avtodome",
        name_en: "RV Stop Area",
        name_de: "Wohnmobil-Stellplatz",
        description_sl: "Opremljeno postajališče za avtodome",
        description_en: "Equipped RV parking area",
        description_de: "Ausgestatteter Wohnmobil-Stellplatz",
        type: "rv_stop",
        latitude: 45.58,
        longitude: 15.30,
        accessibility_features: ["level_ground", "power_hookup"],
        real_time_data: { available_spots: 8, total_spots: 12 },
        operating_hours: { open: "24/7" }
      }
    ];

    poisData.forEach(data => {
      const id = randomUUID();
      this.pois.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        real_time_data: data.real_time_data || null,
        operating_hours: data.operating_hours || null,
        contact_info: data.contact_info || null,
        accessibility_features: data.accessibility_features || null,
        description_sl: data.description_sl || null,
        description_en: data.description_en || null,
        description_de: data.description_de || null
      });
    });

    // Seed Sustainability Tips
    const sustainabilityData: InsertSustainabilityTip[] = [
      {
        title_sl: "Uporaba javnega prevoza",
        title_en: "Use Public Transportation",
        title_de: "Öffentliche Verkehrsmittel nutzen",
        content_sl: "Prispevajte k čistejšemu okolju z uporabo avtobusov in vlakov za obisk Bele krajine.",
        content_en: "Contribute to a cleaner environment by using buses and trains to visit White Carniola.",
        content_de: "Tragen Sie zu einer saubereren Umwelt bei, indem Sie Busse und Züge für den Besuch von Weißkrain nutzen.",
        category: "transport",
        icon: "bus",
        priority: 1
      },
      {
        title_sl: "Lokalno nakupovanje",
        title_en: "Shop Local",
        title_de: "Lokal einkaufen",
        content_sl: "Podprimo lokalne proizvajalce in obrtniki. Kupujte sveže izdelke na tržnicah.",
        content_en: "Support local producers and artisans. Buy fresh products at local markets.",
        content_de: "Unterstützen Sie lokale Produzenten und Handwerker. Kaufen Sie frische Produkte auf lokalen Märkten.",
        category: "local_support",
        icon: "shopping-bag",
        priority: 2
      },
      {
        title_sl: "Ločeno zbiranje odpadkov",
        title_en: "Separate Waste Collection",
        title_de: "Mülltrennung",
        content_sl: "Pravilno ločujte odpadke in uporabljajte reciklažne zabojnike.",
        content_en: "Properly separate waste and use recycling containers.",
        content_de: "Trennen Sie Abfälle ordnungsgemäß und nutzen Sie Recycling-Container.",
        category: "waste",
        icon: "recycle",
        priority: 3
      },
      {
        title_sl: "Varčevanje z vodo",
        title_en: "Water Conservation",
        title_de: "Wassersparen",
        content_sl: "Varčujte z vodo pri kopanju v naravnih izviren in rekah.",
        content_en: "Conserve water when bathing in natural springs and rivers.",
        content_de: "Sparen Sie Wasser beim Baden in natürlichen Quellen und Flüssen.",
        category: "energy",
        icon: "droplets",
        priority: 2
      }
    ];

    sustainabilityData.forEach(data => {
      const id = randomUUID();
      this.sustainabilityTips.set(id, { 
        ...data, 
        id, 
        created_at: new Date(),
        icon: data.icon || null,
        priority: data.priority || 1
      });
    });
  }

  // Attractions
  async getAttractions(): Promise<Attraction[]> {
    return Array.from(this.attractions.values());
  }

  async getAttractionsByCategory(category: string): Promise<Attraction[]> {
    return Array.from(this.attractions.values()).filter(
      attraction => attraction.category === category
    );
  }

  async getAttraction(id: string): Promise<Attraction | undefined> {
    return this.attractions.get(id);
  }

  async createAttraction(insertAttraction: InsertAttraction): Promise<Attraction> {
    const id = randomUUID();
    const attraction: Attraction = { 
      ...insertAttraction, 
      id, 
      created_at: new Date(),
      image_url: insertAttraction.image_url || null,
      accessibility_features: insertAttraction.accessibility_features || null,
      sustainability_rating: insertAttraction.sustainability_rating || null
    };
    this.attractions.set(id, attraction);
    return attraction;
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values());
  }

  async getActivitiesByCategory(category: string): Promise<Activity[]> {
    return Array.from(this.activities.values()).filter(
      activity => activity.category === category
    );
  }

  async getActivity(id: string): Promise<Activity | undefined> {
    return this.activities.get(id);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = { 
      ...insertActivity, 
      id, 
      created_at: new Date(),
      duration: insertActivity.duration || null,
      image_url: insertActivity.image_url || null,
      difficulty_level: insertActivity.difficulty_level || null,
      equipment_needed: insertActivity.equipment_needed || null,
      accessibility_features: insertActivity.accessibility_features || null,
      sustainability_rating: insertActivity.sustainability_rating || null
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Cuisine
  async getCuisines(): Promise<Cuisine[]> {
    return Array.from(this.cuisines.values());
  }

  async getCuisine(id: string): Promise<Cuisine | undefined> {
    return this.cuisines.get(id);
  }

  async createCuisine(insertCuisine: InsertCuisine): Promise<Cuisine> {
    const id = randomUUID();
    const cuisine: Cuisine = { 
      ...insertCuisine, 
      id, 
      created_at: new Date(),
      image_url: insertCuisine.image_url || null,
      local_ingredients: insertCuisine.local_ingredients || null,
      allergens: insertCuisine.allergens || null,
      dietary_options: insertCuisine.dietary_options || null
    };
    this.cuisines.set(id, cuisine);
    return cuisine;
  }

  // Accommodation
  async getAccommodations(): Promise<Accommodation[]> {
    return Array.from(this.accommodations.values());
  }

  async getAccommodationsByType(type: string): Promise<Accommodation[]> {
    return Array.from(this.accommodations.values()).filter(
      accommodation => accommodation.type === type
    );
  }

  async getAccommodation(id: string): Promise<Accommodation | undefined> {
    return this.accommodations.get(id);
  }

  async createAccommodation(insertAccommodation: InsertAccommodation): Promise<Accommodation> {
    const id = randomUUID();
    const accommodation: Accommodation = { 
      ...insertAccommodation, 
      id, 
      created_at: new Date(),
      image_url: insertAccommodation.image_url || null,
      price_per_night: insertAccommodation.price_per_night || null,
      rating: insertAccommodation.rating || null,
      latitude: insertAccommodation.latitude || null,
      longitude: insertAccommodation.longitude || null,
      accessibility_features: insertAccommodation.accessibility_features || null,
      amenities: insertAccommodation.amenities || null,
      sustainability_certifications: insertAccommodation.sustainability_certifications || null,
      contact_info: insertAccommodation.contact_info || null,
      availability: insertAccommodation.availability || null
    };
    this.accommodations.set(id, accommodation);
    return accommodation;
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getUpcomingEvents(): Promise<Event[]> {
    const now = new Date();
    return Array.from(this.events.values()).filter(
      event => event.date > now
    ).sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const event: Event = { 
      ...insertEvent, 
      id, 
      created_at: new Date(),
      location: insertEvent.location || null
    };
    this.events.set(id, event);
    return event;
  }

  // POIs
  async getPois(): Promise<Poi[]> {
    return Array.from(this.pois.values());
  }

  async getPoisByType(type: string): Promise<Poi[]> {
    return Array.from(this.pois.values()).filter(poi => poi.type === type);
  }

  async createPoi(insertPoi: InsertPoi): Promise<Poi> {
    const id = randomUUID();
    const poi: Poi = { 
      ...insertPoi, 
      id, 
      created_at: new Date(),
      real_time_data: insertPoi.real_time_data || null,
      operating_hours: insertPoi.operating_hours || null,
      contact_info: insertPoi.contact_info || null,
      accessibility_features: insertPoi.accessibility_features || [],
      description_sl: insertPoi.description_sl || null,
      description_en: insertPoi.description_en || null,
      description_de: insertPoi.description_de || null
    };
    this.pois.set(id, poi);
    return poi;
  }

  // Reservations
  async getReservations(): Promise<Reservation[]> {
    return Array.from(this.reservations.values());
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const id = randomUUID();
    const reservation: Reservation = { 
      ...insertReservation, 
      id, 
      created_at: new Date(),
      user_phone: insertReservation.user_phone || null,
      special_requests: insertReservation.special_requests || null,
      status: insertReservation.status || "pending"
    };
    this.reservations.set(id, reservation);
    return reservation;
  }

  async updateReservationStatus(id: string, status: string): Promise<Reservation | undefined> {
    const reservation = this.reservations.get(id);
    if (reservation) {
      reservation.status = status;
      this.reservations.set(id, reservation);
    }
    return reservation;
  }

  // Sustainability Tips
  async getSustainabilityTips(): Promise<SustainabilityTip[]> {
    return Array.from(this.sustainabilityTips.values()).sort((a, b) => (a.priority || 1) - (b.priority || 1));
  }

  async getSustainabilityTipsByCategory(category: string): Promise<SustainabilityTip[]> {
    return Array.from(this.sustainabilityTips.values())
      .filter(tip => tip.category === category)
      .sort((a, b) => (a.priority || 1) - (b.priority || 1));
  }
}

export const storage = new MemStorage();
