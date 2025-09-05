import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Utensils, Tent, TreePine } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { Attraction } from "@shared/schema";

declare global {
  interface Window {
    L: any;
  }
}

export function InteractiveMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const { t, language } = useLanguage();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const { data: attractions } = useQuery<Attraction[]>({
    queryKey: ["/api/attractions"],
  });

  const { data: pois } = useQuery({
    queryKey: ["/api/pois"],
  });

  useEffect(() => {
    // Load Leaflet CSS and JS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => {
      initializeMap();
    };
    document.head.appendChild(script);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current && (attractions || pois)) {
      updateMarkers();
    }
  }, [attractions, pois, language, activeFilter]);

  const initializeMap = () => {
    if (!mapRef.current || !window.L) return;

    mapInstanceRef.current = window.L.map(mapRef.current).setView([45.57, 15.31], 11);

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(mapInstanceRef.current);

    if (attractions) {
      updateMarkers();
    }
  };

  const updateMarkers = () => {
    if (!mapInstanceRef.current || !window.L) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current.removeLayer(marker);
    });
    markersRef.current = [];

    // Filter and add attraction markers
    attractions?.forEach((attraction) => {
      // Apply filter
      if (activeFilter !== "all") {
        if (activeFilter === "camp" && attraction.category !== "nature") return;
        if (activeFilter === "restaurant" && attraction.category !== "culture") return;
        if (activeFilter === "activity" && attraction.category !== "adventure") return;
      }

      const marker = window.L.marker([attraction.latitude, attraction.longitude])
        .addTo(mapInstanceRef.current);

      const name = language === "sl" ? attraction.name_sl : 
                  language === "de" ? attraction.name_de : attraction.name_en;
      const description = language === "sl" ? attraction.description_sl : 
                         language === "de" ? attraction.description_de : attraction.description_en;
      
      marker.bindPopup(`
        <div style="max-width: 200px;">
          <strong>${name}</strong><br>
          <p style="margin: 8px 0; font-size: 14px;">${description}</p>
          <span style="
            display: inline-block;
            padding: 2px 8px;
            background: hsl(140, 40%, 35%);
            color: white;
            border-radius: 12px;
            font-size: 12px;
            text-transform: capitalize;
          ">${attraction.category}</span>
        </div>
      `);

      // Store marker with metadata for search
      marker._metadata = {
        name_sl: attraction.name_sl,
        name_en: attraction.name_en,
        name_de: attraction.name_de,
        category: attraction.category,
        type: 'attraction'
      };

      markersRef.current.push(marker);
    });

    // Add POI markers with different icons
    if (pois && Array.isArray(pois)) {
      pois.forEach((poi: any) => {
      // Apply filter
      if (activeFilter !== "all") {
        if (activeFilter === "camp" && !["camping", "rv_stop"].includes(poi.type)) return;
        if (activeFilter === "restaurant" && poi.type !== "restaurant") return;
        if (activeFilter === "activity" && !["wc", "parking", "gas_station"].includes(poi.type)) return;
      }

      const iconMap: any = {
        wc: "🚻",
        parking: "🅿️", 
        gas_station: "⛽",
        rv_stop: "🚐"
      };

      const iconHtml = iconMap[poi.type] || "📍";
      const customIcon = window.L.divIcon({
        html: `<div style="font-size: 20px;">${iconHtml}</div>`,
        className: 'custom-marker',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = window.L.marker([poi.latitude, poi.longitude], { icon: customIcon })
        .addTo(mapInstanceRef.current);

      const name = language === "sl" ? poi.name_sl : 
                  language === "de" ? poi.name_de : poi.name_en;
      const description = language === "sl" ? poi.description_sl : 
                         language === "de" ? poi.description_de : poi.description_en;
      
      let realTimeInfo = "";
      if (poi.real_time_data) {
        if (poi.type === "parking" && poi.real_time_data.available_spaces) {
          realTimeInfo = `<br><small style="color: green;">🚗 ${poi.real_time_data.available_spaces}/${poi.real_time_data.total_spaces} ${t("prostih", "available", "verfügbar")}</small>`;
        } else if (poi.type === "wc" && poi.real_time_data.occupancy) {
          realTimeInfo = `<br><small style="color: green;">✅ ${t("Na voljo", "Available", "Verfügbar")}</small>`;
        }
      }

      marker.bindPopup(`
        <div style="max-width: 200px;">
          <strong>${iconHtml} ${name}</strong><br>
          ${description ? `<p style="margin: 8px 0; font-size: 14px;">${description}</p>` : ''}
          ${realTimeInfo}
          <br><span style="
            display: inline-block;
            padding: 2px 8px;
            background: hsl(200, 35%, 45%);
            color: white;
            border-radius: 12px;
            font-size: 12px;
            text-transform: capitalize;
          ">${poi.type.replace('_', ' ')}</span>
        </div>
      `);

      // Store marker with metadata for search
      marker._metadata = {
        name_sl: poi.name_sl,
        name_en: poi.name_en,
        name_de: poi.name_de,
        type: poi.type
      };

      markersRef.current.push(marker);
      });
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    const query = searchQuery.toLowerCase();
    let foundMarker: any = null;

    // Search through markers
    markersRef.current.forEach((marker: any) => {
      const metadata = marker._metadata;
      if (metadata) {
        const nameMatch = metadata.name_sl?.toLowerCase().includes(query) ||
                         metadata.name_en?.toLowerCase().includes(query) ||
                         metadata.name_de?.toLowerCase().includes(query);
        const categoryMatch = metadata.category?.toLowerCase().includes(query);
        const typeMatch = metadata.type?.toLowerCase().includes(query);

        if (nameMatch || categoryMatch || typeMatch) {
          if (!foundMarker) foundMarker = marker;
          // Highlight marker
          marker.setOpacity(1);
          if (marker.setIcon) {
            // For regular markers, make them bounce
            marker.bounce && marker.bounce();
          }
        } else {
          // Dim other markers
          marker.setOpacity(0.3);
        }
      }
    });

    // Pan to first found marker
    if (foundMarker) {
      mapInstanceRef.current.setView(foundMarker.getLatLng(), 14);
      foundMarker.openPopup();
    }
  };

  const resetSearch = () => {
    setSearchQuery("");
    markersRef.current.forEach((marker: any) => {
      marker.setOpacity(1);
    });
  };

  return (
    <section id="map-section" className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl font-semibold mb-4">
            {t("Interaktivni zemljevid", "Interactive Map", "Interaktive Karte")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t(
              "Poiščite in raziščite lokacije ter aktivnosti v Beli krajini",
              "Search and explore locations and activities in White Carniola",
              "Suchen und erkunden Sie Orte und Aktivitäten in Weißkrain"
            )}
          </p>
        </div>

        {/* Search Bar */}
        <div className="flex gap-4 mb-6 max-w-xl mx-auto">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={t("Iskanje lokacij...", "Search locations...", "Standorte suchen...")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="map-search-input"
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button onClick={handleSearch} data-testid="map-search-button">
            <Search className="w-4 h-4" />
          </Button>
          {searchQuery && (
            <Button variant="outline" onClick={resetSearch} data-testid="map-reset-search">
              {t("Resetiraj", "Reset", "Zurücksetzen")}
            </Button>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <Button
            variant={activeFilter === "all" ? "default" : "outline"}
            onClick={() => setActiveFilter("all")}
            className="flex items-center gap-2"
            data-testid="filter-all"
          >
            <MapPin className="w-4 h-4" />
            {t("Vse", "All", "Alle")}
          </Button>
          <Button
            variant={activeFilter === "camp" ? "default" : "outline"}
            onClick={() => setActiveFilter("camp")}
            className="flex items-center gap-2"
            data-testid="filter-camps"
          >
            <Tent className="w-4 h-4" />
            {t("Kampi", "Camps", "Camps")}
          </Button>
          <Button
            variant={activeFilter === "restaurant" ? "default" : "outline"}
            onClick={() => setActiveFilter("restaurant")}
            className="flex items-center gap-2"
            data-testid="filter-restaurants"
          >
            <Utensils className="w-4 h-4" />
            {t("Restavracije", "Restaurants", "Restaurants")}
          </Button>
          <Button
            variant={activeFilter === "activity" ? "default" : "outline"}
            onClick={() => setActiveFilter("activity")}
            className="flex items-center gap-2"
            data-testid="filter-activities"
          >
            <TreePine className="w-4 h-4" />
            {t("Aktivnosti", "Activities", "Aktivitäten")}
          </Button>
        </div>

        <div className="bg-card rounded-xl shadow-lg overflow-hidden">
          <div
            ref={mapRef}
            className="map-container"
            data-testid="interactive-map"
            style={{ height: "500px", width: "100%" }}
          />
        </div>
      </div>
    </section>
  );
}
