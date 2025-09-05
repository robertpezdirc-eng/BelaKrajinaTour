import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Eye } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function VisitCounter() {
  const { t, language } = useLanguage();
  const [visitCount, setVisitCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const recordAndGetVisits = async () => {
      try {
        // Check if this user has already visited in this session
        const hasVisited = sessionStorage.getItem('has_visited');
        
        if (!hasVisited) {
          // Record the visit
          await fetch('/api/visits', { method: 'POST' });
          sessionStorage.setItem('has_visited', 'true');
        }
        
        // Get current visit count
        const response = await fetch('/api/visits');
        const data = await response.json();
        setVisitCount(data.count);
      } catch (error) {
        console.error('Failed to handle visits:', error);
        setVisitCount(0);
      } finally {
        setLoading(false);
      }
    };

    recordAndGetVisits();
  }, []);

  const getCounterText = () => {
    if (language === "sl") return "Obiskov strani";
    if (language === "de") return "Seitenbesuche";
    return "Page Visits";
  };

  const getVisitorText = () => {
    if (language === "sl") return "obiskovalcev";
    if (language === "de") return "Besucher";
    return "visitors";
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-center space-x-2">
            <Eye className="w-5 h-5 text-green-600 animate-pulse" />
            <span className="text-sm text-gray-600">...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200" data-testid="visit-counter">
      <CardContent className="p-4">
        <div className="flex items-center justify-center space-x-3">
          <Eye className="w-5 h-5 text-green-600" />
          <div className="text-center">
            <div className="text-2xl font-bold text-green-700" data-testid="visit-count">
              {visitCount.toLocaleString()}
            </div>
            <div className="text-xs text-green-600">
              {getCounterText()}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}