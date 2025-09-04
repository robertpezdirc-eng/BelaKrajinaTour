import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import type { Cuisine } from "@shared/schema";

interface CuisineCardProps {
  cuisine: Cuisine;
}

export function CuisineCard({ cuisine }: CuisineCardProps) {
  const { language } = useLanguage();

  const name = language === "sl" ? cuisine.name_sl : cuisine.name_en;
  const description = language === "sl" ? cuisine.description_sl : cuisine.description_en;

  return (
    <Card className="card-hover bg-muted/30 p-6 text-center" data-testid={`cuisine-card-${cuisine.id}`}>
      {cuisine.image_url && (
        <img
          src={cuisine.image_url}
          alt={name}
          className="w-full h-32 object-cover rounded-lg mb-4"
        />
      )}
      <CardContent className="p-0">
        <h3 className="font-semibold mb-2">{name}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
