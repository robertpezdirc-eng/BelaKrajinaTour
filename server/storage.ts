import { 
  type Attraction, type Activity, type Cuisine, type Accommodation, type Event,
  type InsertAttraction, type InsertActivity, type InsertCuisine, type InsertAccommodation, type InsertEvent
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
}

export class MemStorage implements IStorage {
  private attractions: Map<string, Attraction>;
  private activities: Map<string, Activity>;
  private cuisines: Map<string, Cuisine>;
  private accommodations: Map<string, Accommodation>;
  private events: Map<string, Event>;

  constructor() {
    this.attractions = new Map();
    this.activities = new Map();
    this.cuisines = new Map();
    this.accommodations = new Map();
    this.events = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed attractions
    const attractionsData: InsertAttraction[] = [
      {
        name_sl: "Krajinski park Kolpa",
        name_en: "Kolpa Landscape Park",
        description_sl: "Čudovit naravni park ob reki Kolpi z bogato biodiverziteto in kristalno čisto vodo.",
        description_en: "Beautiful natural park along the Kolpa River with rich biodiversity and crystal-clear water.",
        category: "nature",
        latitude: 45.57,
        longitude: 15.31,
        image_url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Izvir Krupe",
        name_en: "Krupa Spring",
        description_sl: "Mogočen kraški izvir z izjemno modro barvo vode in slikovito okolico.",
        description_en: "Powerful karst spring with exceptionally blue water and picturesque surroundings.",
        category: "nature",
        latitude: 45.58,
        longitude: 15.32,
        image_url: "https://pixabay.com/get/ge5bfa0e24f05ead4f502936659e9e7968ff32fe20d15fcb66d4503fcd6edb8018f51db57ecd7df1b12c6248c5cb131cd400c2849592afaf7e402793bd343fc41_1280.jpg"
      },
      {
        name_sl: "Metliški grad",
        name_en: "Metlika Castle",
        description_sl: "Srednjeveški grad iz 13. stoletja z bogato zgodovino in čudovitim razgledom.",
        description_en: "13th-century medieval castle with rich history and beautiful views.",
        category: "culture",
        latitude: 45.65,
        longitude: 15.31,
        image_url: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Belokranjski muzej",
        name_en: "White Carniola Museum",
        description_sl: "Muzej z bogato zbirko belokranjske kulturne dediščine in tradicije.",
        description_en: "Museum with rich collection of White Carniola cultural heritage and tradition.",
        category: "culture",
        latitude: 45.64,
        longitude: 15.30,
        image_url: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Mirna gora",
        name_en: "Mirna Mountain",
        description_sl: "Najvišji vrh Bele krajine s čudovitimi razgledi na okoliške hribe in doline.",
        description_en: "Highest peak of White Carniola with beautiful views of surrounding hills and valleys.",
        category: "nature",
        latitude: 45.55,
        longitude: 15.28,
        image_url: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      }
    ];

    attractionsData.forEach(data => {
      const id = randomUUID();
      this.attractions.set(id, { ...data, id, created_at: new Date() });
    });

    // Seed activities
    const activitiesData: InsertActivity[] = [
      {
        name_sl: "Kolesarjenje",
        name_en: "Cycling",
        description_sl: "Raziskujte čudovite kolesarske poti skozi vinograde in ob reki Kolpi.",
        description_en: "Explore beautiful cycling routes through vineyards and along the Kolpa River.",
        duration: "2-6 ur",
        category: "adventure",
        image_url: "https://pixabay.com/get/g4240e27c8cd636a4693545ad476ee948d9c387748b0c8a6afc783e1445552cac39106b66972412cf9e57348beb82b4a250299d65c9e259af059347c82bc6e3eb_1280.jpg"
      },
      {
        name_sl: "Rafting na Kolpi",
        name_en: "Kolpa River Rafting",
        description_sl: "Adrenalinsko spuščanje po najčistejši reki v Sloveniji.",
        description_en: "Adrenaline descent on Slovenia's cleanest river.",
        duration: "3-4 ure",
        category: "adventure",
        image_url: "https://pixabay.com/get/g0d58f99e0d9d159750b36d6c2d7f15f4156671dda0746349575c24e55c002e50704432350f240ebfb2134c7e91ac67e5a4d727ed42a78508f2cb373f11560d92_1280.jpg"
      },
      {
        name_sl: "Pohodništvo",
        name_en: "Hiking",
        description_sl: "Odkrijte skrite poti preko Mirne gore in uživajte v čudovitih razgledih.",
        description_en: "Discover hidden trails across Mirna mountain and enjoy beautiful views.",
        duration: "1-8 ur",
        category: "adventure",
        image_url: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      }
    ];

    activitiesData.forEach(data => {
      const id = randomUUID();
      this.activities.set(id, { ...data, id, created_at: new Date() });
    });

    // Seed cuisine
    const cuisineData: InsertCuisine[] = [
      {
        name_sl: "Belokranjska pogača",
        name_en: "White Carniola Flatbread",
        description_sl: "Tradicionalni kruh iz ajde",
        description_en: "Traditional buckwheat bread",
        type: "food",
        image_url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      },
      {
        name_sl: "Metliška črnina",
        name_en: "Metlika Black Wine",
        description_sl: "Kakovostno rdeče vino",
        description_en: "Quality red wine",
        type: "drink",
        image_url: "https://pixabay.com/get/g61ae49e01aed7fac41495a69d382a3b9206db6d63e16dd49a50aa9df7063271289cd2ed4aa5c782db4932a301f72db2ae7e6d3b5b0f5fe01d72f1a67fefd59cb_1280.jpg"
      },
      {
        name_sl: "Domače pijače",
        name_en: "Homemade Drinks",
        description_sl: "Žgane pijače in likerji",
        description_en: "Spirits and liqueurs",
        type: "drink",
        image_url: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      },
      {
        name_sl: "Lokalne specialitete",
        name_en: "Local Specialties",
        description_sl: "Tradicionalne jedi regije",
        description_en: "Traditional regional dishes",
        type: "food",
        image_url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      }
    ];

    cuisineData.forEach(data => {
      const id = randomUUID();
      this.cuisines.set(id, { ...data, id, created_at: new Date() });
    });

    // Seed accommodation
    const accommodationData: InsertAccommodation[] = [
      {
        name_sl: "Glamping Resort Kolpa",
        name_en: "Glamping Resort Kolpa",
        description_sl: "Luksuzno kampiranje v srcu narave ob reki Kolpi.",
        description_en: "Luxury camping in the heart of nature by the Kolpa River.",
        type: "glamping",
        price_per_night: 85,
        rating: 4.8,
        image_url: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      },
      {
        name_sl: "Turistična kmetija Zoran",
        name_en: "Tourist Farm Zoran",
        description_sl: "Pristno doživetje podeželskega življenja z domačo hrano.",
        description_en: "Authentic rural life experience with homemade food.",
        type: "farm",
        price_per_night: 60,
        rating: 4.9,
        image_url: "https://pixabay.com/get/g1a2f8919f7abfdd055bb17d6bc5bd20a6580048723c2546f02cdacfbeac6a92910626a46cce179f9218659fe361269a32ffe90aab2ff93b43af0293a0f463a91_1280.jpg"
      },
      {
        name_sl: "Kamp Podzemelj",
        name_en: "Camp Podzemelj",
        description_sl: "Mirno kampiranje ob reki z možnostjo najema opreme.",
        description_en: "Peaceful camping by the river with equipment rental available.",
        type: "camp",
        price_per_night: 25,
        rating: 4.6,
        image_url: "https://images.unsplash.com/photo-1487730116645-74489c95b41b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"
      }
    ];

    accommodationData.forEach(data => {
      const id = randomUUID();
      this.accommodations.set(id, { ...data, id, created_at: new Date() });
    });

    // Seed events
    const eventsData: InsertEvent[] = [
      {
        name_sl: "Belokranjski večeri",
        name_en: "White Carniola Evenings",
        description_sl: "Tradicionalna glasba in ples v kulturnem domu Metlika",
        description_en: "Traditional music and dance at Metlika Cultural Center",
        date: new Date('2024-03-15'),
        category: "culture",
        location: "Metlika"
      },
      {
        name_sl: "Pohodniški dan na Mirni gori",
        name_en: "Hiking Day on Mirna Mountain",
        description_sl: "Vodeni pohod z lokalnim vodnikom in degustacijo",
        description_en: "Guided hike with local guide and tasting",
        date: new Date('2024-03-22'),
        category: "adventure",
        location: "Mirna gora"
      },
      {
        name_sl: "Festival belokranjske kulinarike",
        name_en: "White Carniola Culinary Festival",
        description_sl: "Okušajte tradicionalne jedi in pijače regije",
        description_en: "Taste traditional dishes and drinks of the region",
        date: new Date('2024-04-05'),
        category: "cuisine",
        location: "Semič"
      }
    ];

    eventsData.forEach(data => {
      const id = randomUUID();
      this.events.set(id, { ...data, id, created_at: new Date() });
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
    const attraction: Attraction = { ...insertAttraction, id, created_at: new Date() };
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
    const activity: Activity = { ...insertActivity, id, created_at: new Date() };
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
    const cuisine: Cuisine = { ...insertCuisine, id, created_at: new Date() };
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
    const accommodation: Accommodation = { ...insertAccommodation, id, created_at: new Date() };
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
    const event: Event = { ...insertEvent, id, created_at: new Date() };
    this.events.set(id, event);
    return event;
  }
}

export const storage = new MemStorage();
