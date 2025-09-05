import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MapPin, Clock, AlertTriangle, Info } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function ContactSos() {
  const { t } = useLanguage();

  const emergencyContacts = [
    {
      id: "general-emergency",
      number: "112",
      title_sl: "Splošna pomoč",
      title_en: "General Emergency", 
      title_de: "Allgemeine Hilfe",
      description_sl: "Gasilci, reševalci, zdravstvena pomoč",
      description_en: "Fire, ambulance, medical emergency",
      description_de: "Feuerwehr, Rettung, Medizinische Hilfe",
      icon: AlertTriangle,
      urgent: true
    },
    {
      id: "police",
      number: "113",
      title_sl: "Policija",
      title_en: "Police",
      title_de: "Polizei", 
      description_sl: "Policijska pomoč in prijave",
      description_en: "Police assistance and reports",
      description_de: "Polizeihilfe und Anzeigen",
      icon: AlertTriangle,
      urgent: true
    },
    {
      id: "hospital",
      number: "+386 7 391 7000",
      title_sl: "Splošna bolnišnica Novo mesto",
      title_en: "General Hospital Novo mesto",
      title_de: "Allgemeines Krankenhaus Novo mesto",
      description_sl: "Najbližja bolnišnica (30 min)",
      description_en: "Nearest hospital (30 min)",
      description_de: "Nächstes Krankenhaus (30 min)",
      icon: Phone,
      urgent: false
    },
    {
      id: "tourist-info",
      number: "+386 7 363 5470",
      title_sl: "Turistični info center Metlika",
      title_en: "Tourist Info Center Metlika",
      title_de: "Touristeninformation Metlika",
      description_sl: "Informacije o aktivnostih in nastanitvah",
      description_en: "Information about activities and accommodation",
      description_de: "Informationen über Aktivitäten und Unterkünfte",
      icon: Info,
      urgent: false
    }
  ];

  const touristOffices = [
    {
      id: "metlika-office",
      name_sl: "TIC Metlika",
      name_en: "TIC Metlika", 
      name_de: "TIC Metlika",
      address_sl: "Trg svobode 4, 8330 Metlika",
      address_en: "Trg svobode 4, 8330 Metlika",
      address_de: "Trg svobode 4, 8330 Metlika",
      hours_sl: "Pon-Pet: 8:00-16:00, Sob: 9:00-12:00",
      hours_en: "Mon-Fri: 8:00-16:00, Sat: 9:00-12:00", 
      hours_de: "Mo-Fr: 8:00-16:00, Sa: 9:00-12:00",
      phone: "+386 7 363 5470"
    },
    {
      id: "crnomelj-office",
      name_sl: "TIC Črnomelj",
      name_en: "TIC Črnomelj",
      name_de: "TIC Črnomelj", 
      address_sl: "Kolodvorska cesta 3, 8340 Črnomelj",
      address_en: "Kolodvorska cesta 3, 8340 Črnomelj",
      address_de: "Kolodvorska cesta 3, 8340 Črnomelj",
      hours_sl: "Pon-Pet: 8:00-15:00",
      hours_en: "Mon-Fri: 8:00-15:00",
      hours_de: "Mo-Fr: 8:00-15:00",
      phone: "+386 7 306 1470"
    }
  ];

  const getTitle = (contact: any, field: string) => {
    if (field === "title") {
      return t(contact.title_sl, contact.title_en, contact.title_de);
    }
    if (field === "description") {
      return t(contact.description_sl, contact.description_en, contact.description_de);
    }
    if (field === "name") {
      return t(contact.name_sl, contact.name_en, contact.name_de);
    }
    if (field === "address") {
      return t(contact.address_sl, contact.address_en, contact.address_de);
    }
    if (field === "hours") {
      return t(contact.hours_sl, contact.hours_en, contact.hours_de);
    }
    return "";
  };

  const handleCall = (number: string) => {
    window.open(`tel:${number}`, '_self');
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl font-semibold mb-4 flex items-center justify-center gap-3">
            <Phone className="w-8 h-8 text-primary" />
            {t("Kontakt in nujne službe", "Contact & Emergency Services", "Kontakt & Notdienste")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t(
              "Pomembne telefonske številke in turistične informacije",
              "Important phone numbers and tourist information",
              "Wichtige Telefonnummern und Touristeninformationen"
            )}
          </p>
        </div>

        {/* Emergency Contacts */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            {t("Nujne službe", "Emergency Services", "Notdienste")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {emergencyContacts.map((contact) => {
              const IconComponent = contact.icon;
              return (
                <Card 
                  key={contact.id} 
                  className={`card-hover ${contact.urgent ? 'border-red-200 bg-red-50 dark:bg-red-950/20' : ''}`}
                  data-testid={`emergency-contact-${contact.id}`}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <IconComponent className={`w-6 h-6 ${contact.urgent ? 'text-red-500' : 'text-primary'}`} />
                        <span>{getTitle(contact, "title")}</span>
                      </div>
                      <span className={`text-xl font-bold ${contact.urgent ? 'text-red-600' : 'text-primary'}`}>
                        {contact.number}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">
                      {getTitle(contact, "description")}
                    </p>
                    <Button 
                      onClick={() => handleCall(contact.number)}
                      className={contact.urgent ? 'bg-red-600 hover:bg-red-700' : ''}
                      data-testid={`call-${contact.id}`}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      {t("Pokliči", "Call", "Anrufen")}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Tourist Information Centers */}
        <div>
          <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <Info className="w-6 h-6 text-primary" />
            {t("Turistične informacije", "Tourist Information", "Touristeninformation")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {touristOffices.map((office) => (
              <Card key={office.id} className="card-hover" data-testid={`tourist-office-${office.id}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-primary" />
                    {getTitle(office, "name")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                    <span className="text-sm">{getTitle(office, "address")}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground mt-1" />
                    <span className="text-sm">{getTitle(office, "hours")}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground mt-1" />
                    <span className="text-sm">{office.phone}</span>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleCall(office.phone)}
                    data-testid={`call-office-${office.id}`}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    {t("Pokliči", "Call", "Anrufen")}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Additional Safety Tips */}
        <div className="mt-12 bg-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            {t("Varnostni nasveti", "Safety Tips", "Sicherheitstipps")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div>
              <h4 className="font-medium text-foreground mb-2">
                {t("V naravi", "In Nature", "In der Natur")}
              </h4>
              <ul className="space-y-1">
                <li>• {t("Vedno obvestite nekoga o svoji poti", "Always inform someone about your route", "Informieren Sie immer jemanden über Ihre Route")}</li>
                <li>• {t("Prinesite dovolj vode in hrane", "Bring enough water and food", "Bringen Sie genug Wasser und Essen mit")}</li>
                <li>• {t("Preverite vremenske razmere", "Check weather conditions", "Prüfen Sie die Wetterbedingungen")}</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-2">
                {t("Na vodi", "On Water", "Auf dem Wasser")}
              </h4>
              <ul className="space-y-1">
                <li>• {t("Vedno nosite rešilni jopič", "Always wear a life jacket", "Tragen Sie immer eine Schwimmweste")}</li>
                <li>• {t("Ne plujte sami", "Don't swim alone", "Schwimmen Sie nicht allein")}</li>
                <li>• {t("Upoštevajte trenutne razmere", "Respect current conditions", "Respektieren Sie die aktuellen Bedingungen")}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}