import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const galleryImages = [
  {
    id: "kolpa-river",
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Reka Kolpa",
    title_en: "Kolpa River",
    title_de: "Kolpa Fluss",
    description_sl: "Čista reka Kolpa z izjemno naravo",
    description_en: "Crystal clear Kolpa River with exceptional nature",
    description_de: "Kristallklarer Kolpa-Fluss mit außergewöhnlicher Natur",
    category: "nature"
  },
  {
    id: "metlika-castle",
    src: "https://images.unsplash.com/photo-1553913861-c0fddf2619ee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Grad Metlika",
    title_en: "Metlika Castle",
    title_de: "Schloss Metlika",
    description_sl: "Zgodovinski grad Metlika",
    description_en: "Historic Metlika Castle",
    description_de: "Historisches Schloss Metlika",
    category: "culture"
  },
  {
    id: "wine-cellar",
    src: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Vinska klet",
    title_en: "Wine Cellar",
    title_de: "Weinkeller",
    description_sl: "Tradicionalna vinska klet v Beli krajini",
    description_en: "Traditional wine cellar in White Carniola",
    description_de: "Traditioneller Weinkeller in Weißkrain",
    category: "culture"
  },
  {
    id: "hiking-trail",
    src: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Pohodniške poti",
    title_en: "Hiking Trails",
    title_de: "Wanderwege",
    description_sl: "Čudovite pohodniške poti čez Mirno goro",
    description_en: "Beautiful hiking trails across Mirna mountain",
    description_de: "Wunderschöne Wanderwege über den Berg Mirna",
    category: "nature"
  },
  {
    id: "traditional-food",
    src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Belokranjska pogača",
    title_en: "White Carniola Flatbread",
    title_de: "Weißkrainer Fladenbrot",
    description_sl: "Tradicionalna belokranjska pogača",
    description_en: "Traditional White Carniola flatbread",
    description_de: "Traditionelles Weißkrainer Fladenbrot",
    category: "culture"
  },
  {
    id: "kolpa-camping",
    src: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    title_sl: "Kamp ob Kolpi",
    title_en: "Camping by Kolpa",
    title_de: "Camping an der Kolpa",
    description_sl: "Kempiranje ob kristalno čisti reki Kolpa",
    description_en: "Camping by the crystal clear Kolpa river",
    description_de: "Camping am kristallklaren Kolpa-Fluss",
    category: "nature"
  }
];

export function PhotoGallery() {
  const { t, language } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");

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

  const filteredImages = categoryFilter === "all" 
    ? galleryImages 
    : galleryImages.filter(img => img.category === categoryFilter);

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
                    alt={getTitle(image)}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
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
                  alt={getTitle(filteredImages[selectedImage])}
                  className="w-full h-auto max-h-[70vh] object-contain"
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