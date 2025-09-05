import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { AIGPSGuide } from "@/components/ai-gps-guide";
import { useLanguage } from "@/hooks/use-language";

export default function AIGPSPage() {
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
                  <span className="text-primary-foreground font-bold text-sm">🤖</span>
                </div>
                <h1 className="font-serif font-semibold text-xl text-foreground">
                  {t("AI GPS Vodič", "AI GPS Guide")}
                </h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-b from-primary/10 to-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-4xl font-semibold mb-4">
            🧭 {t("Pametni GPS turistični vodič", "Smart GPS Tourist Guide")}
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            {t(
              "Napredni AI vodič z GPS sledenjem, ki vam avtomatsko pripoveduje o zanimivostih med vožnjo. Uporabljajte glasovne ukaze in odkrivajte Belo krajino na povsem nov način.",
              "Advanced AI guide with GPS tracking that automatically narrates about attractions during your journey. Use voice commands and explore White Carniola in a completely new way."
            )}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
            <div className="bg-card p-6 rounded-lg">
              <div className="text-3xl mb-3">📍</div>
              <h3 className="font-semibold mb-2">GPS Sledenje</h3>
              <p className="text-sm text-muted-foreground">
                Avtomatsko zaznavanje pozicije in pripovedovanje ob približevanju lokacijam
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg">
              <div className="text-3xl mb-3">🎤</div>
              <h3 className="font-semibold mb-2">Glasovni vmesnik</h3>
              <p className="text-sm text-muted-foreground">
                Postavljajte vprašanja z glasom v slovenščini in prejmete govorne odgovore
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg">
              <div className="text-3xl mb-3">🚗</div>
              <h3 className="font-semibold mb-2">Trimodalni transport</h3>
              <p className="text-sm text-muted-foreground">
                Časi potovanja peš, s kolesom in z avtom za vsako lokacijo
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main AI GPS Guide Component */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <AIGPSGuide />
        </div>
      </section>

      {/* Instructions */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h3 className="font-serif text-2xl font-semibold mb-6 text-center">
              📋 {t("Navodila za uporabo", "Usage Instructions")}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="font-semibold text-lg flex items-center gap-2">
                  🎯 {t("Začetek", "Getting Started")}
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>Kliknite "Vklopi GPS" za aktivacijo sledenja</li>
                  <li>Dovolite aplikaciji dostop do vaše lokacije</li>
                  <li>AI bo avtomatsko pripovedoval o bližnjih lokacijah</li>
                  <li>Uporabite glasovni vnos za postavljanje vprašanj</li>
                </ol>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-lg flex items-center gap-2">
                  💡 {t("Primeri ukazov", "Command Examples")}
                </h4>
                <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                  <li>"Metliški grad" - informacije o gradu</li>
                  <li>"Najbližja restavracija" - iskanje kulinarike</li>
                  <li>"Kam na kamp" - prenočišča v naravi</li>
                  <li>"Aktivnosti avantura" - adrenalinskih športov</li>
                  <li>"Lokalna kulinarika" - tradicionalna hrana</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-8 p-6 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                ⚠️ {t("Pomembno", "Important")}
              </h4>
              <p className="text-sm text-muted-foreground">
                {t(
                  "Za najbolјшо izkušnjo uporabljajte slušalke ali bluetooth zvočnik v avtomobilu. GPS funkcionalnost deluje najbolje na prostem z dobrim signalom.",
                  "For the best experience, use headphones or a Bluetooth speaker in your car. GPS functionality works best outdoors with good signal."
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}