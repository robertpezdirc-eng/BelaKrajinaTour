import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf, Bus, ShoppingBag, Recycle, Droplets } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { SustainabilityTip } from "@shared/schema";

const iconMap = {
  bus: Bus,
  "shopping-bag": ShoppingBag,
  recycle: Recycle,
  droplets: Droplets,
};

export function SustainabilityPanel() {
  const { t, language } = useLanguage();

  const { data: tips } = useQuery<SustainabilityTip[]>({
    queryKey: ["/api/sustainability-tips"],
  });

  const getTitle = (tip: SustainabilityTip) => {
    if (language === "sl") return tip.title_sl;
    if (language === "de") return tip.title_de;
    return tip.title_en;
  };

  const getContent = (tip: SustainabilityTip) => {
    if (language === "sl") return tip.content_sl;
    if (language === "de") return tip.content_de;
    return tip.content_en;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "transport":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "local_support":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "waste":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "energy":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "transport":
        return t("Prevoz", "Transport", "Transport");
      case "local_support":
        return t("Lokalna podpora", "Local Support", "Lokale Unterstützung");
      case "waste":
        return t("Odpadki", "Waste", "Abfall");
      case "energy":
        return t("Energija", "Energy", "Energie");
      default:
        return category;
    }
  };

  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl font-semibold mb-4 flex items-center justify-center gap-3">
            <Leaf className="w-8 h-8 text-primary" />
            {t("Trajnostni turizem", "Sustainable Tourism", "Nachhaltiger Tourismus")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t(
              "Pomagajte ohraniti lepoto Bele krajine za prihodnje generacije",
              "Help preserve the beauty of White Carniola for future generations",
              "Helfen Sie mit, die Schönheit von Weißkrain für zukünftige Generationen zu bewahren"
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tips?.map((tip) => {
            const IconComponent = tip.icon && iconMap[tip.icon as keyof typeof iconMap] ? iconMap[tip.icon as keyof typeof iconMap] : Leaf;
            
            return (
              <Card key={tip.id} className="card-hover h-full" data-testid={`sustainability-tip-${tip.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <IconComponent className="w-6 h-6 text-primary" />
                    <Badge className={getCategoryColor(tip.category)}>
                      {getCategoryLabel(tip.category)}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{getTitle(tip)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {getContent(tip)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 bg-card rounded-xl p-8 text-center">
          <h3 className="font-serif text-2xl font-semibold mb-4">
            {t("Postanite eko-vodnik", "Become an Eco-Guide", "Werden Sie Öko-Guide")}
          </h3>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            {t(
              "Delite svoja trajnostna prizadevanja in navdihnite druge obiskovalce k odgovornemu turizmu",
              "Share your sustainability efforts and inspire other visitors to practice responsible tourism",
              "Teilen Sie Ihre Nachhaltigkeitsbemühungen und inspirieren Sie andere Besucher zu verantwortungsvollem Tourismus"
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Badge variant="outline" className="px-4 py-2">
              {t("🌱 Lokalni izdelki", "🌱 Local Products", "🌱 Lokale Produkte")}
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              {t("🚲 Kolesarjenje", "🚲 Cycling", "🚲 Radfahren")}
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              {t("💧 Varčevanje z vodo", "💧 Water Conservation", "💧 Wassersparen")}
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              {t("♻️ Recikliranje", "♻️ Recycling", "♻️ Recycling")}
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
}