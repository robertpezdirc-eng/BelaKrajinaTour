import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Facebook, Instagram, MessageCircle, Share2 } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function SocialSharing() {
  const { t } = useLanguage();

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = t(
    "Odkrijte lepote Bele krajine - pristno slovensko izkušnjo!",
    "Discover the beauty of White Carniola - an authentic Slovenian experience!",
    "Entdecken Sie die Schönheit von Weißkrain - ein authentisches slowenisches Erlebnis!"
  );

  const socialPlatforms = [
    {
      id: "facebook",
      name: "Facebook",
      icon: Facebook,
      color: "bg-blue-600 hover:bg-blue-700",
      shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodeURIComponent(shareText)}`
    },
    {
      id: "instagram", 
      name: "Instagram",
      icon: Instagram,
      color: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
      shareUrl: "https://www.instagram.com/" // Instagram doesn't support direct sharing URLs
    },
    {
      id: "whatsapp",
      name: "WhatsApp", 
      icon: MessageCircle,
      color: "bg-green-600 hover:bg-green-700",
      shareUrl: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + currentUrl)}`
    }
  ];

  const handleShare = (platform: any) => {
    if (platform.id === "instagram") {
      // For Instagram, just open their website
      window.open("https://www.instagram.com/", "_blank");
    } else {
      window.open(platform.shareUrl, "_blank", "width=600,height=400");
    }
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({
        title: t("Bela krajina - Turizem", "White Carniola - Tourism", "Weißkrain - Tourismus"),
        text: shareText,
        url: currentUrl,
      }).catch(console.error);
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(`${shareText} ${currentUrl}`).then(() => {
        alert(t("Povezava kopirana!", "Link copied!", "Link kopiert!"));
      });
    }
  };

  return (
    <section className="py-12 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        <Card className="bg-primary-foreground/10 border-primary-foreground/20">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-4 flex items-center justify-center gap-3">
                <Share2 className="w-6 h-6" />
                {t("Delite svoje doživetje", "Share Your Experience", "Teilen Sie Ihr Erlebnis")}
              </h2>
              <p className="text-primary-foreground/80 max-w-2xl mx-auto">
                {t(
                  "Podelite lepote Bele krajine s prijatelji in družino na družbenih omrežjih",
                  "Share the beauty of White Carniola with friends and family on social media",
                  "Teilen Sie die Schönheit von Weißkrain mit Freunden und Familie in den sozialen Medien"
                )}
              </p>
            </div>

            {/* Social Media Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-6">
              {socialPlatforms.map((platform) => {
                const IconComponent = platform.icon;
                return (
                  <Button
                    key={platform.id}
                    onClick={() => handleShare(platform)}
                    className={`${platform.color} text-white flex items-center gap-2 px-6 py-3`}
                    data-testid={`share-${platform.id}`}
                  >
                    <IconComponent className="w-5 h-5" />
                    {platform.name}
                  </Button>
                );
              })}
            </div>

            {/* Native Share Button */}
            <div className="text-center">
              <Button
                variant="outline"
                onClick={handleNativeShare}
                className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                data-testid="share-native"
              >
                <Share2 className="w-4 h-4 mr-2" />
                {t("Deli povezavo", "Share Link", "Link teilen")}
              </Button>
            </div>

            {/* Hashtags */}
            <div className="mt-8 text-center">
              <p className="text-sm text-primary-foreground/70 mb-2">
                {t("Uporabite naše hashtag-e:", "Use our hashtags:", "Verwenden Sie unsere Hashtags:")}
              </p>
              <div className="flex flex-wrap justify-center gap-2 text-sm">
                <span className="bg-primary-foreground/20 px-3 py-1 rounded-full">#BelakrajinaSlovenia</span>
                <span className="bg-primary-foreground/20 px-3 py-1 rounded-full">#WhiteCarniola</span>
                <span className="bg-primary-foreground/20 px-3 py-1 rounded-full">#KolpaRiver</span>
                <span className="bg-primary-foreground/20 px-3 py-1 rounded-full">#SloveniaHidden</span>
                <span className="bg-primary-foreground/20 px-3 py-1 rounded-full">#NatureTourism</span>
              </div>
            </div>

            {/* Follow Us */}
            <div className="mt-8 text-center border-t border-primary-foreground/20 pt-6">
              <h3 className="text-lg font-medium mb-4">
                {t("Sledite nam", "Follow Us", "Folgen Sie uns")}
              </h3>
              <div className="flex justify-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => window.open("https://www.facebook.com/VisitBelakrajina", "_blank")}
                  className="text-primary-foreground hover:bg-primary-foreground/20"
                  data-testid="follow-facebook"
                >
                  <Facebook className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => window.open("https://www.instagram.com/visitbelakrajina", "_blank")}
                  className="text-primary-foreground hover:bg-primary-foreground/20"
                  data-testid="follow-instagram"
                >
                  <Instagram className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}