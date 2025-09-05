import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, X } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface Location {
  name: string;
  image?: string;
  alt_sl?: string;
  alt_en?: string;
  alt_de?: string;
}

export function ModalGallery() {
  const { t, language } = useLanguage();
  const [locations, setLocations] = useState<Location[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch('/api/locations');
        const data = await response.json();
        // Ensure data is an array before setting it
        if (Array.isArray(data)) {
          setLocations(data);
        } else {
          console.error('Locations data is not an array:', data);
          setLocations([]);
        }
      } catch (error) {
        console.error('Failed to fetch locations:', error);
        setLocations([]);
      }
    };

    fetchLocations();
  }, []);

  const getAltText = (location: Location) => {
    if (language === "sl") return location.alt_sl || location.name;
    if (language === "de") return location.alt_de || location.name;
    return location.alt_en || location.name;
  };

  // Filter out locations without images and remove duplicates
  const uniqueLocationsWithImages = locations
    .filter(location => location.image)
    .filter((location, index, arr) => 
      arr.findIndex(l => l.image === location.image) === index
    );

  const getGalleryButtonText = () => {
    if (language === "sl") return "📸 Galerija slik";
    if (language === "de") return "📸 Bildergalerie";
    return "📸 Photo Gallery";
  };

  return (
    <>
      {/* Gallery Button */}
      <div className="flex justify-center py-8">
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
          data-testid="open-gallery-button"
        >
          <Camera className="w-4 h-4 mr-2" />
          {getGalleryButtonText()}
        </Button>
      </div>

      {/* Gallery Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-[2000] overflow-auto p-4 md:p-12"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="relative">
            {/* Close Button */}
            <Button
              onClick={() => setIsModalOpen(false)}
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 text-white hover:bg-white/20 z-10"
              data-testid="close-gallery-button"
            >
              <X className="w-6 h-6" />
            </Button>

            {/* Gallery Content */}
            <div 
              className="flex flex-wrap gap-6 justify-center pt-16"
              onClick={(e) => e.stopPropagation()}
            >
              {uniqueLocationsWithImages.map((location, index) => (
                <div
                  key={`${location.name}-${index}`}
                  className="flex-shrink-0 w-64 text-center"
                >
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow bg-white">
                    <CardContent className="p-0">
                      <div className="relative aspect-square">
                        <img
                          src={location.image}
                          alt={getAltText(location)}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-3">
                        <h3 className="font-semibold text-sm text-foreground">
                          {location.name}
                        </h3>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}