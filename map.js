// Ustvari zemljevid in nastavi center na Belo krajino
var map = L.map('map').setView([45.5830, 15.1330], 11);

// Tile layer (OpenStreetMap)
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

// Funkcija za dodajanje markerjev z ikonami in popup slikami
function addMarker(lat, lon, iconPath, title, imagePath, cdnIcon, cdnImage) {
    var icon = L.icon({
        iconUrl: iconPath,
        iconSize: [32, 37],
        iconAnchor: [16, 37],
        popupAnchor: [0, -37]
    });

    var marker = L.marker([lat, lon], {icon: icon}).addTo(map);
    marker.bindPopup(`<b>${title}</b><br><img src='${imagePath}' width='150' onerror="this.src='${cdnImage}'">`);
    
    // Fallback če lokalna ikona ne deluje
    icon.options.iconUrl = iconPath;
    var img = new Image();
    img.onerror = function() {
        icon.options.iconUrl = cdnIcon;
        marker.setIcon(icon);
    };
    img.src = iconPath;
}

// Dodaj markerje s CDN backup-i
addMarker(45.5611, 15.2286, 'assets/icons/castle-icon.png', 'Metliški grad', 'assets/images/metliskigrad.jpg', 
    'https://cdn-icons-png.flaticon.com/512/1077/1077114.png',
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&w=300');

addMarker(45.5835, 15.1500, 'assets/icons/camp-icon.png', 'Kamp Bela Krajina', 'assets/images/kamp.jpg',
    'https://cdn-icons-png.flaticon.com/512/3081/3081648.png',
    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&w=300');

addMarker(45.5900, 15.1400, 'assets/icons/restaurant-icon.png', 'Restavracija Bela', 'assets/images/restavracija.jpg',
    'https://cdn-icons-png.flaticon.com/512/3595/3595458.png',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&w=300');

addMarker(45.5750, 15.1300, 'assets/icons/park-icon.png', 'Park Kolpa', 'assets/images/park.jpg',
    'https://cdn-icons-png.flaticon.com/512/2990/2990507.png',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&w=300');