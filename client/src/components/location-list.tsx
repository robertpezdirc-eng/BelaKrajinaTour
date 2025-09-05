import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Phone, 
  Clock, 
  Car, 
  Bike, 
  PersonStanding, 
  ParkingCircle, 
  Bed, 
  Search,
  Filter
} from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface Location {
  ime: string;
  tip: string;
  opis: string;
  naslov: string;
  telefon?: string;
  gps: { lat: number; lng: number };
  ikona?: string;
  cas_potovanja: { hoda: string; kolo: string; avto: string };
  znamenitosti: string;
  parkirisce: boolean;
  prenocisce: boolean;
  cenik: string;
}

const KATEGORIJE = [
  { id: 'vse', naziv: 'Vse lokacije', color: 'default' },
  { id: 'narava', naziv: 'Narava', color: 'green' },
  { id: 'kultura', naziv: 'Kultura', color: 'blue' },
  { id: 'avantura', naziv: 'Avantura', color: 'orange' },
  { id: 'kulinarika', naziv: 'Kulinarika', color: 'red' },
  { id: 'prenočišče', naziv: 'Prenočišča', color: 'purple' }
];

const getCategoryColor = (tip: string) => {
  const categoryMap: { [key: string]: string } = {
    'narava': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'kultura': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'avantura': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    'kulinarika': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    'prenočišče': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
  };
  return categoryMap[tip] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
};

const getTypeIcon = (tip: string) => {
  const iconMap: { [key: string]: string } = {
    'narava': '🌿',
    'kultura': '🏛️',
    'avantura': '⚡',
    'kulinarika': '🍽️',
    'prenočišče': '🏨'
  };
  return iconMap[tip] || '📍';
};

export function LocationList() {
  const { t, language } = useLanguage();
  const [lokacije, setLokacije] = useState<Location[]>([]);
  const [filtrovane, setFiltrovane] = useState<Location[]>([]);
  const [aktivniFilter, setAktivniFilter] = useState('vse');
  const [iskernik, setIskernik] = useState("");
  const [prikazFiltrov, setPrikazFiltrov] = useState(false);

  // Load locations from JSON
  useEffect(() => {
    fetch('/data/bela-krajina-lokacije.json')
      .then(res => res.json())
      .then(data => {
        setLokacije(data);
        setFiltrovane(data);
      })
      .catch(err => console.error('Napaka pri nalaganju:', err));
  }, []);

  // Apply filters
  useEffect(() => {
    let rezultat = [...lokacije];

    // Filter by category
    if (aktivniFilter !== 'vse') {
      rezultat = rezultat.filter(lok => lok.tip === aktivniFilter);
    }

    // Filter by search
    if (iskernik.trim()) {
      const iskanje = iskernik.toLowerCase();
      rezultat = rezultat.filter(lok =>
        lok.ime.toLowerCase().includes(iskanje) ||
        lok.opis.toLowerCase().includes(iskanje) ||
        lok.naslov.toLowerCase().includes(iskanje) ||
        lok.znamenitosti.toLowerCase().includes(iskanje)
      );
    }

    setFiltrovane(rezultat);
  }, [lokacije, aktivniFilter, iskernik]);

  const handleFilterClick = (kategorijaId: string) => {
    setAktivniFilter(kategorijaId);
  };

  const LocationCard = ({ lokacija }: { lokacija: Location }) => (
    <Card className="h-full hover:shadow-lg transition-shadow duration-300 bg-card border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg leading-tight flex items-center gap-2">
            <span className="text-xl">{getTypeIcon(lokacija.tip)}</span>
            {lokacija.ime}
          </CardTitle>
          <Badge className={getCategoryColor(lokacija.tip)}>
            {lokacija.tip}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0 space-y-3">
        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {lokacija.opis}
        </p>

        {/* Address & Phone */}
        <div className="space-y-2">
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
            <span className="text-foreground">{lokacija.naslov}</span>
          </div>
          {lokacija.telefon && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-foreground">{lokacija.telefon}</span>
            </div>
          )}
        </div>

        {/* Travel times */}
        <div className="bg-muted/30 rounded-lg p-3">
          <div className="flex items-center gap-1 mb-2 text-sm font-medium">
            <Clock className="w-4 h-4 text-primary" />
            Čas potovanja:
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1 bg-background rounded px-2 py-1">
              <PersonStanding className="w-3 h-3" />
              {lokacija.cas_potovanja.hoda}
            </div>
            <div className="flex items-center gap-1 bg-background rounded px-2 py-1">
              <Bike className="w-3 h-3" />
              {lokacija.cas_potovanja.kolo}
            </div>
            <div className="flex items-center gap-1 bg-background rounded px-2 py-1">
              <Car className="w-3 h-3" />
              {lokacija.cas_potovanja.avto}
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="flex gap-2">
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
            lokacija.parkirisce 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}>
            <ParkingCircle className="w-3 h-3" />
            {lokacija.parkirisce ? 'Parkirišče' : 'Ni parkirišča'}
          </div>
          {lokacija.prenocisce && (
            <div className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              <Bed className="w-3 h-3" />
              Prenočišče
            </div>
          )}
        </div>

        {/* Znamenitosti */}
        <div className="text-xs text-muted-foreground">
          <strong>Zanimivosti:</strong> {lokacija.znamenitosti}
        </div>

        {/* Pricing */}
        <div className="bg-primary/10 rounded p-2 text-sm">
          <strong>💰 Cenik:</strong> {lokacija.cenik}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <section className="py-8 bg-background">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl font-semibold mb-4">
            📍 Lokacije Bele krajine
          </h2>
          <p className="text-muted-foreground mb-6">
            Odkrijte {lokacije.length} skrbno izbranih lokacij z natančnimi informacijami
          </p>
        </div>

        {/* Search and Filter Controls */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Išči po imenu, opisu, naslovu..."
                value={iskernik}
                onChange={(e) => setIskernik(e.target.value)}
                className="pl-10"
                data-testid="location-search-input"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setPrikazFiltrov(!prikazFiltrov)}
              className="flex items-center gap-2"
              data-testid="toggle-filters-button"
            >
              <Filter className="w-4 h-4" />
              Filtri ({filtrovane.length})
            </Button>
          </div>

          {/* Category Filters */}
          {prikazFiltrov && (
            <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-lg">
              {KATEGORIJE.map(kategorija => (
                <Button
                  key={kategorija.id}
                  variant={aktivniFilter === kategorija.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleFilterClick(kategorija.id)}
                  className="text-xs"
                  data-testid={`filter-${kategorija.id}`}
                >
                  {kategorija.naziv}
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Results Info */}
        <div className="mb-6 text-sm text-muted-foreground">
          {aktivniFilter !== 'vse' && (
            <p>Filtriranih {filtrovane.length} lokacij v kategoriji <strong>{aktivniFilter}</strong></p>
          )}
          {iskernik && (
            <p>Najdenih {filtrovane.length} rezultatov za "<strong>{iskernik}</strong>"</p>
          )}
        </div>

        {/* Location Grid */}
        {filtrovane.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtrovane.map((lokacija, index) => (
              <LocationCard 
                key={`${lokacija.ime}-${index}`} 
                lokacija={lokacija} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">Ni rezultatov</h3>
            <p className="text-muted-foreground">
              Poskusite z drugačnimi ključnimi besedami ali filtri
            </p>
          </div>
        )}
      </div>
    </section>
  );
}