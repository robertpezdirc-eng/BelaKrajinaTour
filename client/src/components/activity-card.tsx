import { Card, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { Activity } from "@shared/schema";

interface ActivityCardProps {
  activity: Activity;
}

export function ActivityCard({ activity }: ActivityCardProps) {
  const { language } = useLanguage();

  const name = language === "sl" ? activity.name_sl : activity.name_en;
  const description = language === "sl" ? activity.description_sl : activity.description_en;

  return (
    <Card className="card-hover overflow-hidden" data-testid={`activity-card-${activity.id}`}>
      {activity.image_url && (
        <img
          src={activity.image_url}
          alt={name}
          className="w-full h-48 object-cover"
        />
      )}
      <CardContent className="p-6">
        <h3 className="font-semibold text-xl mb-2">{name}</h3>
        <p className="text-muted-foreground mb-4">{description}</p>
        {activity.duration && (
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{activity.duration}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
