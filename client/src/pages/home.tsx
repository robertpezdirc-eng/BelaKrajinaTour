import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Menu, Facebook, Instagram, Twitter, Mail, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { LanguageSwitcher } from "@/components/language-switcher";
import { FilterBar } from "@/components/filter-bar";
import { InteractiveMap } from "@/components/interactive-map";
import { AttractionCard } from "@/components/attraction-card";
import { ActivityCard } from "@/components/activity-card";
import { CuisineCard } from "@/components/cuisine-card";
import { AccommodationCard } from "@/components/accommodation-card";
import { EventCalendar } from "@/components/event-calendar";
import { AiGuide } from "@/components/ai-guide";
import { SustainabilityPanel } from "@/components/sustainability-panel";
import { ReservationForm } from "@/components/reservation-form";
import { ModalGallery } from "@/components/modal-gallery";
import { ContactSos } from "@/components/contact-sos";
import { WeatherWidget } from "@/components/weather-widget";
import { SocialSharing } from "@/components/social-sharing";
import { VisitCounter } from "@/components/visit-counter";
import { useToast } from "@/hooks/use-toast";
import type { Attraction, Activity, Cuisine, Accommodation } from "@shared/schema";
import kolpaBackgroundImage from "@assets/generated_images/Kolpa_river_Slovenia_landscape_aaa31763.png";

export default function Home() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [email, setEmail] = useState("");
  const [showReservationForm, setShowReservationForm] = useState(false);

  const { data: attractions } = useQuery<Attraction[]>({
    queryKey: ["/api/attractions"],
  });

  const { data: activities } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  const { data: cuisines } = useQuery<Cuisine[]>({
    queryKey: ["/api/cuisine"],
  });

  const { data: accommodations } = useQuery<Accommodation[]>({
    queryKey: ["/api/accommodation"],
  });

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      toast({
        title: t("Napaka", "Error"),
        description: t("Vnesite iskalni pojem", "Please enter a search term"),
        variant: "destructive",
      });
      return;
    }
    // TODO: Implement search functionality
    toast({
      title: t("Iskanje", "Search"),
      description: t(`Iščete: ${searchQuery}`, `Searching for: ${searchQuery}`),
    });
  };

  const handleNewsletterSubscribe = async () => {
    if (!email.trim()) {
      toast({
        title: t("Napaka", "Error"),
        description: t("Vnesite email naslov", "Please enter an email address"),
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        toast({
          title: t("Uspešno!", "Success!"),
          description: t("Uspešno ste se naročili na novice", "Successfully subscribed to newsletter"),
        });
        setEmail("");
      } else {
        throw new Error("Subscription failed");
      }
    } catch (error) {
      toast({
        title: t("Napaka", "Error"),
        description: t("Naročilo ni uspelo", "Subscription failed"),
        variant: "destructive",
      });
    }
  };

  const handleSocialShare = (platform: string) => {
    const url = window.location.href;
    const text = t("Odkrijte Belo krajino", "Discover White Carniola");
    
    let shareUrl = "";
    switch (platform) {
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        break;
      case "instagram":
        toast({
          title: t("Instagram", "Instagram"),
          description: t("Odprite Instagram aplikacijo za deljenje", "Open Instagram app to share"),
        });
        return;
    }
    
    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400");
    }
  };

  const filterContent = (items: any[], category: string) => {
    if (activeFilter === "all") return items;
    return items?.filter(item => item.category === activeFilter || item.type === activeFilter) || [];
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">BK</span>
              </div>
              <h1 className="font-serif font-semibold text-xl text-foreground">
                {t("Bela krajina", "White Carniola")}
              </h1>
            </div>

            <nav className="hidden md:flex items-center space-x-6">
              <button
                onClick={() => scrollToSection("attractions")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-attractions"
              >
                {t("Znamenitosti", "Attractions")}
              </button>
              <button
                onClick={() => scrollToSection("activities")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-activities"
              >
                {t("Aktivnosti", "Activities")}
              </button>
              <button
                onClick={() => scrollToSection("cuisine")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-cuisine"
              >
                {t("Kulinarika", "Cuisine")}
              </button>
              <button
                onClick={() => scrollToSection("accommodation")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-accommodation"
              >
                {t("Prenočišča", "Stay")}
              </button>
              <Link 
                to="/locations"
                className="text-muted-foreground hover:text-foreground transition-colors font-medium"
                data-testid="nav-locations"
              >
                📍 {t("Vse lokacije", "All Locations")}
              </Link>
              <Link 
                to="/ai-gps"
                className="text-muted-foreground hover:text-foreground transition-colors font-medium"
                data-testid="nav-ai-gps"
              >
                🤖 {t("AI GPS", "AI GPS")}
              </Link>
              <button
                onClick={() => scrollToSection("events")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-events"
              >
                {t("Dogodki", "Events")}
              </button>
            </nav>

            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              <Button variant="ghost" size="sm" className="md:hidden" data-testid="mobile-menu">
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section 
        className="text-white py-20 relative overflow-hidden bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${kolpaBackgroundImage})` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-serif text-4xl md:text-6xl font-semibold mb-6">
              {t("Odkrijte Belo krajino", "Discover White Carniola")}
            </h2>
            <p className="text-xl md:text-2xl mb-8 text-white/90">
              {t(
                "Čudovita regija ob reki Kolpi z bogato kulturo in nedotaknjeno naravo",
                "Beautiful region along the Kolpa River with rich culture and pristine nature"
              )}
            </p>

            <Card className="bg-white/10 backdrop-blur-sm p-6 max-w-2xl mx-auto">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row gap-4">
                  <Input
                    type="text"
                    placeholder={t("Kaj vas zanima?", "What interests you?")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 bg-white text-foreground border-0 focus:ring-2 focus:ring-accent"
                    data-testid="hero-search-input"
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                  <Button
                    onClick={handleSearch}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground"
                    data-testid="hero-search-button"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    {t("Poišči", "Search")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-32 h-32 bg-white rounded-full"></div>
          <div className="absolute bottom-20 right-10 w-24 h-24 bg-white rounded-full"></div>
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white rounded-full"></div>
        </div>
      </section>

      {/* Filter Bar */}
      <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {/* Interactive Map with Weather Widget */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <InteractiveMap />
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-4 space-y-4">
                <VisitCounter />
                <WeatherWidget />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Attractions Section */}
      <section id="attractions" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold mb-4">
              {t("Naravne in kulturne znamenitosti", "Natural & Cultural Attractions")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filterContent(attractions || [], activeFilter).map((attraction) => (
              <AttractionCard key={attraction.id} attraction={attraction} />
            ))}
          </div>
        </div>
      </section>

      {/* Activities Section */}
      <section id="activities" className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold mb-4">
              {t("Aktivnosti v naravi", "Outdoor Activities")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filterContent(activities || [], activeFilter).map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        </div>
      </section>

      {/* Cuisine Section */}
      <section id="cuisine" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold mb-4">
              {t("Belokranjska kulinarika", "White Carniola Cuisine")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t(
                "Okušajte pristne lokalne specialitete in tradicionalne jedi",
                "Taste authentic local specialties and traditional dishes"
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cuisines?.map((cuisine) => (
              <CuisineCard key={cuisine.id} cuisine={cuisine} />
            ))}
          </div>
        </div>
      </section>

      {/* Accommodation Section */}
      <section id="accommodation" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold mb-4">
              {t("Prenočišča", "Accommodation")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filterContent(accommodations || [], activeFilter).map((accommodation) => (
              <div key={accommodation.id} className="relative">
                <AccommodationCard accommodation={accommodation} />
                <Button
                  className="absolute bottom-4 right-4 bg-primary hover:bg-primary/90"
                  size="sm"
                  onClick={() => setShowReservationForm(true)}
                  data-testid={`reserve-${accommodation.id}`}
                >
                  {t("Rezerviraj", "Reserve", "Reservieren")}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events Calendar */}
      <EventCalendar />

      {/* AI Guide */}
      <AiGuide />

      {/* Sustainability Panel */}
      <SustainabilityPanel />

      {/* Modal Gallery Button */}
      <ModalGallery />

      {/* Contact & SOS Information */}
      <ContactSos />

      {/* Reservation Form Modal */}
      {showReservationForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <ReservationForm onClose={() => setShowReservationForm(false)} />
          </div>
        </div>
      )}

      {/* Social Sharing */}
      <SocialSharing />

      {/* Newsletter Section */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl font-semibold mb-4">
              {t("Ostanite v stiku", "Stay Connected")}
            </h2>
            <p className="text-muted-foreground mb-8">
              {t(
                "Prejmite najnovejše novice o dogodkih in novostih v Beli krajini",
                "Get the latest news about events and updates from White Carniola"
              )}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                placeholder={t("Vaš email", "Your email")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
                data-testid="newsletter-email-input"
                onKeyPress={(e) => e.key === "Enter" && handleNewsletterSubscribe()}
              />
              <Button
                onClick={handleNewsletterSubscribe}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="newsletter-subscribe-button"
              >
                {t("Naročite se", "Subscribe")}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">BK</span>
                </div>
                <span className="font-serif font-semibold text-lg">
                  {t("Bela krajina", "White Carniola")}
                </span>
              </div>
              <p className="text-background/70 text-sm">
                {t(
                  "Odkrijte pristno lepoto jugovzhodne Slovenije",
                  "Discover the authentic beauty of southeastern Slovenia"
                )}
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t("Raziskujte", "Explore")}</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li>
                  <button
                    onClick={() => scrollToSection("attractions")}
                    className="hover:text-background transition-colors"
                  >
                    {t("Znamenitosti", "Attractions")}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("activities")}
                    className="hover:text-background transition-colors"
                  >
                    {t("Aktivnosti", "Activities")}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("events")}
                    className="hover:text-background transition-colors"
                  >
                    {t("Dogodki", "Events")}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t("Načrtovanje", "Planning")}</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li>
                  <button
                    onClick={() => scrollToSection("accommodation")}
                    className="hover:text-background transition-colors"
                  >
                    {t("Prenočišča", "Accommodation")}
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("cuisine")}
                    className="hover:text-background transition-colors"
                  >
                    {t("Kulinarika", "Cuisine")}
                  </button>
                </li>
                <li>
                  <button className="hover:text-background transition-colors">
                    {t("Nasveti za obisk", "Visit Tips")}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t("Kontakt", "Contact")}</h4>
              <div className="space-y-2 text-sm text-background/70">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>info@belakrajina.si</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>+386 7 306 1470</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-background/20 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <p className="text-background/70 text-sm mb-4 md:mb-0">
                {t(
                  "© 2024 Bela krajina Turizem. Vse pravice pridržane.",
                  "© 2024 White Carniola Tourism. All rights reserved."
                )}
              </p>
              <div className="flex space-x-6 text-sm">
                <button className="text-background/70 hover:text-background transition-colors">
                  {t("Pogoji uporabe", "Terms of Use")}
                </button>
                <button className="text-background/70 hover:text-background transition-colors">
                  {t("Zasebnost", "Privacy")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
