import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Utensils, Tent, TreePine, Mountain } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { Attraction } from "@shared/schema";

interface RealLocation {
  name: string;
  type: 'kamp' | 'restavracija' | 'aktivnost' | 'narava';
  lat: number;
  lng: number;
  image?: string;
  alt_sl?: string;
  alt_en?: string;
  alt_de?: string;
  description_sl?: string;
  description_en?: string;
  description_de?: string;
}

// Ikone za različne tipe lokacij
const icons = {
  kamp: L.icon({ 
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/616/616408.png', 
    iconSize: [32, 32], 
    iconAnchor: [16, 32] 
  }),
  restavracija: L.icon({ 
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/685/685352.png', 
    iconSize: [32, 32], 
    iconAnchor: [16, 32] 
  }),
  aktivnost: L.icon({ 
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/1046/1046784.png', 
    iconSize: [32, 32], 
    iconAnchor: [16, 32] 
  }),
  narava: L.icon({ 
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png', 
    iconSize: [32, 32], 
    iconAnchor: [16, 32] 
  })
};

// Dodaj manjkajoče lokacije iz HTML primera
const additionalLocations = [
  { 
    name: "Glamping Kolpa Resort", 
    type: "kamp" as const, 
    lat: 45.5800, 
    lng: 15.3080, 
    description_sl: "Glamping ob Kolpi v Krasincih",
    description_en: "Glamping by Kolpa River in Krasinec",
    description_de: "Glamping am Kolpa-Fluss in Krasinec"
  },
  { 
    name: "Eko vasica Rinčica", 
    type: "kamp" as const, 
    lat: 45.5800, 
    lng: 15.3080, 
    description_sl: "Eko vasica v Rinčici",
    description_en: "Eco village in Rinčica",
    description_de: "Öko-Dorf in Rinčica"
  },
  { 
    name: "Lahinja Landscape Park", 
    type: "narava" as const, 
    lat: 45.5742, 
    lng: 15.2706, 
    description_sl: "Krajinski park Lahinja",
    description_en: "Lahinja Landscape Park",
    description_de: "Landschaftspark Lahinja"
  },
  { 
    name: "Divji Potok", 
    type: "narava" as const, 
    lat: 45.5900, 
    lng: 15.3500, 
    description_sl: "Naravna znamenitost Divji Potok",
    description_en: "Natural attraction Divji Potok",
    description_de: "Naturattraktion Divji Potok"
  },
  { 
    name: "Adrenalinski park Podzemelj", 
    type: "aktivnost" as const, 
    lat: 45.6142, 
    lng: 15.3036, 
    description_sl: "Adrenalinski park s črtalnami",
    description_en: "Adventure park with zip lines",
    description_de: "Abenteuerpark mit Seilrutschen"
  }
];

export function InteractiveMap() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [realLocations, setRealLocations] = useState<RealLocation[]>([]);

  const { data: attractions } = useQuery<Attraction[]>({
    queryKey: ["/api/attractions"],
  });

  const { data: pois } = useQuery({
    queryKey: ["/api/pois"],
  });

  // Load real locations data
  const { data: apiLocations } = useQuery<RealLocation[]>({
    queryKey: ["/api/locations"],
    select: (data) => [...data, ...additionalLocations]
  });

  const allLocations = apiLocations || [];

  // Filter locations based on active filter
  const filteredLocations = allLocations.filter((location) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "kampi" && location.type === "kamp") return true;
    if (activeFilter === "restavracije" && location.type === "restavracija") return true;
    if (activeFilter === "aktivnosti" && location.type === "aktivnost") return true;
    if (activeFilter === "narava" && location.type === "narava") return true;
    return false;
  });

  const handleSearch = () => {
    // Search functionality can be implemented here if needed
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 flex gap-2">
          <Input
            type="text"
            placeholder={t("Iščite lokacije...", "Search locations...", "Suchen Sie Standorte...")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleSearch} size="icon">
            <Search className="h-4 w-4" />
            <span className="sr-only">
              {t("Išči", "Search", "Suchen")}
            </span>
          </Button>
        </div>
        
        <div className="flex gap-2 overflow-x-auto">
          <Button
            variant={activeFilter === "all" ? "default" : "outline"}
            onClick={() => setActiveFilter("all")}
            className="whitespace-nowrap"
          >
            <MapPin className="w-4 h-4 mr-2" />
            {t("Vse", "All", "Alle")}
          </Button>
          <Button
            variant={activeFilter === "kampi" ? "default" : "outline"}
            onClick={() => setActiveFilter("kampi")}
            className="whitespace-nowrap"
          >
            <Tent className="w-4 h-4 mr-2" />
            {t("Kampi", "Camps", "Camps")}
          </Button>
          <Button
            variant={activeFilter === "restavracije" ? "default" : "outline"}
            onClick={() => setActiveFilter("restavracije")}
            className="whitespace-nowrap"
          >
            <Utensils className="w-4 h-4 mr-2" />
            {t("Restavracije", "Restaurants", "Restaurants")}
          </Button>
          <Button
            variant={activeFilter === "aktivnosti" ? "default" : "outline"}
            onClick={() => setActiveFilter("aktivnosti")}
            className="whitespace-nowrap"
          >
            <TreePine className="w-4 h-4 mr-2" />
            {t("Aktivnosti", "Activities", "Aktivitäten")}
          </Button>
          <Button
            variant={activeFilter === "narava" ? "default" : "outline"}
            onClick={() => setActiveFilter("narava")}
            className="whitespace-nowrap"
          >
            <Mountain className="w-4 h-4 mr-2" />
            {t("Narava", "Nature", "Natur")}
          </Button>
        </div>
      </div>

      {/* Map Container */}
      <div className="border border-gray-200 rounded-lg overflow-hidden shadow-md">
        <MapContainer 
          center={[45.5800, 15.3100]} 
          zoom={12} 
          style={{ height: "70vh", width: "100%" }}
          className="z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Render filtered locations */}
          {filteredLocations.map((location, idx) => {
            const description = language === "sl" ? location.description_sl :
                             language === "de" ? location.description_de :
                             location.description_en;

            const typeTranslations = {
              kamp: { sl: "kamp", en: "camp", de: "Camp" },
              restavracija: { sl: "restavracija", en: "restaurant", de: "Restaurant" },
              aktivnost: { sl: "aktivnost", en: "activity", de: "Aktivität" },
              narava: { sl: "narava", en: "nature", de: "Natur" }
            };

            const typeText = language === "sl" ? typeTranslations[location.type].sl :
                            language === "de" ? typeTranslations[location.type].de :
                            typeTranslations[location.type].en;

            return (
              <Marker 
                key={`${location.name}-${idx}`} 
                position={[location.lat, location.lng]} 
                icon={icons[location.type]}
              >
                <Popup>
                  <div className="max-w-xs text-center">
                    {location.image && (
                      <img 
                        src={location.image} 
                        alt={location.name}
                        className="w-full h-24 object-cover rounded mb-2"
                        loading="lazy"
                      />
                    )}
                    <div className="font-bold text-sm mb-1">{location.name}</div>
                    {description && (
                      <div className="text-xs text-gray-600 mb-2">{description}</div>
                    )}
                    <div className="inline-block px-2 py-1 bg-blue-500 text-white text-xs rounded capitalize">
                      {typeText}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Render attractions if available */}
          {attractions?.map((attraction, idx) => (
            <Marker 
              key={`attraction-${idx}`} 
              position={[attraction.latitude, attraction.longitude]}
              icon={icons.narava}
            >
              <Popup>
                <div className="max-w-xs">
                  <div className="font-bold text-sm mb-1">
                    {language === "sl" ? attraction.name_sl : 
                     language === "de" ? attraction.name_de : attraction.name_en}
                  </div>
                  <div className="text-xs text-gray-600">
                    {language === "sl" ? attraction.description_sl : 
                     language === "de" ? attraction.description_de : attraction.description_en}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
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