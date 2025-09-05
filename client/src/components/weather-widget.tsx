import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets, Thermometer } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface WeatherData {
  current: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    icon: string;
  };
  forecast: Array<{
    day: string;
    temperature: { min: number; max: number };
    condition: string;
    icon: string;
  }>;
}

export function WeatherWidget() {
  const { t, language } = useLanguage();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock weather data - In production, you would fetch from a real weather API
  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data for Metlika/Bela krajina region
      const mockWeather: WeatherData = {
        current: {
          temperature: 23,
          condition: language === "sl" ? "Delno oblačno" : language === "de" ? "Teilweise bewölkt" : "Partly Cloudy",
          humidity: 65,
          windSpeed: 8,
          icon: "partly-cloudy"
        },
        forecast: [
          {
            day: language === "sl" ? "Danes" : language === "de" ? "Heute" : "Today",
            temperature: { min: 18, max: 26 },
            condition: language === "sl" ? "Sončno" : language === "de" ? "Sonnig" : "Sunny",
            icon: "sunny"
          },
          {
            day: language === "sl" ? "Jutri" : language === "de" ? "Morgen" : "Tomorrow", 
            temperature: { min: 16, max: 24 },
            condition: language === "sl" ? "Dež" : language === "de" ? "Regen" : "Rain",
            icon: "rainy"
          },
          {
            day: language === "sl" ? "Pojutrišnjem" : language === "de" ? "Übermorgen" : "Day After",
            temperature: { min: 19, max: 27 },
            condition: language === "sl" ? "Delno oblačno" : language === "de" ? "Teilweise bewölkt" : "Partly Cloudy",
            icon: "partly-cloudy"
          }
        ]
      };
      
      setWeather(mockWeather);
      setLoading(false);
    };

    fetchWeather();
  }, [language]);

  const getWeatherIcon = (iconType: string) => {
    switch (iconType) {
      case "sunny":
        return <Sun className="w-8 h-8 text-yellow-500" />;
      case "partly-cloudy":
        return <Cloud className="w-8 h-8 text-gray-500" />;
      case "rainy":
        return <CloudRain className="w-8 h-8 text-blue-500" />;
      case "snowy":
        return <CloudSnow className="w-8 h-8 text-blue-300" />;
      default:
        return <Sun className="w-8 h-8 text-yellow-500" />;
    }
  };

  const getSmallWeatherIcon = (iconType: string) => {
    switch (iconType) {
      case "sunny":
        return <Sun className="w-5 h-5 text-yellow-500" />;
      case "partly-cloudy":
        return <Cloud className="w-5 h-5 text-gray-500" />;
      case "rainy":
        return <CloudRain className="w-5 h-5 text-blue-500" />;
      case "snowy":
        return <CloudSnow className="w-5 h-5 text-blue-300" />;
      default:
        return <Sun className="w-5 h-5 text-yellow-500" />;
    }
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="w-5 h-5" />
            {t("Vremenska napoved", "Weather Forecast", "Wettervorhersage")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weather) return null;

  return (
    <Card className="w-full" data-testid="weather-widget">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Cloud className="w-5 h-5 text-primary" />
          {t("Vreme v Beli krajini", "Weather in White Carniola", "Wetter in Weißkrain")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Weather */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-3">
            {getWeatherIcon(weather.current.icon)}
            <div>
              <div className="text-2xl font-bold">{weather.current.temperature}°C</div>
              <div className="text-sm text-muted-foreground">{weather.current.condition}</div>
            </div>
          </div>
        </div>

        {/* Current Conditions Details */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-500" />
            <span>{weather.current.humidity}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-gray-500" />
            <span>{weather.current.windSpeed} km/h</span>
          </div>
        </div>

        {/* 3-Day Forecast */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            {t("3-dnevna napoved", "3-Day Forecast", "3-Tage-Vorhersage")}
          </h4>
          <div className="space-y-2">
            {weather.forecast.map((day, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30 transition-colors"
                data-testid={`forecast-day-${index}`}
              >
                <div className="flex items-center gap-3">
                  {getSmallWeatherIcon(day.icon)}
                  <span className="text-sm font-medium">{day.day}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">{day.temperature.min}°</span>
                  <span className="font-medium">{day.temperature.max}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Source */}
        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          {t("Podatki za Metliko", "Data for Metlika", "Daten für Metlika")}
        </div>
      </CardContent>
    </Card>
  );
}