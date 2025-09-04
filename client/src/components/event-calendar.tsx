import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { Event } from "@shared/schema";

export function EventCalendar() {
  const { t, language } = useLanguage();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const { data: events } = useQuery<Event[]>({
    queryKey: ["/api/events", { upcoming: true }],
  });

  const formatDate = (date: Date) => {
    const months_sl = [
      "Januar", "Februar", "Marec", "April", "Maj", "Junij",
      "Julij", "Avgust", "September", "Oktober", "November", "December"
    ];
    const months_en = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const months = language === "sl" ? months_sl : months_en;
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatEventDate = (date: string | Date) => {
    const eventDate = new Date(date);
    const months_sl = ["JAN", "FEB", "MAR", "APR", "MAJ", "JUN", "JUL", "AVG", "SEP", "OKT", "NOV", "DEC"];
    const months_en = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const months = language === "sl" ? months_sl : months_en;
    
    return {
      month: months[eventDate.getMonth()],
      day: eventDate.getDate()
    };
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "culture":
        return "bg-accent text-accent-foreground";
      case "adventure":
        return "bg-secondary text-secondary-foreground";
      case "cuisine":
        return "bg-primary text-primary-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "culture":
        return t("Kultura", "Culture");
      case "adventure":
        return t("Avantura", "Adventure");
      case "cuisine":
        return t("Kulinarika", "Cuisine");
      default:
        return category;
    }
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)));
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)));
  };

  return (
    <section id="events" className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl font-semibold mb-4">
            {t("Prihajajo dogodki", "Upcoming Events")}
          </h2>
          <p className="text-muted-foreground">
            {t(
              "Odkrijte festivale, prireditve in dogodke v Beli krajini",
              "Discover festivals, events and happenings in White Carniola"
            )}
          </p>
        </div>

        <Card className="p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">{formatDate(currentMonth)}</h3>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={previousMonth}
                data-testid="previous-month"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={nextMonth}
                data-testid="next-month"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {events?.map((event) => {
              const eventDate = formatEventDate(event.date);
              const name = language === "sl" ? event.name_sl : event.name_en;
              const description = language === "sl" ? event.description_sl : event.description_en;

              return (
                <div
                  key={event.id}
                  className="flex items-start space-x-4 p-4 hover:bg-muted/30 rounded-lg transition-colors"
                  data-testid={`event-${event.id}`}
                >
                  <div className="text-center">
                    <div className={`${getCategoryColor(event.category)} rounded-lg p-3 min-w-[60px]`}>
                      <div className="text-xs font-medium">{eventDate.month}</div>
                      <div className="text-lg font-bold">{eventDate.day}</div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{name}</h4>
                    <p className="text-muted-foreground text-sm mb-2">{description}</p>
                    <Badge className={`${getCategoryColor(event.category).replace('bg-', 'bg-').replace('text-', 'text-')}/10`}>
                      {getCategoryLabel(event.category)}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </section>
  );
}
