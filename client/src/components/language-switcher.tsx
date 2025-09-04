import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/hooks/use-language";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <Select value={language} onValueChange={(value) => setLanguage(value as "sl" | "en" | "de")}>
      <SelectTrigger className="w-16" data-testid="language-switcher">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="sl">SL</SelectItem>
        <SelectItem value="en">EN</SelectItem>
        <SelectItem value="de">DE</SelectItem>
      </SelectContent>
    </Select>
  );
}
