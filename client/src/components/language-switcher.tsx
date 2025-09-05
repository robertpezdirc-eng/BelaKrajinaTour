import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/hooks/use-language";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const getLanguageDisplay = (lang: string) => {
    switch (lang) {
      case "sl": return "🇸🇮 SL";
      case "en": return "🇬🇧 EN";
      case "de": return "🇩🇪 DE";
      default: return lang.toUpperCase();
    }
  };

  return (
    <Select value={language} onValueChange={(value) => setLanguage(value as "sl" | "en" | "de")}>
      <SelectTrigger className="w-20" data-testid="language-switcher">
        <SelectValue>{getLanguageDisplay(language)}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="sl">🇸🇮 SL</SelectItem>
        <SelectItem value="en">🇬🇧 EN</SelectItem>
        <SelectItem value="de">🇩🇪 DE</SelectItem>
      </SelectContent>
    </Select>
  );
}
