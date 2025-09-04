import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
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
  const { t, language } = useLanguage();

  const { data: attractions } = useQuery<Attraction[]>({
    queryKey: ["/api/attractions"],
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
    if (mapInstanceRef.current && attractions) {
      updateMarkers();
    }
  }, [attractions, language]);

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
    if (!mapInstanceRef.current || !attractions || !window.L) return;

    // Clear existing markers
    mapInstanceRef.current.eachLayer((layer: any) => {
      if (layer.options && layer.options.alt === "Marker") {
        mapInstanceRef.current.removeLayer(layer);
      }
    });

    // Add new markers
    attractions.forEach((attraction) => {
      const marker = window.L.marker([attraction.latitude, attraction.longitude])
        .addTo(mapInstanceRef.current);

      const name = language === "sl" ? attraction.name_sl : attraction.name_en;
      const description = language === "sl" ? attraction.description_sl : attraction.description_en;
      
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
    });
  };

  return (
    <section id="map-section" className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl font-semibold mb-4">
            {t("Interaktivni zemljevid", "Interactive Map")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t(
              "Kliknite na označbe za več informacij o posameznih točkah zanimanja",
              "Click on markers for more information about points of interest"
            )}
          </p>
        </div>

        <div className="bg-card rounded-xl shadow-lg overflow-hidden">
          <div
            ref={mapRef}
            className="map-container"
            data-testid="interactive-map"
          />
        </div>
      </div>
    </section>
  );
}
