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
    { name: "Metliški grad", coords: [45.5611, 15.2286], iconUrl: "assets/icons/castle-icon.png", description: "Zgodovinski grad v Metliki", img: "assets/images/metliskigrad.jpg" },
    { name: "Kamp Bela krajina", coords: [45.5640, 15.1600], iconUrl: "assets/icons/camp-icon.png", description: "Prijeten kamp ob reki Kolpi", img: "assets/images/kamp.jpg" },
    { name: "Restavracija Kolpa", coords: [45.5772, 15.1234], iconUrl: "assets/icons/restaurant-icon.png", description: "Lokalna hrana in specialitete", img: "assets/images/restavracija.jpg" },
    { name: "Park Vinica", coords: [45.5230, 15.1350], iconUrl: "assets/icons/park-icon.png", description: "Prijeten park za sprehode", img: "assets/images/park.jpg" }
];

// Dodaj markerje
locations.forEach(loc => {
    var customIcon = L.icon({
        iconUrl: loc.iconUrl,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -35]
    });
    
    var marker = L.marker(loc.coords, {icon: customIcon}).addTo(map);
    marker.bindPopup(`
        <b>${loc.name}</b><br>
        ${loc.description}<br>
        <img src="${loc.img}" alt="${loc.name}">
    `);
});

// Dodaj merilo
L.control.scale({imperial: false}).addTo(map);