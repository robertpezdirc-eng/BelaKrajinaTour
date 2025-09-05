import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup, ScaleControl, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-routing-machine';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Utensils, Tent, TreePine, Mountain, Navigation, Car, Bike, User } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { Attraction } from "@shared/schema";

interface RealLocation {
  name: string;
  type: 'kamp' | 'restavracija' | 'aktivnost' | 'narava' | 'turisticna_kmetija' | 'parkirisce';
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
  }
];

export function InteractiveMap() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTypes, setFilterTypes] = useState<string[]>(['kamp', 'restavracija', 'aktivnost', 'narava', 'turisticna_kmetija', 'parkirisce']);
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

  const { data: attractions } = useQuery<Attraction[]>({
    queryKey: ["/api/attractions"],
  });

  // Load real locations data
  const { data: apiLocations } = useQuery<RealLocation[]>({
    queryKey: ["/api/locations"],
    select: (data) => [...data, ...additionalLocations]
  });

  const allLocations = apiLocations || [];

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
    <div className="space-y-6">
      {/* Enhanced Search and Controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex gap-2">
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
      <div className="flex flex-col md:flex-row gap-4">
        
        <div className="flex gap-2 overflow-x-auto">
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
            className="whitespace-nowrap"
          >
            <Tent className="w-4 h-4 mr-2" />
            {t("Kampi", "Camps", "Camps")}
          </Button>
          <Button
            variant={filterTypes.includes('restavracija') ? "default" : "outline"}
            onClick={() => toggleFilter('restavracija')}
            className="whitespace-nowrap"
          >
            <Utensils className="w-4 h-4 mr-2" />
            {t("Restavracije", "Restaurants", "Restaurants")}
          </Button>
          <Button
            variant={filterTypes.includes('aktivnost') ? "default" : "outline"}
            onClick={() => toggleFilter('aktivnost')}
            className="whitespace-nowrap"
          >
            <TreePine className="w-4 h-4 mr-2" />
            {t("Aktivnosti", "Activities", "Aktivitäten")}
          </Button>
          <Button
            variant={filterTypes.includes('narava') ? "default" : "outline"}
            onClick={() => toggleFilter('narava')}
            className="whitespace-nowrap"
          >
            <Mountain className="w-4 h-4 mr-2" />
            {t("Narava", "Nature", "Natur")}
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="legend bg-white p-4 border rounded-lg shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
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
        </div>
      </div>

      {/* Map Container - Full Height */}
      <div id="map-container" className="border border-gray-200 rounded-lg overflow-hidden shadow-md">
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
              parkirisce: { sl: "parkirišče", en: "parking", de: "Parkplatz" }
            };

            const typeText = language === "sl" ? typeTranslations[location.type].sl :
                            language === "de" ? typeTranslations[location.type].de :
                            typeTranslations[location.type].en;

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