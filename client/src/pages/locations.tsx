import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Map } from "lucide-react";
import { LocationList } from "@/components/location-list";
import { useLanguage } from "@/hooks/use-language";

export default function LocationsPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/">
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Nazaj
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">📍</span>
                </div>
                <h1 className="font-serif font-semibold text-xl text-foreground">
                  {t("Vse lokacije", "All Locations")}
                </h1>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Map className="w-4 h-4" />
                  Zemljevid
                </Button>
              </Link>
              <Link to="/ai-gps">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  🤖 AI GPS
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-b from-green-50 dark:from-green-950/30 to-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-4xl font-semibold mb-4">
            🗺️ {t("Raziskujte Belo krajino", "Explore White Carniola")}
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            {t(
              "Odkrijte vseh 18 skrbno izbranih lokacij z natančnimi informacijami o prometu, parkiranju, cenah in znamenitostih. Filtrirajte po kategorijah in načrtujte svoj obisk.",
              "Discover all 18 carefully selected locations with precise information about transport, parking, prices and attractions. Filter by categories and plan your visit."
            )}
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-3xl mx-auto mb-8">
            <div className="bg-card p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🌿</div>
              <div className="text-sm font-medium">Narava</div>
            </div>
            <div className="bg-card p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🏛️</div>
              <div className="text-sm font-medium">Kultura</div>
            </div>
            <div className="bg-card p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">⚡</div>
              <div className="text-sm font-medium">Avantura</div>
            </div>
            <div className="bg-card p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🍽️</div>
              <div className="text-sm font-medium">Kulinarika</div>
            </div>
            <div className="bg-card p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🏨</div>
              <div className="text-sm font-medium">Prenočišča</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Location List Component */}
      <LocationList />

      {/* Quick Navigation */}
      <section className="py-12 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="font-serif text-2xl font-semibold mb-6">
              🧭 {t("Nadaljnja raziskovanja", "Further Exploration")}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link to="/">
                <div className="bg-background p-6 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                  <div className="text-4xl mb-3">🗺️</div>
                  <h4 className="font-semibold text-lg mb-2">Interaktivni zemljevid</h4>
                  <p className="text-sm text-muted-foreground">
                    Oglejte si lokacije na zemljevidu z navigacijo in markerji
                  </p>
                </div>
              </Link>
              
              <Link to="/ai-gps">
                <div className="bg-background p-6 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                  <div className="text-4xl mb-3">🤖</div>
                  <h4 className="font-semibold text-lg mb-2">AI GPS vodič</h4>
                  <p className="text-sm text-muted-foreground">
                    Pametni vodič z glasovnimi ukazi in GPS pripovedovanjem
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}