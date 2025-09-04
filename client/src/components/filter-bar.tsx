import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";

interface FilterBarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export function FilterBar({ activeFilter, onFilterChange }: FilterBarProps) {
  const { t } = useLanguage();

  const filters = [
    { id: "all", label_sl: "Vse", label_en: "All" },
    { id: "nature", label_sl: "Narava", label_en: "Nature" },
    { id: "culture", label_sl: "Kultura", label_en: "Culture" },
    { id: "adventure", label_sl: "Avantura", label_en: "Adventure" },
    { id: "cuisine", label_sl: "Kulinarika", label_en: "Cuisine" },
    { id: "accommodation", label_sl: "Prenočišča", label_en: "Stay" },
  ];

  return (
    <section className="bg-card border-b border-border py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap gap-3 justify-center">
          {filters.map((filter) => (
            <Button
              key={filter.id}
              variant={activeFilter === filter.id ? "default" : "secondary"}
              size="sm"
              className="filter-button rounded-full"
              onClick={() => onFilterChange(filter.id)}
              data-testid={`filter-${filter.id}`}
            >
              {t(filter.label_sl, filter.label_en)}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
