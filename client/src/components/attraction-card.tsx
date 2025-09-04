import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/use-language";
import type { Attraction } from "@shared/schema";

interface AttractionCardProps {
  attraction: Attraction;
}

export function AttractionCard({ attraction }: AttractionCardProps) {
  const { t, language } = useLanguage();

  const name = language === "sl" ? attraction.name_sl : attraction.name_en;
  const description = language === "sl" ? attraction.description_sl : attraction.description_en;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "nature":
        return "bg-primary/10 text-primary";
      case "culture":
        return "bg-accent/10 text-accent";
      case "adventure":
        return "bg-secondary/10 text-secondary";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "nature":
        return t("Narava", "Nature");
      case "culture":
        return t("Kultura", "Culture");
      case "adventure":
        return t("Avantura", "Adventure");
      default:
        return category;
    }
  };

  return (
    <Card className="card-hover overflow-hidden" data-testid={`attraction-card-${attraction.id}`}>
      {attraction.image_url && (
        <img
          src={attraction.image_url}
          alt={name}
          className="w-full h-48 object-cover"
        />
      )}
      <CardContent className="p-6">
        <h3 className="font-serif text-xl font-semibold mb-2">{name}</h3>
        <p className="text-muted-foreground mb-4">{description}</p>
        <div className="flex items-center justify-between">
          <Badge className={getCategoryColor(attraction.category)}>
            {getCategoryLabel(attraction.category)}
          </Badge>
          <Button variant="link" className="text-secondary hover:text-secondary/80 p-0" data-testid={`attraction-more-${attraction.id}`}>
            {t("Več →", "More →")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
