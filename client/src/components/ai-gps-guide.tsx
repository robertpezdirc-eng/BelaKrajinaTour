import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navigation, Mic, Volume2, MapPin, Car, Bike, PersonStanding } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";

interface Location {
  ime: string;
  tip: string;
  opis: string;
  naslov: string;
  telefon?: string;
  gps: { lat: number; lng: number };
  cas_potovanja: { hoda: string; kolo: string; avto: string };
  znamenitosti: string;
  parkirisce: boolean;
  prenocisce: boolean;
  cenik: string;
}

interface Position {
  lat: number;
  lng: number;
}

export function AIGPSGuide() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  
  // Core states
  const [ukaz, setUkaz] = useState("");
  const [odgovor, setOdgovor] = useState("");
  const [trenutnaPozicija, setTrenutnaPozicija] = useState<Position | null>(null);
  const [lokacije, setLokacije] = useState<Location[]>([]);
  const [najblizjaLokacija, setNajblizjaLokacija] = useState<Location | null>(null);
  const [razdaljaDoNajblizsje, setRazdaljaDoNajblizsje] = useState<number>(0);
  
  // Voice & GPS states
  const [glasovniVmesnik, setGlasovniVmesnik] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [gpsAktiven, setGpsAktiven] = useState(false);
  const [avtomatskoPripovedovanje, setAvtomatskoPripovedovanje] = useState(true);
  
  // Anti-spam tracking
  const zadnjePripovedovano = useRef<Map<string, number>>(new Map());
  
  // Load locations data
  useEffect(() => {
    fetch('/data/bela-krajina-lokacije.json')
      .then(res => res.json())
      .then(data => setLokacije(data))
      .catch(err => console.error('Napaka pri nalaganju lokacij:', err));
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = 
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.lang = "sl-SI";
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      
      recognition.onresult = (event: any) => {
        const zadnji = event.results.length - 1;
        const text = event.results[zadnji][0].transcript;
        setUkaz(text);
        obdelajUkaz(text);
      };

      recognition.onerror = (error: any) => {
        console.error('Speech recognition error:', error);
        setIsListening(false);
      };

      setGlasovniVmesnik(recognition);
    }
  }, []);

  // GPS tracking
  useEffect(() => {
    if (!gpsAktiven) return;

    const watchId = navigator.geolocation?.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const novaPozicija = { lat: latitude, lng: longitude };
        
        setTrenutnaPozicija(novaPozicija);
        
        // Calculate closest location
        if (lokacije.length > 0) {
          let najblizja = lokacije[0];
          let najkrajsaRazdalja = razdalja(novaPozicija.lat, novaPozicija.lng, najblizja.gps.lat, najblizja.gps.lng);
          
          lokacije.forEach(lok => {
            const dist = razdalja(novaPozicija.lat, novaPozicija.lng, lok.gps.lat, lok.gps.lng);
            if (dist < najkrajsaRazdalja) {
              najkrajsaRazdalja = dist;
              najblizja = lok;
            }
          });
          
          setNajblizjaLokacija(najblizja);
          setRazdaljaDoNajblizsje(najkrajsaRazdalja);
          
          // Auto-narration when approaching locations
          if (avtomatskoPripovedovanje) {
            pripovedujZanimivosti(novaPozicija);
          }
        }
      },
      (error) => {
        console.error('GPS error:', error);
        toast({
          title: "GPS napaka",
          description: "Ni mogoče dostopati do GPS podatkov",
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000
      }
    );

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation?.clearWatch(watchId);
      }
    };
  }, [gpsAktiven, lokacije, avtomatskoPripovedovanje]);

  const pripovedujZanimivosti = (pozicija: Position) => {
    const sedaj = Date.now();
    
    lokacije.forEach(lok => {
      const razd = razdalja(pozicija.lat, pozicija.lng, lok.gps.lat, lok.gps.lng);
      
      // Trigger within 200m radius
      if (razd < 0.2) {
        const zadnjic = zadnjePripovedovano.current.get(lok.ime) || 0;
        
        // Anti-spam: only narrate if not narrated in last 10 minutes
        if (sedaj - zadnjic > 600000) {
          const text = `Sedaj ste blizu ${lok.ime}. ${lok.opis}. ${lok.znamenitosti}. Čas potovanja peš: ${lok.cas_potovanja.hoda}.`;
          govor(text);
          zadnjePripovedovano.current.set(lok.ime, sedaj);
          
          // Update response display
          setOdgovor(`📍 Avtomatsko pripovedovanje:\n\n${text}`);
        }
      }
    });
  };

  const razdalja = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + 
              Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * 
              Math.sin(dLng/2)**2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const obdelajUkaz = (text: string) => {
    const lowerText = text.toLowerCase();
    
    // Search through locations
    const najdene = lokacije.filter(lok =>
      lok.ime.toLowerCase().includes(lowerText) ||
      lok.tip.toLowerCase().includes(lowerText) ||
      lok.opis.toLowerCase().includes(lowerText) ||
      lok.znamenitosti.toLowerCase().includes(lowerText)
    );

    if (najdene.length === 0) {
      const odgovorTekst = "Žal, za to ni podatkov. Poskusite z imenom lokacije, tipom ali ključno besedo.";
      setOdgovor(odgovorTekst);
      govor(odgovorTekst);
      return;
    }

    const lok = najdene[0];
    const odgovorTekst = formatLokacijskiOdgovor(lok);
    setOdgovor(odgovorTekst);
    govor(odgovorTekst);
  };

  const formatLokacijskiOdgovor = (lok: Location): string => {
    const distanceInfo = trenutnaPozicija 
      ? `Razdalja: ${razdalja(trenutnaPozicija.lat, trenutnaPozicija.lng, lok.gps.lat, lok.gps.lng).toFixed(1)} km\n`
      : "";
      
    return `🏛️ ${lok.ime} (${lok.tip})

📝 ${lok.opis}

📍 ${lok.naslov}
${lok.telefon ? `📞 ${lok.telefon}\n` : ""}
${distanceInfo}
⏱️ Čas potovanja:
🚶 ${lok.cas_potovanja.hoda} | 🚲 ${lok.cas_potovanja.kolo} | 🚗 ${lok.cas_potovanja.avto}

🎯 Znamenitosti: ${lok.znamenitosti}
🚗 Parkirišče: ${lok.parkirisce ? "✅ Da" : "❌ Ne"}
🏨 Prenočišče: ${lok.prenocisce ? "✅ Da" : "❌ Ne"}
💰 ${lok.cenik}`;
  };

  const govor = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop previous speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "sl-SI";
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const zacetekGovora = () => {
    if (glasovniVmesnik && !isListening) {
      glasovniVmesnik.start();
    }
  };

  const ustaviGovor = () => {
    if (glasovniVmesnik && isListening) {
      glasovniVmesnik.stop();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const toggleGPS = () => {
    setGpsAktiven(!gpsAktiven);
    if (!gpsAktiven) {
      toast({
        title: "GPS aktiviran",
        description: "Avtomatsko pripovedovanje lokacij je omogočeno",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Navigation className="w-6 h-6 text-primary" />
            AI GPS Turistični Vodič - Bela krajina
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Control buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={zacetekGovora}
              disabled={isListening}
              variant={isListening ? "default" : "outline"}
              className="flex items-center gap-2"
            >
              <Mic className="w-4 h-4" />
              {isListening ? "Poslušam..." : "🎤 Začni govor"}
            </Button>
            
            <Button
              onClick={ustaviGovor}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Volume2 className="w-4 h-4" />
              ✋ Ustavi
            </Button>
            
            <Button
              onClick={toggleGPS}
              variant={gpsAktiven ? "default" : "outline"}
              className="flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              {gpsAktiven ? "GPS aktiviran" : "Vklopi GPS"}
            </Button>
          </div>

          {/* Current status */}
          {trenutnaPozicija && (
            <div className="bg-muted/30 rounded-lg p-4">
              <h3 className="font-semibold mb-2">📍 Trenutna pozicija</h3>
              <p className="text-sm text-muted-foreground">
                GPS: {trenutnaPozicija.lat.toFixed(5)}, {trenutnaPozicija.lng.toFixed(5)}
              </p>
              {najblizjaLokacija && (
                <p className="text-sm mt-2">
                  <strong>Najbližja lokacija:</strong> {najblizjaLokacija.ime} 
                  ({razdaljaDoNajblizsje.toFixed(1)} km)
                </p>
              )}
            </div>
          )}

          {/* Voice command display */}
          {ukaz && (
            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3">
              <p className="text-sm"><strong>Vaš ukaz:</strong> "{ukaz}"</p>
            </div>
          )}

          {/* AI Response */}
          {odgovor && (
            <Card className="bg-green-50 dark:bg-green-950/30">
              <CardContent className="pt-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  AI Odgovor:
                </h3>
                <pre className="whitespace-pre-wrap text-sm font-mono">
                  {odgovor}
                </pre>
              </CardContent>
            </Card>
          )}

          {/* Quick suggestions */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">💡 Poskusite vprašati:</p>
            <div className="flex flex-wrap gap-2">
              {[
                "Metliški grad",
                "najbližja restavracija", 
                "kam na kamp",
                "aktivnosti avantura",
                "lokalna kulinarika"
              ].map((suggestion, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                  onClick={() => obdelajUkaz(suggestion)}
                >
                  {suggestion}
                </Badge>
              ))}
            </div>
          </div>

          {/* Transportation modes legend */}
          <div className="bg-muted/20 rounded-lg p-3">
            <p className="text-sm font-semibold mb-2">🚦 Načini transporta:</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <PersonStanding className="w-4 h-4" /> Hoja
              </span>
              <span className="flex items-center gap-1">
                <Bike className="w-4 h-4" /> Kolo
              </span>
              <span className="flex items-center gap-1">
                <Car className="w-4 h-4" /> Avto
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}