// Center zemljevida na Belo krajino
var map = L.map('map').setView([45.5830, 15.1330], 11);

// Profesionalen brezplačen CartoDB Voyager tile layer
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
}).addTo(map);

// Točne lokacije Bele krajine
var locations = [
    { 
        name: "Metliški grad", 
        coords: [45.5611, 15.2286], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/1077/1077114.png", 
        description: "Zgodovinski grad v Metliki", 
        img: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&w=400"
    },
    { 
        name: "Kamp Bela krajina", 
        coords: [45.5640, 15.1600], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/3081/3081648.png", 
        description: "Prijeten kamp ob reki Kolpi", 
        img: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&w=400"
    },
    { 
        name: "Restavracija Kolpa", 
        coords: [45.5772, 15.1234], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/3595/3595458.png", 
        description: "Lokalna hrana in specialitete", 
        img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&w=400"
    },
    { 
        name: "Park Vinica", 
        coords: [45.5230, 15.1350], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/2990/2990507.png", 
        description: "Prijeten park za sprehode", 
        img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&w=400"
    }
];

// Dodaj markerje
locations.forEach(function(loc) {
    var customIcon = L.icon({
        iconUrl: loc.iconUrl,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -35]
    });
    
    var marker = L.marker(loc.coords, {icon: customIcon}).addTo(map);
    marker.bindPopup(`
        <div style="text-align: center;">
            <h3 style="margin: 5px 0; color: #2c5530;">${loc.name}</h3>
            <p style="margin: 5px 0; color: #666;">${loc.description}</p>
            <img src="${loc.img}" alt="${loc.name}" style="width: 100%; max-width: 250px; border-radius: 8px; margin: 10px 0;">
        </div>
    `);
});

// Dodaj merilo
L.control.scale({imperial: false}).addTo(map);

console.log('🗺️ Bela krajina zemljevid naložen!');