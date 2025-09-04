import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, Phone, Mail } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";

interface ReservationFormProps {
  targetId?: string;
  targetName?: string;
  reservationType?: string;
  onClose?: () => void;
}

export function ReservationForm({ targetId, targetName, reservationType, onClose }: ReservationFormProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    user_phone: "",
    reservation_type: reservationType || "",
    target_id: targetId || "",
    date: "",
    guests: 1,
    special_requests: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.user_name || !formData.user_email || !formData.reservation_type || !formData.date) {
      toast({
        title: t("Napaka", "Error", "Fehler"),
        description: t("Izpolnite vsa obvezna polja", "Please fill in all required fields", "Bitte füllen Sie alle Pflichtfelder aus"),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast({
          title: t("Uspešno!", "Success!", "Erfolgreich!"),
          description: t("Rezervacija je bila poslana", "Reservation has been submitted", "Reservierung wurde eingereicht"),
        });
        
        // Reset form
        setFormData({
          user_name: "",
          user_email: "",
          user_phone: "",
          reservation_type: reservationType || "",
          target_id: targetId || "",
          date: "",
          guests: 1,
          special_requests: ""
        });
        
        if (onClose) onClose();
      } else {
        throw new Error("Reservation failed");
      }
    } catch (error) {
      toast({
        title: t("Napaka", "Error", "Fehler"),
        description: t("Rezervacija ni uspela", "Reservation failed", "Reservierung fehlgeschlagen"),
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          {t("Nova rezervacija", "New Reservation", "Neue Reservierung")}
          {targetName && <span className="text-muted-foreground">- {targetName}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user_name">
                {t("Ime in priimek", "Full Name", "Vor- und Nachname")} *
              </Label>
              <Input
                id="user_name"
                value={formData.user_name}
                onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
                data-testid="reservation-name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="user_email">
                {t("E-pošta", "Email", "E-Mail")} *
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="user_email"
                  type="email"
                  className="pl-10"
                  value={formData.user_email}
                  onChange={(e) => setFormData({ ...formData, user_email: e.target.value })}
                  data-testid="reservation-email"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user_phone">
                {t("Telefon", "Phone", "Telefon")}
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="user_phone"
                  type="tel"
                  className="pl-10"
                  value={formData.user_phone}
                  onChange={(e) => setFormData({ ...formData, user_phone: e.target.value })}
                  data-testid="reservation-phone"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="reservation_type">
                {t("Tip rezervacije", "Reservation Type", "Reservierungstyp")} *
              </Label>
              <Select 
                value={formData.reservation_type} 
                onValueChange={(value) => setFormData({ ...formData, reservation_type: value })}
                required
              >
                <SelectTrigger data-testid="reservation-type">
                  <SelectValue placeholder={t("Izberite tip", "Select type", "Typ auswählen")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="accommodation">{t("Prenočišče", "Accommodation", "Unterkunft")}</SelectItem>
                  <SelectItem value="restaurant">{t("Restavracija", "Restaurant", "Restaurant")}</SelectItem>
                  <SelectItem value="activity">{t("Aktivnost", "Activity", "Aktivität")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">
                {t("Datum", "Date", "Datum")} *
              </Label>
              <Input
                id="date"
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                data-testid="reservation-date"
                required
              />
            </div>

            <div>
              <Label htmlFor="guests">
                {t("Število gostov", "Number of Guests", "Anzahl Gäste")} *
              </Label>
              <div className="relative">
                <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="guests"
                  type="number"
                  min="1"
                  max="20"
                  className="pl-10"
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) || 1 })}
                  data-testid="reservation-guests"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="special_requests">
              {t("Posebne želje", "Special Requests", "Besondere Wünsche")}
            </Label>
            <Textarea
              id="special_requests"
              value={formData.special_requests}
              onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
              placeholder={t("Dodatne informacije ali želje...", "Additional information or requests...", "Zusätzliche Informationen oder Wünsche...")}
              data-testid="reservation-requests"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="flex-1"
              data-testid="reservation-submit"
            >
              {isSubmitting 
                ? t("Pošiljam...", "Submitting...", "Sende...") 
                : t("Pošlji rezervacijo", "Submit Reservation", "Reservierung senden")
              }
            </Button>
            {onClose && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                data-testid="reservation-cancel"
              >
                {t("Prekliči", "Cancel", "Abbrechen")}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}