import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup, ScaleControl, useMap, Polyline } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-routing-machine';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Utensils, Tent, TreePine, Mountain, Navigation, Car, Bike, User, Play, Pause, SkipForward, Plus, Info } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";
import type { Attraction } from "@shared/schema";

interface RealLocation {
  name: string;
  type: 'kamp' | 'restavracija' | 'aktivnost' | 'narava' | 'turisticna_kmetija' | 'parkirisce' | 'grad' | 'naslov';
  lat: number;
  lng: number;
  image?: string;
  alt_sl?: string;
  alt_en?: string;
  alt_de?: string;
  description_sl?: string;
  description_en?: string;
  description_de?: string;
  link?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  opening_hours?: string;
  price_range?: string;
  amenities?: string[];
  rating?: number;
  parking_available?: boolean;
  wifi_available?: boolean;
  pet_friendly?: boolean;
}

interface AdvancedLocation {
  ime: string;
  tip: string;
  gps: { lat: number; lng: number };
  populacija?: number;
  glavne_znamenitosti?: string[];
  demografski_opis?: string;
  kulturni_kontekst?: string;
  lokalne_posebnosti?: string[];
  opis: string;
  znamenitosti: string;
  cas_potovanja: { hoda: string; kolo: string; avto: string };
  naslov: string;
  telefon?: string;
  cenik: string;
}

interface RouteState {
  path: Array<{ lat: number; lng: number }>;
  color: string;
  polyline?: L.Polyline;
}

interface VoiceGuideState {
  isPlaying: boolean;
  currentIndex: number;
  currentRoute: 'pes' | 'kolo' | 'avto' | null;
}

// Custom ikone za različne tipe lokacij
const icons = {
  kamp: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3081/3081648.png', // camp icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  restavracija: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3595/3595458.png', // restaurant icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  aktivnost: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/1046/1046784.png', // activity icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  narava: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/1077/1077114.png', // castle/park icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  turisticna_kmetija: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/2990/2990507.png', // farm icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  parkirisce: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/2603/2603479.png', // parking icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  grad: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/1565/1565528.png', // castle icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  }),
  naslov: L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3177/3177361.png', // address/location icon
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
  })
};

// Dodaj manjkajoče lokacije iz HTML primera z detajlnimi informacijami
const additionalLocations: RealLocation[] = [
  { 
    name: "Glamping Kolpa Resort", 
    type: "kamp", 
    lat: 45.5800, 
    lng: 15.3080, 
    address: "Krasinec 15, 8340 Črnomelj",
    phone: "+386 7 306 43 00",
    email: "info@kolpa-resort.si",
    website: "https://kolpa-resort.si",
    opening_hours: "April - Oktober: 8:00-20:00",
    price_range: "€25-45/noč",
    amenities: ["WiFi", "Restavracija", "Kopanje", "Ribolov", "Kolesarske poti"],
    rating: 4.5,
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Luksuzni glamping ob kristalno čisti reki Kolpi z različnimi nastanitvami",
    description_en: "Luxury glamping by crystal clear Kolpa River with various accommodations",
    description_de: "Luxus-Glamping am kristallklaren Kolpa-Fluss mit verschiedenen Unterkünften",
    link: "https://kamzmulcem.si/zeleni-kulinaricni-in-adrenalinski-odklop-v-beli-krajini/"
  },
  { 
    name: "Eko vasica Rinčica", 
    type: "kamp", 
    lat: 45.5800, 
    lng: 15.3080, 
    description_sl: "Eko vasica v Rinčici",
    description_en: "Eco village in Rinčica",
    description_de: "Öko-Dorf in Rinčica",
    link: "https://kamzmulcem.si/zeleni-kulinaricni-in-adrenalinski-odklop-v-beli-krajini/"
  },
  { 
    name: "Lahinja Landscape Park", 
    type: "narava", 
    lat: 45.5742, 
    lng: 15.2706, 
    description_sl: "Krajinski park Lahinja",
    description_en: "Lahinja Landscape Park",
    description_de: "Landschaftspark Lahinja",
    link: "https://www.belakrajina.si/en/visit-us/natural-attractions/"
  },
  { 
    name: "Divji Potok", 
    type: "narava", 
    lat: 45.5900, 
    lng: 15.3500, 
    description_sl: "Naravna znamenitost Divji Potok",
    description_en: "Natural attraction Divji Potok",
    description_de: "Naturattraktion Divji Potok",
    link: "https://www.belakrajina.si/en/visit-us/natural-attractions/"
  },
  { 
    name: "Adrenalinski park Podzemelj", 
    type: "aktivnost", 
    lat: 45.6142, 
    lng: 15.3036, 
    description_sl: "Adrenalinski park s črtalnami",
    description_en: "Adventure park with zip lines",
    description_de: "Abenteuerpark mit Seilrutschen",
    link: "https://www.belakrajina.si/sl/dozivetja/adrenalinski-park-podzemelj/"
  },
  {
    name: "Gostilna Veselič",
    type: "restavracija",
    lat: 45.5647,
    lng: 15.1783,
    address: "Črnomelj 54, 8340 Črnomelj",
    phone: "+386 7 356 70 11",
    email: "info@gostilna-veselic.si",
    website: "https://gostilna-veselic.si",
    opening_hours: "To-Ne: 11:00-22:00, Po: zaprto",
    price_range: "€8-18/jed",
    amenities: ["Tradicionalna hrana", "Belokranjske specialitete", "Vinski klet", "Terasa"],
    rating: 4.6,
    parking_available: true,
    wifi_available: true,
    pet_friendly: false,
    description_sl: "Tradicionalna gostilna z belokranjskimi specialitetami in domačimi vini",
    description_en: "Traditional inn with White Carniola specialties and local wines",
    description_de: "Traditionelles Gasthaus mit Weißkrain-Spezialitäten und lokalen Weinen"
  },
  {
    name: "Turistična kmetija Badovinac",
    type: "turisticna_kmetija",
    lat: 45.5521,
    lng: 15.2100,
    address: "Podzemelj 34, 8340 Črnomelj",
    phone: "+386 7 307 12 34",
    email: "badovinac@gmail.com",
    opening_hours: "Cel dan po dogovoru",
    price_range: "€20-35/osebo",
    amenities: ["Domača hrana", "Vinske kleti", "Konji", "Sadovnjak", "Čebelarstvo"],
    rating: 4.7,
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Tradicionalna turistična kmetija z domačo hrano in vini",
    description_en: "Traditional tourist farm with homemade food and wines",
    description_de: "Traditioneller Touristenbauernhof mit hausgemachtem Essen und Weinen"
  },
  {
    name: "Parkirišče Kolpa",
    type: "parkirisce",
    lat: 45.5789,
    lng: 15.3012,
    address: "Ob Kolpi, 8340 Črnomelj",
    phone: "+386 7 306 20 00",
    opening_hours: "24/7",
    price_range: "€2/dan",
    amenities: ["WC", "Pitnik", "Smeške", "Osvetljeno"],
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Glavno parkirišče ob reki Kolpi z dostopom do kopališč",
    description_en: "Main parking by Kolpa River with access to swimming areas",
    description_de: "Hauptparkplatz am Kolpa-Fluss mit Zugang zu Schwimmbereichen"
  },

  // GRADOVI 🏰 (4 lokacij)
  {
    name: "Žužemberk",
    type: "grad",
    lat: 45.8406,
    lng: 14.9358,
    address: "Grajska ulica 13, 8360 Žužemberk",
    phone: "+386 7 388 13 88",
    opening_hours: "April-Oktober: 9:00-17:00",
    price_range: "€4-8/oseba",
    amenities: ["Muzej", "Razgled", "Vodene ture", "Parkirišče"],
    rating: 4.3,
    parking_available: true,
    wifi_available: true,
    pet_friendly: false,
    description_sl: "Zgodovinski grad ob reki z muzejem in čudovitim razgledom",
    description_en: "Historic castle by the river with museum and beautiful views",
    description_de: "Historische Burg am Fluss mit Museum und schöner Aussicht"
  },
  {
    name: "Kostel",
    type: "grad",
    lat: 45.8000,
    lng: 14.8500,
    address: "Kostel 3, 1336 Kostel",
    opening_hours: "Maj-September: 10:00-18:00",
    price_range: "€3-6/oseba",
    amenities: ["Razgled", "Fotografiranje", "Pohodništvo"],
    rating: 4.1,
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Grad s čudovitim razgledom na Kolpo in okolico",
    description_en: "Castle with beautiful views of Kolpa and surroundings",
    description_de: "Burg mit schöner Aussicht auf die Kolpa und Umgebung"
  },
  {
    name: "Črnomelj",
    type: "grad",
    lat: 45.5647,
    lng: 15.1783,
    address: "Trg svobode 3, 8340 Črnomelj",
    phone: "+386 7 356 61 80",
    opening_hours: "To-Ne: 9:00-16:00",
    price_range: "€5-10/oseba",
    amenities: ["Muzej", "Staro mestno jedro", "Trgovine", "Restavracije"],
    rating: 4.4,
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Staro mestno jedro z zgodovinskim gradом",
    description_en: "Old town center with historic castle",
    description_de: "Alte Innenstadt mit historischem Schloss"
  },
  {
    name: "Vinica",
    type: "grad",
    lat: 45.5344,
    lng: 15.0344,
    address: "Vinica 4, 8344 Vinica",
    opening_hours: "Po dogovoru",
    price_range: "€2-5/oseba",
    amenities: ["Razgled", "Fotografiranje", "Tišina"],
    rating: 4.0,
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Majhen grad v vasi z mirnim okoljem",
    description_en: "Small castle in village with peaceful environment",
    description_de: "Kleine Burg im Dorf mit friedlicher Umgebung"
  },

  // DODATNI KAMPI 🏕️ (3 novi)
  {
    name: "Kamp Podzemelj",
    type: "kamp",
    lat: 45.6142,
    lng: 15.3036,
    address: "Podzemelj 1, 8340 Črnomelj",
    phone: "+386 41 555 789",
    opening_hours: "Maj-September: 24/7",
    price_range: "€12-25/noč",
    amenities: ["Sanitarije", "Elektrika", "WiFi", "Ribolov", "Kopanje"],
    rating: 4.2,
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Kamp ob reki Kolpi z možnostjo ribolova",
    description_en: "Camp by Kolpa River with fishing opportunities",
    description_de: "Campingplatz am Kolpa-Fluss mit Angelmöglichkeiten"
  },
  {
    name: "Kamp Lahinja",
    type: "kamp",
    lat: 45.5742,
    lng: 15.2706,
    address: "Gradac 12, 8340 Črnomelj",
    phone: "+386 31 456 123",
    opening_hours: "April-Oktober: 24/7",
    price_range: "€15-30/noč",
    amenities: ["Sanitarije", "Restavracija", "Bazen", "Plaža"],
    rating: 4.5,
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Kamp s počivališčem ob Lahinji",
    description_en: "Camp with recreation area by Lahinja",
    description_de: "Campingplatz mit Erholungsgebiet an der Lahinja"
  },
  {
    name: "Kamp Adlešiči",
    type: "kamp",
    lat: 45.5833,
    lng: 15.3167,
    address: "Adlešiči 15, 8332 Gradac",
    phone: "+386 41 789 456",
    opening_hours: "Maj-September: 24/7",
    price_range: "€10-20/noč",
    amenities: ["Sanitarije", "Mizni tenis", "Otroško igrišče"],
    rating: 4.0,
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Miren kamp ob Kolpi z družinsko atmosfero",
    description_en: "Peaceful camp by Kolpa with family atmosphere",
    description_de: "Ruhiger Campingplatz an der Kolpa mit Familienatmosphäre"
  },

  // DODATNE RESTAVRACIJE 🍽️ (2 novi)
  {
    name: "Gostilna pri Matetu",
    type: "restavracija",
    lat: 45.6500,
    lng: 15.3000,
    address: "Semič 42, 8333 Semič",
    phone: "+386 7 356 82 22",
    email: "info@pri-matetu.si",
    opening_hours: "Sr-Ne: 11:00-22:00",
    price_range: "€10-25/jed",
    amenities: ["Tradicionalna hrana", "Domače vino", "Terasa", "Parkirišče"],
    rating: 4.7,
    parking_available: true,
    wifi_available: true,
    pet_friendly: false,
    description_sl: "Gostilna z lokalno hrano in domačimi specialitetami",
    description_en: "Inn with local food and homemade specialties",
    description_de: "Gasthof mit lokalen Speisen und hausgemachten Spezialitäten"
  },
  {
    name: "Okrepčevalnica Kolpa",
    type: "restavracija",
    lat: 45.5789,
    lng: 15.3012,
    address: "Vinica 4, 8344 Vinica",
    phone: "+386 41 654 321",
    opening_hours: "Vsak dan: 8:00-20:00",
    price_range: "€5-12/jed",
    amenities: ["Hitra hrana", "Sladoled", "Pijače", "Take-away"],
    rating: 4.1,
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Hitra hrana ob Kolpi za pohodnike in kopalce",
    description_en: "Fast food by Kolpa for hikers and swimmers",
    description_de: "Schnellimbiss an der Kolpa für Wanderer und Schwimmer"
  },

  // PARKI 🌲 (Posodobljeni z več podatki)
  {
    name: "Krajinski park Lahinja",
    type: "narava",
    lat: 45.5742,
    lng: 15.2706,
    address: "Gradac, 8340 Črnomelj",
    phone: "+386 7 306 11 50",
    opening_hours: "Vsak dan: 6:00-20:00",
    price_range: "Brezplačno",
    amenities: ["Pohodniške poti", "Opazovanje ptic", "Fotografiranje", "Vodne aktivnosti"],
    rating: 4.6,
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Naravni park za družine s pestro floro in favno",
    description_en: "Natural park for families with diverse flora and fauna",
    description_de: "Naturpark für Familien mit vielfältiger Flora und Fauna"
  },
  {
    name: "Krajinski park Kolpa",
    type: "narava",
    lat: 45.5800,
    lng: 15.3080,
    address: "Ob Kolpi, 8340 Črnomelj",
    opening_hours: "Vsak dan: 24/7",
    price_range: "Brezplačno",
    amenities: ["Kopanje", "Piknik", "Pohodništvo", "Ribolov"],
    rating: 4.8,
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Park ob reki Kolpi z možnostjo kopanja in piknika",
    description_en: "Park by Kolpa River with swimming and picnic opportunities",
    description_de: "Park am Kolpa-Fluss mit Bade- und Picknickmöglichkeiten"
  },
  {
    name: "Divji potok",
    type: "narava",
    lat: 45.5900,
    lng: 15.3500,
    address: "Stari trg ob Kolpi, 8342 Stari trg ob Kolpi",
    opening_hours: "Vsak dan: 24/7",
    price_range: "Brezplačno",
    amenities: ["Sprehajalne poti", "Tišina", "Narava", "Fotografiranje"],
    rating: 4.4,
    parking_available: false,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Miren kotiček za sprehode v naravi",
    description_en: "Peaceful corner for nature walks",
    description_de: "Ruhige Ecke für Naturwanderungen"
  },

  // NASLOVI / ZNAMENITOSTI 📍 (4 lokacij)
  {
    name: "Griblje 25D",
    type: "naslov",
    lat: 45.5830,
    lng: 15.1330,
    address: "Griblje 25D, 8340 Črnomelj",
    phone: "+386 41 123 456",
    email: "info@griblje25d.si",
    amenities: ["Apartma", "Parkirišče", "WiFi", "Vrt"],
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Hiša z apartmajem v mirnem okolju",
    description_en: "House with apartment in peaceful environment",
    description_de: "Haus mit Apartment in ruhiger Umgebung"
  },
  {
    name: "Črnomelj center",
    type: "naslov",
    lat: 45.5647,
    lng: 15.1783,
    address: "Trg svobode, 8340 Črnomelj",
    opening_hours: "Vsak dan: 24/7",
    amenities: ["Trgovine", "Restavracije", "Banke", "Pošta"],
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Središče mesta Črnomelj z vsemi storitvami",
    description_en: "Center of Črnomelj with all services",
    description_de: "Zentrum von Črnomelj mit allen Dienstleistungen"
  },
  {
    name: "Metlika center",
    type: "naslov",
    lat: 45.6451,
    lng: 15.2663,
    address: "Trg svobode, 8330 Metlika",
    amenities: ["Trgovine", "Gostilne", "Muzej", "Parkirišče"],
    parking_available: true,
    wifi_available: true,
    pet_friendly: true,
    description_sl: "Središče mesta Metlika z zgodovinskim jedrom",
    description_en: "Center of Metlika with historic core",
    description_de: "Zentrum von Metlika mit historischem Kern"
  },
  {
    name: "Semič",
    type: "naslov",
    lat: 45.6500,
    lng: 15.3000,
    address: "Semič, 8333 Semič",
    amenities: ["Občina", "Trgovina", "Gostilna"],
    parking_available: true,
    wifi_available: false,
    pet_friendly: true,
    description_sl: "Občina Semič - mirno mesto v Beli krajini",
    description_en: "Semič municipality - peaceful town in White Carniola",
    description_de: "Gemeinde Semič - ruhige Stadt in Weißkrain"
  }
];

export function InteractiveMap() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  
  // Existing states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTypes, setFilterTypes] = useState<string[]>(['kamp', 'restavracija', 'aktivnost', 'narava', 'turisticna_kmetija', 'parkirisce', 'grad', 'naslov']);
  const [mapStyle, setMapStyle] = useState<'satellite' | 'terrain' | 'streets'>('satellite');
  const [transportMode, setTransportMode] = useState<'walk' | 'bike' | 'car'>('walk');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [routingControl, setRoutingControl] = useState<any>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentInstructions, setCurrentInstructions] = useState<string[]>([]);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const mapKey = useRef(Math.random().toString(36));
  
  // NEW REVOLUTIONARY AI-POWERED NAVIGATION STATES 🚀
  const [routes, setRoutes] = useState<{
    pes: RouteState;
    kolo: RouteState;
    avto: RouteState;
  }>({
    pes: { path: [], color: "#FF5733" }, // Orange for walking
    kolo: { path: [], color: "#33C1FF" }, // Blue for cycling  
    avto: { path: [], color: "#33FF57" } // Green for driving
  });
  
  const [voiceGuideState, setVoiceGuideState] = useState<VoiceGuideState>({
    isPlaying: false,
    currentIndex: 0,
    currentRoute: null
  });
  
  const [animatedMarker, setAnimatedMarker] = useState<L.Marker | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<'pes' | 'kolo' | 'avto'>('pes');
  const [newLocationLat, setNewLocationLat] = useState('');
  const [newLocationLng, setNewLocationLng] = useState('');
  const [navigateToIndex, setNavigateToIndex] = useState('');
  const [showControlPanel, setShowControlPanel] = useState(true);
  const [advancedLocations, setAdvancedLocations] = useState<AdvancedLocation[]>([]);
  const [selectedLocationInfo, setSelectedLocationInfo] = useState<AdvancedLocation | null>(null);
  
  // Helper functions
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in meters
  };
  
  const estimateTime = (distanceMeters: number, mode: string = 'walk') => {
    const speeds = {
      walk: 1.4, // m/s (walking speed)
      bike: 5.5, // m/s (cycling speed)
      car: 13.9  // m/s (driving speed)
    };
    const speed = speeds[mode as keyof typeof speeds] || speeds.walk;
    return Math.round(distanceMeters / speed / 60); // minutes
  };
  
  // 🚀 REVOLUTIONARY AI-POWERED NAVIGATION FUNCTIONS
  
  // REAL-TIME TRAVEL TIME CALCULATIONS ⏱️
  const calculateRouteTime = (path: Array<{lat: number, lng: number}>, transportMode: 'pes' | 'kolo' | 'avto') => {
    if (path.length < 2) return { hours: 0, minutes: 0, totalDistance: 0 };
    
    let totalDistance = 0;
    for (let i = 0; i < path.length - 1; i++) {
      totalDistance += calculateDistance(path[i].lat, path[i].lng, path[i + 1].lat, path[i + 1].lng);
    }
    
    const speeds = { pes: 5, kolo: 15, avto: 50 }; // km/h
    const timeH = (totalDistance / 1000) / speeds[transportMode];
    
    return {
      hours: Math.floor(timeH),
      minutes: Math.round((timeH - Math.floor(timeH)) * 60),
      totalDistance: totalDistance / 1000 // Convert to km
    };
  };
  
  // AI VOICE GUIDE FUNCTIONS 🎤
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "sl-SI";
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };
  
  // DYNAMIC LOCATION ADDITION ⚡
  const addLocationToRoute = (routeType: 'pes' | 'kolo' | 'avto', lat: number, lng: number) => {
    const newPoint = { lat, lng };
    setRoutes(prev => ({
      ...prev,
      [routeType]: {
        ...prev[routeType],
        path: [...prev[routeType].path, newPoint]
      }
    }));
    
    toast({
      title: "Lokacija dodana",
      description: `Nova točka dodana na ${routeType} pot`,
    });
  };
  
  // LOCATION INFO DISPLAY WITH DEMOGRAPHICS 📊
  const showLocationInfo = (index: number, routeType: 'pes' | 'kolo' | 'avto') => {
    const location = advancedLocations[index];
    if (!location) return;
    
    setSelectedLocationInfo(location);
    setVoiceGuideState(prev => ({ ...prev, currentIndex: index, currentRoute: routeType }));
    
    // AI voice description with demographics
    const description = `${location.ime}. ${location.demografski_opis || location.opis}. Populacija: ${location.populacija || 'Neznano'}. Glavne znamenitosti: ${location.glavne_znamenitosti?.join(', ') || location.znamenitosti}.`;
    
    if (voiceGuideState.isPlaying) {
      speakText(description);
    }
  };
  
  // VOICE GUIDE CONTROLS 🎵
  const playVoiceGuide = (routeType: 'pes' | 'kolo' | 'avto', index: number = 0) => {
    setVoiceGuideState({
      isPlaying: true,
      currentRoute: routeType,
      currentIndex: index
    });
    
    if (routes[routeType].path.length > 0) {
      animateRoute(routeType);
    }
    
    toast({
      title: "AI Vodič aktiviran",
      description: `Pripovedovanje ${routeType} poti`,
    });
  };
  
  const pauseVoiceGuide = () => {
    setVoiceGuideState(prev => ({ ...prev, isPlaying: false }));
    window.speechSynthesis?.cancel();
  };
  
  const resumeVoiceGuide = () => {
    setVoiceGuideState(prev => ({ ...prev, isPlaying: true }));
    if (voiceGuideState.currentRoute) {
      animateRoute(voiceGuideState.currentRoute);
    }
  };
  
  // SMOOTH ANIMATED ROUTE FOLLOWING 🎬
  const animateRoute = (routeType: 'pes' | 'kolo' | 'avto') => {
    if (!voiceGuideState.isPlaying) return;
    
    const path = routes[routeType].path;
    if (!path || path.length === 0) return;
    
    let currentIndex = voiceGuideState.currentIndex;
    
    // Create animated marker if it doesn't exist
    if (!animatedMarker && mapInstance) {
      const marker = L.marker([path[currentIndex].lat, path[currentIndex].lng], {
        icon: L.icon({
          iconUrl: 'data:image/svg+xml;base64,' + btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${routes[routeType].color}">
              <circle cx="12" cy="12" r="8" stroke="white" stroke-width="2"/>
            </svg>
          `),
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      }).addTo(mapInstance);
      
      setAnimatedMarker(marker);
    }
    
    const moveMarker = () => {
      if (!voiceGuideState.isPlaying || currentIndex >= path.length) return;
      
      if (animatedMarker) {
        animatedMarker.setLatLng([path[currentIndex].lat, path[currentIndex].lng]);
      }
      
      // Trigger location info
      showLocationInfo(currentIndex, routeType);
      
      currentIndex++;
      setVoiceGuideState(prev => ({ ...prev, currentIndex }));
      
      if (currentIndex < path.length) {
        setTimeout(moveMarker, 1500); // 1.5s interval
      }
    };
    
    moveMarker();
  };
  
  // NAVIGATION TO SPECIFIC LOCATION 🧭
  const navigateToLocation = (routeType: 'pes' | 'kolo' | 'avto', index: number) => {
    const path = routes[routeType].path;
    if (index >= 0 && index < path.length && mapInstance) {
      const point = path[index];
      mapInstance.panTo([point.lat, point.lng]);
      showLocationInfo(index, routeType);
      
      toast({
        title: "Navigacija",
        description: `Usmerjeno na lokacijo ${index + 1}`,
      });
    }
  };

  const { data: attractions } = useQuery<Attraction[]>({
    queryKey: ["/api/attractions"],
  });

  // Load real locations data
  const { data: apiLocations } = useQuery<RealLocation[]>({
    queryKey: ["/api/locations"],
    select: (data) => [...data, ...additionalLocations]
  });

  const allLocations = apiLocations || [];

  // Load advanced locations with demographics from JSON
  useEffect(() => {
    fetch('/data/bela-krajina-lokacije.json')
      .then(res => res.json())
      .then((data: AdvancedLocation[]) => {
        setAdvancedLocations(data);
        
        // Initialize routes with real locations
        const locationPoints = data.slice(0, 5).map(loc => ({
          lat: loc.gps.lat,
          lng: loc.gps.lng
        }));
        
        setRoutes(prev => ({
          pes: { ...prev.pes, path: locationPoints },
          kolo: { ...prev.kolo, path: locationPoints.map(p => ({ lat: p.lat + 0.001, lng: p.lng + 0.001 })) },
          avto: { ...prev.avto, path: locationPoints.map(p => ({ lat: p.lat + 0.002, lng: p.lng + 0.002 })) }
        }));
        
        toast({
          title: "AI Navigation Ready! 🚀",
          description: "Revolutionarni sistem naložen z demografskimi podatki",
        });
      })
      .catch(err => console.error('Napaka pri nalaganju lokacij:', err));
  }, []);

  // Filter locations using filterTypes array
  const filteredLocations = allLocations.filter(loc => filterTypes.includes(loc.type));

  const toggleFilter = (type: string) => {
    setFilterTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    
    if (!userLocation) {
      alert(t("Najprej omogočite geolokacijo.", "Please enable geolocation first.", "Bitte aktivieren Sie die Geolokalisierung zuerst."));
      return;
    }
    
    // Search through all location data including addresses and details
    const results = allLocations.filter(location => {
      const query = searchQuery.toLowerCase();
      return (
        location.name.toLowerCase().includes(query) ||
        location.type.toLowerCase().includes(query) ||
        (location.description_sl && location.description_sl.toLowerCase().includes(query)) ||
        (location.description_en && location.description_en.toLowerCase().includes(query)) ||
        (location.description_de && location.description_de.toLowerCase().includes(query)) ||
        (location.alt_sl && location.alt_sl.toLowerCase().includes(query)) ||
        (location.alt_en && location.alt_en.toLowerCase().includes(query)) ||
        (location.alt_de && location.alt_de.toLowerCase().includes(query)) ||
        (location.address && location.address.toLowerCase().includes(query)) ||
        (location.amenities && location.amenities.some(amenity => amenity.toLowerCase().includes(query)))
      );
    });
    
    // If no results with locations, suggest popular destinations
    if (results.length === 0) {
      // Show some popular destinations as suggestions
      const suggestions = allLocations.slice(0, 5);
      
      alert(t(
        `Ni direktnih rezultatov za "${searchQuery}". Prikazujem popularne destinacije v Beli krajini.`,
        `No direct results for "${searchQuery}". Showing popular destinations in White Carniola.`,
        `Keine direkten Ergebnisse für "${searchQuery}". Zeige beliebte Ziele in Weißkrain.`
      ));
      
      const suggestionsWithDistance = suggestions.map(location => ({
        ...location,
        distance: userLocation ? calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng) : 0,
        walkTime: userLocation ? estimateTime(calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng), 'walk') : 0,
        bikeTime: userLocation ? estimateTime(calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng), 'bike') : 0,
        carTime: userLocation ? estimateTime(calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng), 'car') : 0
      }));
      
      setSearchResults(suggestionsWithDistance);
      return;
    }
    
    
    // Add distance and time calculations to results
    const resultsWithDistance = results.map(location => ({
      ...location,
      distance: userLocation ? calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng) : 0,
      walkTime: userLocation ? estimateTime(calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng), 'walk') : 0,
      bikeTime: userLocation ? estimateTime(calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng), 'bike') : 0,
      carTime: userLocation ? estimateTime(calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng), 'car') : 0
    }));
    
    setSearchResults(resultsWithDistance);
    
    if (resultsWithDistance.length === 0) {
      alert(t("Ni rezultatov za iskanje.", "No search results found.", "Keine Suchergebnisse gefunden."));
    } else {
      alert(t(`Najdenih ${resultsWithDistance.length} rezultatov.`, `Found ${resultsWithDistance.length} results.`, `${resultsWithDistance.length} Ergebnisse gefunden.`));
    }
  };

  const handleLocateUser = () => {
    
    if (!navigator.geolocation) {
      alert(t("Vaša naprava ne podpira geolokacije.", "Your device doesn't support geolocation.", "Ihr Gerät unterstützt keine Geolokalisierung."));
      return;
    }
    
    // Show loading message
    alert(t("Pridobivam vašo lokacijo...", "Getting your location...", "Ermittlung Ihres Standorts..."));
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        setUserLocation(coords);
        
        // Animate to user location - use setTimeout to ensure map is ready
        setTimeout(() => {
          if (mapInstance && mapInstance.flyTo) {
            mapInstance.flyTo(coords, 13, { animate: true, duration: 1.5 });
          }
        }, 200);
        
        alert(t("Lokacija pridobljena!", "Location found!", "Standort gefunden!"));
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMessage = "";
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = t("Dostop do lokacije je zavrnjen. Omogočite geolokacijo v nastavitvah brskalnika.", "Location access denied. Enable geolocation in browser settings.", "Standortzugriff verweigert. Aktivieren Sie die Geolokalisierung in den Browsereinstellungen.");
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = t("Lokacija ni na voljo.", "Location unavailable.", "Standort nicht verfügbar.");
            break;
          case error.TIMEOUT:
            errorMessage = t("Zahteva za lokacijo je potekla.", "Location request timed out.", "Standortanfrage ist abgelaufen.");
            break;
          default:
            errorMessage = t("Neznana napaka pri pridobivanju lokacije.", "Unknown error getting location.", "Unbekannter Fehler beim Abrufen des Standorts.");
            break;
        }
        alert(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const getTransportIcon = () => {
    switch (transportMode) {
      case 'bike': return <Bike className="h-4 w-4" />;
      case 'car': return <Car className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };
  
  // Voice guidance functions
  const speakInstruction = (text: string) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'sl' ? 'sl-SI' : language === 'en' ? 'en-US' : 'de-DE';
    utterance.rate = 0.8;
    utterance.volume = 0.8;
    
    window.speechSynthesis.speak(utterance);
  };

  const formatDirection = (direction: string, language: string) => {
    const directions: Record<string, Record<string, string>> = {
      'left': {
        'sl': 'zavijte levo',
        'en': 'turn left',
        'de': 'links abbiegen'
      },
      'right': {
        'sl': 'zavijte desno', 
        'en': 'turn right',
        'de': 'rechts abbiegen'
      },
      'straight': {
        'sl': 'naravnost',
        'en': 'go straight',
        'de': 'geradeaus'
      },
      'slight left': {
        'sl': 'rahlo levo',
        'en': 'slight left',
        'de': 'leicht links'
      },
      'slight right': {
        'sl': 'rahlo desno',
        'en': 'slight right', 
        'de': 'leicht rechts'
      }
    };
    
    return directions[direction.toLowerCase()]?.[language] || direction;
  };

  const getUserLocationIcon = () => {
    // Create custom icon based on transport mode
    const color = transportMode === 'walk' ? '#4F46E5' : transportMode === 'bike' ? '#10B981' : '#EF4444';
    const icon = transportMode === 'walk' ? '🚶' : transportMode === 'bike' ? '🚲' : '🚗';
    
    return L.divIcon({
      html: `<div style="background: ${color}; border: 3px solid white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 0 15px rgba(0,0,0,0.5); z-index: 1000;">${icon}</div>`,
      className: 'user-location-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
  };
  
  // Function to simulate location-based instruction updates
  const checkLocationForInstructions = () => {
    if (!isNavigating || currentInstructions.length === 0) return;
    
    // Simulate advancing through instructions (in real app, this would be based on GPS)
    // For demo purposes, we'll cycle through instructions every 10 seconds
    setTimeout(() => {
      if (currentInstructions.length > 1) {
        const nextInstructions = currentInstructions.slice(1);
        setCurrentInstructions(nextInstructions);
        
        if (nextInstructions.length > 0) {
          speakInstruction(nextInstructions[0]);
          checkLocationForInstructions(); // Continue the cycle
        } else {
          // Reached destination
          const arrivedMessage = language === 'sl' 
            ? 'Prispeli ste na cilj!'
            : language === 'en'
            ? 'You have arrived at your destination!'
            : 'Sie sind an Ihrem Ziel angekommen!';
          
          speakInstruction(arrivedMessage);
          setIsNavigating(false);
        }
      }
    }, 15000); // 15 second intervals for demo
  };

  // Start navigation route
  const startRoute = (target: any) => {
    if (!userLocation) {
      alert(t("Najprej omogočite geolokacijo.", "Please enable geolocation first.", "Bitte aktivieren Sie die Geolokalisierung zuerst."));
      return;
    }
    
    if (!mapInstance) return;
    
    // Remove existing route
    if (routingControl) {
      mapInstance.removeControl(routingControl);
    }
    
    // Create new routing control
    const newRoutingControl = (L as any).Routing.control({
      waypoints: [
        L.latLng(userLocation[0], userLocation[1]),
        L.latLng(target.lat, target.lng)
      ],
      lineOptions: {
        styles: [{ color: '#3B82F6', opacity: 0.7, weight: 6 }]
      },
      router: (L as any).Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1'
      }),
      fitSelectedRoutes: true,
      createMarker: function() { return null; }, // Don't create default markers
      addWaypoints: false, // Disable adding waypoints by clicking
      routeWhileDragging: false,
      show: false // Hide the routing instructions panel
    });
    
    newRoutingControl.on('routesfound', function(e: any) {
      const route = e.routes[0];
      const distance = route.summary.totalDistance; // meters
      const time = route.summary.totalTime; // seconds
      
      const distanceKm = distance > 1000 ? `${(distance/1000).toFixed(1)} km` : `${Math.round(distance)} m`;
      const timeMin = Math.round(time/60);
      
      // Extract turn-by-turn instructions
      const instructions = route.instructions.map((instruction: any) => {
        const direction = formatDirection(instruction.type, language);
        const distance = instruction.distance > 1000 ? 
          `${(instruction.distance/1000).toFixed(1)} kilometrov` : 
          `${Math.round(instruction.distance)} metrov`;
        
        if (language === 'sl') {
          return `${direction} in nadaljujte ${distance}`;
        } else if (language === 'en') {
          return `${direction} and continue for ${distance}`;
        } else {
          return `${direction} und ${distance} weiterfahren`;
        }
      });
      
      setCurrentInstructions(instructions);
      setIsNavigating(true);
      
      // Announce route start
      const startMessage = language === 'sl' 
        ? `Navigacija začeta. Razdalja ${distanceKm}, čas ${timeMin} minut`
        : language === 'en'
        ? `Navigation started. Distance ${distanceKm}, time ${timeMin} minutes`
        : `Navigation gestartet. Entfernung ${distanceKm}, Zeit ${timeMin} Minuten`;
      
      speakInstruction(startMessage);
      
      // Speak first instruction after a delay
      setTimeout(() => {
        if (instructions.length > 0) {
          speakInstruction(instructions[0]);
          // Start the instruction cycling for demo
          checkLocationForInstructions();
        }
      }, 3000);
      
      alert(t(
        `🧭 Navigacija začeta!\nRazdalja: ${distanceKm}\nOcenjeni čas: ${timeMin} min\n\nGlasovno vodništvo je aktivirano.`,
        `🧭 Navigation started!\nDistance: ${distanceKm}\nEstimated time: ${timeMin} min\n\nVoice guidance is active.`,
        `🧭 Navigation gestartet!\nEntfernung: ${distanceKm}\nGeschätzte Zeit: ${timeMin} min\n\nSprachführung ist aktiv.`
      ));
    });
    
    mapInstance.addControl(newRoutingControl);
    setRoutingControl(newRoutingControl);
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-2 sm:p-4 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 min-h-screen animate-in slide-in-from-top-4 duration-700">
      {/* Enhanced Search and Controls */}
      <div className="space-y-3 sm:space-y-4 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 animate-in fade-in-50 duration-500 delay-100">
          <div className="flex-1 flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Input
              type="text"
              placeholder={t("Iščite po nazivu, naslovu ali storitvah (WiFi, parkirišče...)", "Search by name, address or services (WiFi, parking...)", "Suchen Sie nach Name, Adresse oder Dienstleistungen (WiFi, Parkplatz...)")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} size="icon">
              <Search className="h-4 w-4" />
              <span className="sr-only">
                {t("Išči", "Search", "Suchen")}
              </span>
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Select value={transportMode} onValueChange={(value: 'walk' | 'bike' | 'car') => setTransportMode(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="walk">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {t("Hoja / pes", "Walk / dog", "Zu Fuß / Hund")}
                  </div>
                </SelectItem>
                <SelectItem value="bike">
                  <div className="flex items-center gap-2">
                    <Bike className="h-4 w-4" />
                    {t("Kolo", "Bike", "Fahrrad")}
                  </div>
                </SelectItem>
                <SelectItem value="car">
                  <div className="flex items-center gap-2">
                    <Car className="h-4 w-4" />
                    {t("Avto", "Car", "Auto")}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={handleLocateUser} variant="outline">
              <Navigation className="h-4 w-4 mr-2" />
              {t("Moja lokacija", "My location", "Mein Standort")}
            </Button>
            
            <Button 
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              variant="outline"
              className={voiceEnabled ? "bg-green-50 hover:bg-green-100" : "bg-gray-50 hover:bg-gray-100"}
            >
              {voiceEnabled ? "🔊" : "🔇"} {t("Glas", "Voice", "Stimme")}
            </Button>
            
            {isNavigating && (
              <Button 
                onClick={() => {
                  setIsNavigating(false);
                  if (routingControl && mapInstance) {
                    mapInstance.removeControl(routingControl);
                    setRoutingControl(null);
                  }
                  window.speechSynthesis.cancel();
                }}
                variant="destructive"
              >
                {t("Ustavi navigacijo", "Stop navigation", "Navigation stoppen")}
              </Button>
            )}
          </div>
        </div>
        
        {/* Navigation Instructions Panel */}
        {isNavigating && currentInstructions.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-blue-800 flex items-center">
                🧭 {t("Navigacijska navodila", "Navigation Instructions", "Navigationsanweisungen")}
              </h3>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  if (currentInstructions.length > 0) {
                    speakInstruction(currentInstructions[0]);
                  }
                }}
              >
                🔊 {t("Ponovi", "Repeat", "Wiederholen")}
              </Button>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {currentInstructions.slice(0, 3).map((instruction, index) => (
                <div 
                  key={index} 
                  className={`p-2 rounded text-sm ${
                    index === 0 ? 'bg-blue-100 font-medium' : 'bg-white'
                  }`}
                >
                  <span className="text-blue-600 font-bold">{index + 1}.</span> {instruction}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="bg-white border rounded-lg p-4 max-h-40 overflow-y-auto">
            <h4 className="font-semibold mb-2">{t("Rezultati iskanja", "Search results", "Suchergebnisse")}</h4>
            <ul className="space-y-1">
              {searchResults.map((result, idx) => (
                <li 
                  key={idx}
                  className="cursor-pointer p-2 hover:bg-gray-100 rounded text-sm"
                  onClick={() => {
                    // Confirm before starting route
                    const confirmed = window.confirm(t(
                      `Želite začeti pot do ${result.name}?`,
                      `Do you want to start navigation to ${result.name}?`,
                      `Möchten Sie die Navigation zu ${result.name} starten?`
                    ));
                    
                    if (confirmed) {
                      startRoute(result);
                    } else {
                      // Just fly to location without route
                      if (mapInstance) {
                        mapInstance.flyTo([result.lat, result.lng], 15, { animate: true, duration: 1.5 });
                      }
                    }
                    
                    setSearchResults([]);
                    setSearchQuery(result.name);
                  }}
                >
                  <div className="font-medium">{result.name}</div>
                  <div className="text-gray-600 text-xs">
                    {language === "sl" ? result.description_sl : 
                     language === "de" ? result.description_de : result.description_en}
                  </div>
                  {result.distance && (
                    <div className="text-blue-600 text-xs mt-1">
                      📍 {Math.round(result.distance)}m | 
                      🚶 {result.walkTime}min | 
                      🚲 {result.bikeTime}min | 
                      🚗 {result.carTime}min
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row gap-4 animate-in fade-in-50 duration-500 delay-300">
        
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {/* Map Style Selector */}
          <div className="flex gap-1 mr-4 border rounded-lg p-1 bg-background">
            <Button
              variant={mapStyle === 'satellite' ? "default" : "ghost"}
              size="sm"
              onClick={() => setMapStyle('satellite')}
              className="text-xs px-2 py-1"
            >
              📸 {t("Satelit", "Satellite", "Satellit")}
            </Button>
            <Button
              variant={mapStyle === 'terrain' ? "default" : "ghost"}
              size="sm"
              onClick={() => setMapStyle('terrain')}
              className="text-xs px-2 py-1"
            >
              🗺️ {t("Teren", "Terrain", "Gelände")}
            </Button>
            <Button
              variant={mapStyle === 'streets' ? "default" : "ghost"}
              size="sm"
              onClick={() => setMapStyle('streets')}
              className="text-xs px-2 py-1"
            >
              🛣️ {t("Ulice", "Streets", "Straßen")}
            </Button>
          </div>
          
          <Button
            variant={filterTypes.includes('kamp') ? "default" : "outline"}
            onClick={() => toggleFilter('kamp')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <Tent className="w-4 h-4 mr-2" />
            {t("Kampi", "Camps", "Camps")}
          </Button>
          <Button
            variant={filterTypes.includes('restavracija') ? "default" : "outline"}
            onClick={() => toggleFilter('restavracija')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <Utensils className="w-4 h-4 mr-2" />
            {t("Restavracije", "Restaurants", "Restaurants")}
          </Button>
          <Button
            variant={filterTypes.includes('aktivnost') ? "default" : "outline"}
            onClick={() => toggleFilter('aktivnost')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <TreePine className="w-4 h-4 mr-2" />
            {t("Aktivnosti", "Activities", "Aktivitäten")}
          </Button>
          <Button
            variant={filterTypes.includes('narava') ? "default" : "outline"}
            onClick={() => toggleFilter('narava')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <Mountain className="w-4 h-4 mr-2" />
            {t("Narava", "Nature", "Natur")}
          </Button>
          <Button
            variant={filterTypes.includes('parkirisce') ? "default" : "outline"}
            onClick={() => toggleFilter('parkirisce')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <Car className="w-4 h-4 mr-2" />
            {t("Parkirišča", "Parking", "Parkplätze")}
          </Button>
          <Button
            variant={filterTypes.includes('grad') ? "default" : "outline"}
            onClick={() => toggleFilter('grad')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <MapPin className="w-4 h-4 mr-2" />
            {t("Gradovi", "Castles", "Schlösser")}
          </Button>
          <Button
            variant={filterTypes.includes('naslov') ? "default" : "outline"}
            onClick={() => toggleFilter('naslov')}
            className="whitespace-nowrap transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <Navigation className="w-4 h-4 mr-2" />
            {t("Naslovi", "Addresses", "Adressen")}
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="legend bg-white/80 backdrop-blur-sm p-4 border rounded-lg shadow-lg animate-in fade-in-50 duration-500 delay-500 hover:shadow-xl transition-shadow">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/616/616408.png" alt="Kamp" className="w-5 h-5" />
            {t("Kampi", "Camps", "Camps")}
          </div>
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/685/685352.png" alt="Restavracija" className="w-5 h-5" />
            {t("Restavracije", "Restaurants", "Restaurants")}
          </div>
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/684/684908.png" alt="Narava" className="w-5 h-5" />
            {t("Narava", "Nature", "Natur")}
          </div>
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/1046/1046784.png" alt="Aktivnost" className="w-5 h-5" />
            {t("Aktivnosti", "Activities", "Aktivitäten")}
          </div>
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/2603/2603479.png" alt="Parkirišče" className="w-5 h-5" />
            {t("Parkirišča", "Parking", "Parkplätze")}
          </div>
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/1565/1565528.png" alt="Grad" className="w-5 h-5" />
            {t("Gradovi", "Castles", "Schlösser")}
          </div>
          <div className="flex items-center gap-2">
            <img src="https://cdn-icons-png.flaticon.com/512/3177/3177361.png" alt="Naslov" className="w-5 h-5" />
            {t("Naslovi", "Addresses", "Adressen")}
          </div>
        </div>
      </div>

      {/* Map Container - Full Height */}
      <div id="map-container" className="border border-gray-200 rounded-xl overflow-hidden shadow-xl animate-in zoom-in-95 duration-700 delay-700 hover:shadow-2xl transition-shadow">
        <MapContainer
          key={mapKey.current} 
          center={[45.5830, 15.1330] as [number, number]} 
          zoom={11} 
          style={{ height: "100vh", width: "100%" }}
          className="z-0"
          whenReady={() => {
            console.log('Map ready');
            // Get map instance after it's ready
            setTimeout(() => {
              const mapContainer = document.querySelector('#map-container .leaflet-container');
              if (mapContainer && (mapContainer as any)._leaflet_map) {
                setMapInstance((mapContainer as any)._leaflet_map);
              }
            }, 100);
          }}
        >
          {mapStyle === 'satellite' && (
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              maxZoom={19}
            />
          )}
          {mapStyle === 'terrain' && (
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
              maxZoom={17}
            />
          )}
          {mapStyle === 'streets' && (
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              maxZoom={19}
            />
          )}
          
          {/* Add labels overlay for satellite view */}
          {mapStyle === 'satellite' && (
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
              attribution=''
              maxZoom={19}
            />
          )}
          <ScaleControl imperial={false} position="bottomright" />
          
          {/* 🚀 REVOLUTIONARY MULTI-MODAL POLYLINE ROUTES */}
          {routes.pes.path.length > 1 && (
            <Polyline
              positions={routes.pes.path.map(p => [p.lat, p.lng])}
              color={routes.pes.color}
              weight={4}
              opacity={0.8}
            />
          )}
          {routes.kolo.path.length > 1 && (
            <Polyline
              positions={routes.kolo.path.map(p => [p.lat, p.lng])}
              color={routes.kolo.color}
              weight={4}
              opacity={0.8}
            />
          )}
          {routes.avto.path.length > 1 && (
            <Polyline
              positions={routes.avto.path.map(p => [p.lat, p.lng])}
              color={routes.avto.color}
              weight={4}
              opacity={0.8}
            />
          )}
          
          {/* Enhanced markers with routing functionality */}
          <MarkerClusterGroup
            chunkedLoading
            iconCreateFunction={(cluster: any) => {
              const count = cluster.getChildCount();
              let size = 'small';
              if (count >= 10) size = 'large';
              else if (count >= 5) size = 'medium';
              
              return L.divIcon({
                html: `<div class="cluster-icon cluster-${size}">${count}</div>`,
                className: 'custom-marker-cluster',
                iconSize: [40, 40]
              });
            }}
          >
            {/* User location marker with transport mode icon */}
            {userLocation && (
              <Marker 
                position={userLocation}
                icon={getUserLocationIcon()}
                zIndexOffset={1000}
              >
                <Popup>
                  <div className="text-center p-2">
                    <div className="font-bold text-blue-600 mb-2">
                      {t("Tukaj se nahajate", "You are here", "Sie befinden sich hier")}
                    </div>
                    <div className="text-sm">
                      {getTransportIcon()} 
                      <span className="ml-1">
                        {transportMode === 'walk' ? t("Hoja / pes", "Walk / dog", "Zu Fuß / Hund") :
                         transportMode === 'bike' ? t("Kolo", "Bike", "Fahrrad") :
                         t("Avto", "Car", "Auto")}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {userLocation[0].toFixed(6)}, {userLocation[1].toFixed(6)}
                    </div>
                  </div>
                </Popup>
              </Marker>
            )}
            
            {/* Regular location markers with navigation */}
            {filteredLocations.map((location, idx) => {
            const description = language === "sl" ? location.description_sl :
                             language === "de" ? location.description_de :
                             location.description_en;

            const typeTranslations = {
              kamp: { sl: "kamp", en: "camp", de: "Camp" },
              restavracija: { sl: "restavracija", en: "restaurant", de: "Restaurant" },
              aktivnost: { sl: "aktivnost", en: "activity", de: "Aktivität" },
              narava: { sl: "narava", en: "nature", de: "Natur" },
              turisticna_kmetija: { sl: "turistična kmetija", en: "tourist farm", de: "Touristenbauernhof" },
              parkirisce: { sl: "parkirišče", en: "parking", de: "Parkplatz" },
              grad: { sl: "grad", en: "castle", de: "Schloss" },
              naslov: { sl: "naslov", en: "address", de: "Adresse" }
            };

            const typeText = typeTranslations[location.type] ?
                            (language === "sl" ? typeTranslations[location.type].sl :
                             language === "de" ? typeTranslations[location.type].de :
                             typeTranslations[location.type].en) : 
                            location.type;

            // Calculate distance and time if user location is available
            const distance = userLocation ? calculateDistance(userLocation[0], userLocation[1], location.lat, location.lng) : null;
            const walkTime = distance ? estimateTime(distance, 'walk') : null;
            const bikeTime = distance ? estimateTime(distance, 'bike') : null;
            const carTime = distance ? estimateTime(distance, 'car') : null;

              return (
                <Marker 
                  key={`${location.name}-${idx}`} 
                  position={[location.lat, location.lng] as [number, number]} 
                  icon={icons[location.type]}
                >
                  <Popup>
                    <div className="max-w-xs text-center p-2">
                      {location.image && (
                        <img 
                          src={location.image} 
                          alt={location.name}
                          className="w-full max-w-[200px] h-32 object-cover rounded-lg mb-3 shadow-sm"
                          loading="lazy"
                        />
                      )}
                      <div className="font-bold text-base mb-2 text-gray-800">{location.name}</div>
                      {description && (
                        <div className="text-sm text-gray-600 mb-3 leading-relaxed">{description}</div>
                      )}
                      
                      {/* Detailed Information */}
                      <div className="text-left space-y-2 mb-3">
                        {location.address && (
                          <div className="text-sm">
                            <span className="font-semibold">📍 {t("Naslov", "Address", "Adresse")}:</span> {location.address}
                          </div>
                        )}
                        {location.phone && (
                          <div className="text-sm">
                            <span className="font-semibold">📞 {t("Telefon", "Phone", "Telefon")}:</span> 
                            <a href={`tel:${location.phone}`} className="text-blue-600 hover:underline ml-1">
                              {location.phone}
                            </a>
                          </div>
                        )}
                        {location.email && (
                          <div className="text-sm">
                            <span className="font-semibold">✉️ {t("E-pošta", "Email", "E-Mail")}:</span> 
                            <a href={`mailto:${location.email}`} className="text-blue-600 hover:underline ml-1">
                              {location.email}
                            </a>
                          </div>
                        )}
                        {location.opening_hours && (
                          <div className="text-sm">
                            <span className="font-semibold">🕒 {t("Odpiralni časi", "Opening hours", "Öffnungszeiten")}:</span> {location.opening_hours}
                          </div>
                        )}
                        {location.price_range && (
                          <div className="text-sm">
                            <span className="font-semibold">💰 {t("Cena", "Price", "Preis")}:</span> {location.price_range}
                          </div>
                        )}
                        {location.rating && (
                          <div className="text-sm">
                            <span className="font-semibold">⭐ {t("Ocena", "Rating", "Bewertung")}:</span> {location.rating}/5
                          </div>
                        )}
                        {location.amenities && location.amenities.length > 0 && (
                          <div className="text-sm">
                            <span className="font-semibold">🏷️ {t("Storitve", "Services", "Dienstleistungen")}:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {location.amenities.map((amenity, index) => (
                                <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2 text-xs">
                          {location.parking_available && (
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                              🅿️ {t("Parkirišče", "Parking", "Parkplatz")}
                            </span>
                          )}
                          {location.wifi_available && (
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              📶 WiFi
                            </span>
                          )}
                          {location.pet_friendly && (
                            <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded">
                              🐕 {t("Dovoljeni hišni ljubljenčki", "Pet friendly", "Haustiere erlaubt")}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {/* Distance and time information */}
                      {distance && (
                        <div className="bg-blue-50 p-2 rounded mb-3 text-sm">
                          <div className="font-semibold text-blue-800 mb-1">
                            📍 {t("Zračna razdalja", "Air distance", "Luftlinie")}: {Math.round(distance)}m
                          </div>
                          <div className="text-blue-700 space-y-1">
                            <div>🚶 {t("Hoja", "Walk", "Zu Fuß")}: ~{walkTime} min</div>
                            <div>🚲 {t("Kolo", "Bike", "Fahrrad")}: ~{bikeTime} min</div>
                            <div>🚗 {t("Avto", "Car", "Auto")}: ~{carTime} min</div>
                          </div>
                        </div>
                      )}
                      
                      {/* Navigation button */}
                      {userLocation && (
                        <div className="mb-3">
                          <Button
                            onClick={() => {
                              const confirmed = window.confirm(t(
                                `Želite začeti pot do ${location.name}?`,
                                `Do you want to start navigation to ${location.name}?`,
                                `Möchten Sie die Navigation zu ${location.name} starten?`
                              ));
                              if (confirmed) {
                                startRoute(location);
                              }
                            }}
                            className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1 rounded transition-colors"
                          >
                            🧭 {t("Navigacija", "Navigation", "Navigation")}
                          </Button>
                        </div>
                      )}
                      
                      {location.link && (
                        <div className="mb-3">
                          <a 
                            href={location.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-block px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors"
                          >
                            {t("Več informacij", "More info", "Mehr Infos")}
                          </a>
                        </div>
                      )}
                      <div className="inline-block px-3 py-1 bg-gray-500 text-white text-sm rounded capitalize shadow-sm">
                        {typeText}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Render attractions if available */}
            {attractions?.map((attraction, idx) => {
              const distance = userLocation ? calculateDistance(userLocation[0], userLocation[1], attraction.latitude, attraction.longitude) : null;
              const walkTime = distance ? estimateTime(distance, 'walk') : null;
              const bikeTime = distance ? estimateTime(distance, 'bike') : null;
              const carTime = distance ? estimateTime(distance, 'car') : null;
              
              return (
                <Marker 
                  key={`attraction-${idx}`} 
                  position={[attraction.latitude, attraction.longitude] as [number, number]}
                  icon={icons.narava}
                >
                  <Popup>
                    <div className="max-w-xs text-center p-2">
                      <div className="font-bold text-base mb-2 text-gray-800">
                        {language === "sl" ? attraction.name_sl : 
                         language === "de" ? attraction.name_de : attraction.name_en}
                      </div>
                      <div className="text-sm text-gray-600 mb-3 leading-relaxed">
                        {language === "sl" ? attraction.description_sl : 
                         language === "de" ? attraction.description_de : attraction.description_en}
                      </div>
                      
                      {/* Distance and time for attractions */}
                      {distance && (
                        <div className="bg-blue-50 p-2 rounded mb-2 text-sm">
                          <div className="font-semibold text-blue-800 mb-1">
                            📍 {Math.round(distance)}m
                          </div>
                          <div className="text-blue-700">
                            🚶 ~{walkTime}min | 🚲 ~{bikeTime}min | 🚗 ~{carTime}min
                          </div>
                        </div>
                      )}
                      
                      {/* Navigation for attractions */}
                      {userLocation && (
                        <div className="mb-2">
                          <Button
                            onClick={() => {
                              const confirmed = window.confirm(t(
                                `Želite začeti pot do ${language === "sl" ? attraction.name_sl : 
                                 language === "de" ? attraction.name_de : attraction.name_en}?`,
                                `Do you want to start navigation to ${language === "sl" ? attraction.name_sl : 
                                 language === "de" ? attraction.name_de : attraction.name_en}?`,
                                `Möchten Sie die Navigation zu ${language === "sl" ? attraction.name_sl : 
                                 language === "de" ? attraction.name_de : attraction.name_en} starten?`
                              ));
                              if (confirmed) {
                                startRoute({ lat: attraction.latitude, lng: attraction.longitude, name: language === "sl" ? attraction.name_sl : attraction.name_en });
                              }
                            }}
                            className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-2 py-1 rounded"
                          >
                            🧭 {t("Navigacija", "Navigation", "Navigation")}
                          </Button>
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MarkerClusterGroup>
        </MapContainer>
        
        {/* 🚀 REVOLUTIONARY AI-POWERED CONTROL PANEL */}
        {showControlPanel && (
          <Card className="absolute top-4 right-4 w-80 bg-white/95 backdrop-blur-sm shadow-xl border-0 z-[1000]">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Navigation className="w-5 h-5 text-primary" />
                AI Navigation Control
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Route Selection */}
              <div>
                <label className="text-sm font-medium mb-2 block">Izberi pot:</label>
                <Select value={selectedRoute} onValueChange={(value: 'pes' | 'kolo' | 'avto') => setSelectedRoute(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pes">🚶 Peš ({routes.pes.path.length} točk)</SelectItem>
                    <SelectItem value="kolo">🚲 Kolo ({routes.kolo.path.length} točk)</SelectItem>
                    <SelectItem value="avto">🚗 Avto ({routes.avto.path.length} točk)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Voice Guide Controls */}
              <div className="space-y-2">
                <label className="text-sm font-medium">AI Glasovni vodič:</label>
                <div className="flex gap-2">
                  <Button
                    onClick={() => playVoiceGuide(selectedRoute, 0)}
                    disabled={voiceGuideState.isPlaying}
                    size="sm"
                    className="flex-1"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Začni
                  </Button>
                  <Button
                    onClick={pauseVoiceGuide}
                    disabled={!voiceGuideState.isPlaying}
                    size="sm"
                    variant="outline"
                  >
                    <Pause className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={resumeVoiceGuide}
                    disabled={voiceGuideState.isPlaying}
                    size="sm"
                    variant="outline"
                  >
                    ▶️
                  </Button>
                </div>
              </div>
              
              {/* Route Time Display */}
              {routes[selectedRoute].path.length > 1 && (
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-sm font-medium mb-1">Čas potovanja:</div>
                  {(() => {
                    const timeInfo = calculateRouteTime(routes[selectedRoute].path, selectedRoute);
                    return (
                      <div className="text-sm">
                        📍 {timeInfo.totalDistance.toFixed(1)} km<br />
                        ⏱️ {timeInfo.hours}h {timeInfo.minutes}min
                      </div>
                    );
                  })()}
                </div>
              )}
              
              {/* Navigation to Location */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Skok na lokacijo:</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Vnesi indeks"
                    value={navigateToIndex}
                    onChange={(e) => setNavigateToIndex(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    onClick={() => {
                      const index = parseInt(navigateToIndex);
                      if (!isNaN(index)) {
                        navigateToLocation(selectedRoute, index);
                        setNavigateToIndex('');
                      }
                    }}
                    size="sm"
                  >
                    <SkipForward className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              {/* Add New Location */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Dodaj lokacijo:</label>
                <div className="flex gap-1">
                  <Input
                    placeholder="Latitude"
                    value={newLocationLat}
                    onChange={(e) => setNewLocationLat(e.target.value)}
                    className="flex-1 text-xs"
                  />
                  <Input
                    placeholder="Longitude"
                    value={newLocationLng}
                    onChange={(e) => setNewLocationLng(e.target.value)}
                    className="flex-1 text-xs"
                  />
                </div>
                <Button
                  onClick={() => {
                    const lat = parseFloat(newLocationLat);
                    const lng = parseFloat(newLocationLng);
                    if (!isNaN(lat) && !isNaN(lng)) {
                      addLocationToRoute(selectedRoute, lat, lng);
                      setNewLocationLat('');
                      setNewLocationLng('');
                    }
                  }}
                  size="sm"
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Dodaj
                </Button>
              </div>
              
              {/* Current Location Info */}
              {selectedLocationInfo && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium">Trenutna lokacija:</span>
                  </div>
                  <div className="text-sm space-y-1">
                    <div className="font-medium">{selectedLocationInfo.ime}</div>
                    <div>👥 Populacija: {selectedLocationInfo.populacija || 'N/A'}</div>
                    <div>🏛️ {selectedLocationInfo.glavne_znamenitosti?.join(', ') || selectedLocationInfo.znamenitosti}</div>
                  </div>
                  <Button
                    onClick={() => {
                      if (selectedLocationInfo) {
                        const description = `${selectedLocationInfo.ime}. ${selectedLocationInfo.demografski_opis || selectedLocationInfo.opis}. Populacija: ${selectedLocationInfo.populacija || 'Neznano'}. Glavne znamenitosti: ${selectedLocationInfo.glavne_znamenitosti?.join(', ') || selectedLocationInfo.znamenitosti}.`;
                        speakText(description);
                      }
                    }}
                    size="sm"
                    variant="outline"
                    className="w-full mt-2"
                  >
                    🎤 Predvajaj opis
                  </Button>
                </div>
              )}
              
              {/* Voice Guide Status */}
              {voiceGuideState.isPlaying && (
                <div className="bg-green-50 rounded-lg p-2 text-sm">
                  🎤 AI vodič aktiven - {selectedRoute} pot (korak {voiceGuideState.currentIndex + 1})
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Location Count */}
      <div className="text-sm text-gray-600 text-center">
        {t(
          `Prikazano ${filteredLocations.length} lokacij`, 
          `Showing ${filteredLocations.length} locations`,
          `${filteredLocations.length} Standorte angezeigt`
        )}
      </div>
    </div>
  );
}