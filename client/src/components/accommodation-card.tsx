import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { Accommodation } from "@shared/schema";

interface AccommodationCardProps {
  accommodation: Accommodation;
}

export function AccommodationCard({ accommodation }: AccommodationCardProps) {
  const { t, language } = useLanguage();

  const name = language === "sl" ? accommodation.name_sl : accommodation.name_en;
  const description = language === "sl" ? accommodation.description_sl : accommodation.description_en;

  return (
    <Card className="card-hover overflow-hidden" data-testid={`accommodation-card-${accommodation.id}`}>
      {accommodation.image_url && (
        <img
          src={accommodation.image_url}
          alt={name}
          className="w-full h-48 object-cover"
        />
      )}
      <CardContent className="p-6">
        <h3 className="font-semibold text-xl mb-2">{name}</h3>
        <p className="text-muted-foreground mb-4">{description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <span className="text-accent font-semibold">€{accommodation.price_per_night}</span>
            <span className="text-muted-foreground text-sm">{t("/noč", "/night")}</span>
          </div>
          {accommodation.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-accent fill-current" />
              <span className="text-sm text-muted-foreground">{accommodation.rating}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
