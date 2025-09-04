import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Mic, Send } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";

interface AiResponse {
  response: string;
  language: string;
  suggestions: string[];
}

export function AiGuide() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<AiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAiQuery = async (userQuery?: string) => {
    const searchQuery = userQuery || query;
    if (!searchQuery.trim()) {
      toast({
        title: t("Napaka", "Error", "Fehler"),
        description: t("Vnesite vprašanje", "Please enter a question", "Bitte geben Sie eine Frage ein"),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetch("/api/ai-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          query: searchQuery, 
          language,
          location: null // Could add geolocation here
        }),
      });

      if (result.ok) {
        const aiResponse = await result.json();
        setResponse(aiResponse);
        if (!userQuery) setQuery(""); // Only clear if it was manual input
      } else {
        throw new Error("AI request failed");
      }
    } catch (error) {
      toast({
        title: t("Napaka", "Error", "Fehler"),
        description: t("AI vodič ni na voljo", "AI guide unavailable", "KI-Führer nicht verfügbar"),
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const handleVoiceInput = () => {
    toast({
      title: t("Glasovni vnos", "Voice Input", "Spracheingabe"),
      description: t("Funkcija kmalu na voljo", "Feature coming soon", "Funktion kommt bald"),
    });
  };

  return (
    <section className="py-16 bg-card">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="font-serif text-3xl font-semibold mb-4 flex items-center justify-center gap-3">
              <Bot className="w-8 h-8 text-primary" />
              {t("AI Turistični Vodič", "AI Tourist Guide", "KI-Touristenführer")}
            </h2>
            <p className="text-muted-foreground">
              {t(
                "Vprašajte me karkoli o Beli krajini in pomagal vam bom najti odgovore",
                "Ask me anything about White Carniola and I'll help you find answers",
                "Fragen Sie mich alles über Weißkrain und ich helfe Ihnen, Antworten zu finden"
              )}
            </p>
          </div>

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex gap-4 mb-4">
                <Input
                  type="text"
                  placeholder={t("Kaj vas zanima o Beli krajini?", "What would you like to know about White Carniola?", "Was möchten Sie über Weißkrain wissen?")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1"
                  data-testid="ai-guide-input"
                  onKeyPress={(e) => e.key === "Enter" && handleAiQuery()}
                />
                <Button
                  onClick={() => handleAiQuery()}
                  disabled={isLoading}
                  data-testid="ai-guide-submit"
                >
                  <Send className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={handleVoiceInput}
                  data-testid="ai-guide-voice"
                >
                  <Mic className="w-4 h-4" />
                </Button>
              </div>

              {response && (
                <div className="bg-muted/30 rounded-lg p-4 mb-4">
                  <p className="text-foreground">{response.response}</p>
                </div>
              )}

              {response?.suggestions && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {t("Predlagana vprašanja:", "Suggested questions:", "Vorgeschlagene Fragen:")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {response.suggestions.map((suggestion, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                        onClick={() => handleAiQuery(suggestion)}
                        data-testid={`ai-suggestion-${index}`}
                      >
                        {suggestion}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="card-hover cursor-pointer" onClick={() => handleAiQuery(t("Kjer je najbližji WC?", "Where is the nearest restroom?", "Wo ist die nächste Toilette?"))}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{t("Najbližje storitve", "Nearest Services", "Nächste Dienste")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t("WC, parkirišča, bencinski servis", "Restrooms, parking, gas stations", "Toiletten, Parkplätze, Tankstellen")}
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover cursor-pointer" onClick={() => handleAiQuery(t("Katere aktivnosti priporočate?", "What activities do you recommend?", "Welche Aktivitäten empfehlen Sie?"))}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{t("Priporočene aktivnosti", "Recommended Activities", "Empfohlene Aktivitäten")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t("Glede na vaše interese", "Based on your interests", "Basierend auf Ihren Interessen")}
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover cursor-pointer" onClick={() => handleAiQuery(t("Kje najdem lokalno hrano?", "Where can I find local food?", "Wo finde ich lokales Essen?"))}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{t("Lokalna kulinarika", "Local Cuisine", "Lokale Küche")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t("Najboljše restavracije in specialitete", "Best restaurants and specialties", "Beste Restaurants und Spezialitäten")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}