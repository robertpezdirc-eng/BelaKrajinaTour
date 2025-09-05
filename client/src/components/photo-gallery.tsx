import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface LocationImage {
  name: string;
  type: 'kamp' | 'restavracija' | 'aktivnost' | 'narava';
  image?: string;
  alt_sl?: string;
  alt_en?: string;
  alt_de?: string;
  description_sl?: string;
  description_en?: string;
  description_de?: string;
}

const galleryImages = [
  {
    id: "kolpa-river",
    src: "https://images.unsplash.com/photo-1622372681765-947bd5d71990?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Reka Kolpa",
    title_en: "Kolpa River",
    title_de: "Kolpa Fluss",
    description_sl: "Čista reka Kolpa s kristalno vodo in bujno naravo",
    description_en: "Crystal clear Kolpa River with pristine water and lush nature",
    description_de: "Kristallklarer Kolpa-Fluss mit reinem Wasser und üppiger Natur",
    category: "nature",
    alt_sl: "Reka Kolpa s čisto vodo in zeleno naravo",
    alt_en: "Kolpa River with clear water and green nature",
    alt_de: "Kolpa-Fluss mit klarem Wasser und grüner Natur"
  },
  {
    id: "metlika-castle",
    src: "https://images.unsplash.com/photo-1549740425-5e9ed4d8cd34?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Metliški grad",
    title_en: "Metlika Castle",
    title_de: "Schloss Metlika",
    description_sl: "Zgodovinski grad Metlika, dom Belokranjskega muzeja",
    description_en: "Historic Metlika Castle, home to the White Carniola Museum",
    description_de: "Historisches Schloss Metlika, Heimat des Weißkrain-Museums",
    category: "culture",
    alt_sl: "Metliški grad z belokranjskim muzejem",
    alt_en: "Metlika Castle with White Carniola Museum",
    alt_de: "Schloss Metlika mit Weißkrain-Museum"
  },
  {
    id: "belokranjska-vina",
    src: "https://images.unsplash.com/photo-1568213816046-0ee1c42bd559?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Belokranjska vina",
    title_en: "White Carniola Wines",
    title_de: "Weißkrainer Weine",
    description_sl: "Tradicionalno vino in kleti v Beli krajini",
    description_en: "Traditional wine and cellars in White Carniola",
    description_de: "Traditioneller Wein und Keller in Weißkrain",
    category: "culture",
    alt_sl: "Belokranjska vina v tradicionalni kleti",
    alt_en: "White Carniola wines in traditional cellar",
    alt_de: "Weißkrainer Weine im traditionellen Keller"
  },
  {
    id: "kamp-podzemelj",
    src: "https://images.unsplash.com/photo-1529408632839-a54952c491e5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Kamp Podzemelj",
    title_en: "Camp Podzemelj",
    title_de: "Camp Podzemelj",
    description_sl: "Idilično kempiranje ob reki Kolpi v Podzemlju",
    description_en: "Idyllic camping by the Kolpa River in Podzemelj",
    description_de: "Idyllisches Camping am Kolpa-Fluss in Podzemelj",
    category: "nature",
    alt_sl: "Kamp Podzemelj ob reki Kolpi",
    alt_en: "Camp Podzemelj by Kolpa River",
    alt_de: "Camp Podzemelj am Kolpa-Fluss"
  },
  {
    id: "belokranjska-pogaca",
    src: "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Belokranjska pogača",
    title_en: "White Carniola Flatbread",
    title_de: "Weißkrainer Fladenbrot",
    description_sl: "Tradicionalna belokranjska pogača s semeni",
    description_en: "Traditional White Carniola flatbread with seeds",
    description_de: "Traditionelles Weißkrainer Fladenbrot mit Samen",
    category: "culture",
    alt_sl: "Tradicionalna belokranjska pogača",
    alt_en: "Traditional White Carniola flatbread",
    alt_de: "Traditionelles Weißkrainer Fladenbrot"
  },
  {
    id: "mirna-gora",
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Mirna gora",
    title_en: "Mirna Mountain",
    title_de: "Berg Mirna",
    description_sl: "Pohodniške poti in narava na Mirni gori",
    description_en: "Hiking trails and nature on Mirna Mountain",
    description_de: "Wanderwege und Natur am Berg Mirna",
    category: "nature",
    alt_sl: "Mirna gora s pohodniškimi potmi",
    alt_en: "Mirna Mountain with hiking trails",
    alt_de: "Berg Mirna mit Wanderwegen"
  },
  {
    id: "kolpa-adventures",
    src: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Kolpa Adventures",
    title_en: "Kolpa Adventures",
    title_de: "Kolpa Adventures",
    description_sl: "Spust po reki Kolpi s kanuji in rafti",
    description_en: "Kolpa River rafting and canoeing adventures",
    description_de: "Kolpa-Fluss Rafting und Kanu-Abenteuer",
    category: "nature",
    alt_sl: "Spuščanje po reki Kolpi",
    alt_en: "Rafting down Kolpa River",
    alt_de: "Rafting auf der Kolpa"
  },
  {
    id: "vinica-castle",
    src: "https://images.unsplash.com/photo-1607116862662-e2a56bcd8b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Grad Vinica",
    title_en: "Vinica Castle",
    title_de: "Schloss Vinica",
    description_sl: "Srednjeveški grad Vinica s prekrasnim razgledom",
    description_en: "Medieval Vinica Castle with beautiful views",
    description_de: "Mittelalterliches Schloss Vinica mit schöner Aussicht",
    category: "culture",
    alt_sl: "Srednji veški grad Vinica",
    alt_en: "Medieval Vinica Castle",
    alt_de: "Mittelalterliches Schloss Vinica"
  }
];

export function PhotoGallery() {
  const { t, language } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [locationImages, setLocationImages] = useState<LocationImage[]>([]);
  const [allImages, setAllImages] = useState<any[]>([]);

  const getTitle = (image: any) => {
    if (language === "sl") return image.title_sl;
    if (language === "de") return image.title_de;
    return image.title_en;
  };

  const getDescription = (image: any) => {
    if (language === "sl") return image.description_sl;
    if (language === "de") return image.description_de;
    return image.description_en;
  };

  const getAltText = (image: any) => {
    if (language === "sl") return image.alt_sl;
    if (language === "de") return image.alt_de;
    return image.alt_en;
  };

  // Load location images
  useEffect(() => {
    const loadLocationImages = async () => {
      try {
        const response = await fetch('/api/locations');
        const locations = await response.json();
        setLocationImages(locations);
      } catch (error) {
        console.error('Failed to load location images:', error);
      }
    };
    loadLocationImages();
  }, []);

  // Combine gallery images and location images
  useEffect(() => {
    // Create a set of location names to avoid duplicates
    const locationNames = new Set(locationImages.map(loc => loc.name.toLowerCase()));
    
    // Filter out gallery images that are already represented by location images
    const filteredGalleryImages = galleryImages.filter(img => {
      const imgName = img.title_sl.toLowerCase();
      return !locationNames.has(imgName);
    });
    
    const combinedImages = [
      ...filteredGalleryImages,
      ...locationImages.filter(loc => loc.image).map((loc, index) => ({
        id: `location-${loc.name.toLowerCase().replace(/\s+/g, '-')}-${index}`,
        src: loc.image,
        title_sl: loc.name,
        title_en: loc.name,
        title_de: loc.name,
        description_sl: loc.description_sl || loc.name,
        description_en: loc.description_en || loc.name,
        description_de: loc.description_de || loc.name,
        alt_sl: loc.alt_sl || loc.name,
        alt_en: loc.alt_en || loc.name,
        alt_de: loc.alt_de || loc.name,
        category: loc.type === 'kamp' ? 'nature' : 
                 loc.type === 'restavracija' ? 'culture' :
                 loc.type === 'aktivnost' ? 'nature' :
                 loc.type === 'narava' ? 'nature' : 'culture'
      }))
    ];
    setAllImages(combinedImages);
  }, [locationImages]);

  const filteredImages = categoryFilter === "all" 
    ? allImages 
    : allImages.filter(img => img.category === categoryFilter);

  const openModal = (index: number) => {
    setSelectedImage(index);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  const nextImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % filteredImages.length);
    }
  };

  const prevImage = () => {
    if (selectedImage !== null) {
      setSelectedImage(selectedImage === 0 ? filteredImages.length - 1 : selectedImage - 1);
    }
  };

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl font-semibold mb-4 flex items-center justify-center gap-3">
            <Camera className="w-8 h-8 text-primary" />
            {t("Galerija fotografij", "Photo Gallery", "Fotogalerie")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t(
              "Odkrijte lepote Bele krajine skozi naš objektiv",
              "Discover the beauty of White Carniola through our lens",
              "Entdecken Sie die Schönheit von Weißkrain durch unser Objektiv"
            )}
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <Button
            variant={categoryFilter === "all" ? "default" : "outline"}
            onClick={() => setCategoryFilter("all")}
            data-testid="gallery-filter-all"
          >
            {t("Vse", "All", "Alle")}
          </Button>
          <Button
            variant={categoryFilter === "nature" ? "default" : "outline"}
            onClick={() => setCategoryFilter("nature")}
            data-testid="gallery-filter-nature"
          >
            {t("Narava", "Nature", "Natur")}
          </Button>
          <Button
            variant={categoryFilter === "culture" ? "default" : "outline"}
            onClick={() => setCategoryFilter("culture")}
            data-testid="gallery-filter-culture"
          >
            {t("Kultura", "Culture", "Kultur")}
          </Button>
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredImages.map((image, index) => (
            <Card 
              key={image.id} 
              className="overflow-hidden cursor-pointer card-hover"
              onClick={() => openModal(index)}
              data-testid={`gallery-image-${image.id}`}
            >
              <CardContent className="p-0">
                <div className="relative aspect-square">
                  <img
                    src={image.src}
                    alt={getAltText(image)}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <h3 className="text-white text-sm font-medium">
                      {getTitle(image)}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Modal */}
        {selectedImage !== null && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="relative max-w-4xl max-h-[90vh] w-full">
              {/* Close button */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 z-10 bg-black/50 text-white hover:bg-black/70"
                onClick={closeModal}
                data-testid="gallery-modal-close"
              >
                <X className="w-6 h-6" />
              </Button>

              {/* Navigation buttons */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 text-white hover:bg-black/70"
                onClick={prevImage}
                data-testid="gallery-modal-prev"
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 text-white hover:bg-black/70"
                onClick={nextImage}
                data-testid="gallery-modal-next"
              >
                <ChevronRight className="w-8 h-8" />
              </Button>

              {/* Image */}
              <div className="bg-white rounded-lg overflow-hidden">
                <img
                  src={filteredImages[selectedImage].src}
                  alt={getAltText(filteredImages[selectedImage])}
                  className="w-full h-auto max-h-[70vh] object-contain"
                  loading="eager"
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">
                    {getTitle(filteredImages[selectedImage])}
                  </h3>
                  <p className="text-muted-foreground">
                    {getDescription(filteredImages[selectedImage])}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}