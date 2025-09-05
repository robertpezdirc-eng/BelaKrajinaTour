// Center zemljevida na Belo krajino
var map = L.map('map').setView([45.5830, 15.1330], 11);

// Brezplačen profesionalen CartoDB Positron tile layer (čist, minimalistični)
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
}).addTo(map);

// Alternative profesionalni tile layerji (odkomentiraj za uporabo):
/*
// Stamen Terrain - lep za naravne parke
L.tileLayer('https://stamen-tiles-{s}.a.ssl.fastly.net/terrain/{z}/{x}/{y}{r}.png', {
    attribution: 'Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    subdomains: 'abcd',
    maxZoom: 18
}).addTo(map);

// CartoDB Dark Matter - temen dizajn
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
}).addTo(map);
*/

// Točne lokacije Bele krajine
var locations = [
    { 
        name: "Metliški grad", 
        coords: [45.5611, 15.2286], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/1077/1077114.png", 
        description: "Zgodovinski grad v Metliki iz 13. stoletja. Danes muzej z razstavo o zgodovini Bele krajine.", 
        img: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&w=400"
    },
    { 
        name: "Kamp Bela krajina", 
        coords: [45.5640, 15.1600], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/3081/3081648.png", 
        description: "Prijeten kamp ob kristalno čisti reki Kolpi. Idealno za družine in ljubitelje narave.", 
        img: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&w=400"
    },
    { 
        name: "Restavracija Kolpa", 
        coords: [45.5772, 15.1234], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/3595/3595458.png", 
        description: "Lokalna kulinarika z belokranjskimi specialitetami. Sveži sestavine iz domače okolice.", 
        img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&w=400"
    },
    { 
        name: "Park Vinica", 
        coords: [45.5230, 15.1350], 
        iconUrl: "https://cdn-icons-png.flaticon.com/512/2990/2990507.png", 
        description: "Krajinski park ob Kolpi z označenimi potmi in piknik prostori. Popoln za sprehode.", 
        img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&w=400"
    }
];

// Dodaj markerje z animacijo in popup
locations.forEach(function(loc) {
    var customIcon = L.icon({
        iconUrl: loc.iconUrl,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -35],
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        shadowSize: [41, 41]
    });
    
    var marker = L.marker(loc.coords, {
        icon: customIcon,
        riseOnHover: true
    }).addTo(map);
    
    marker.bindPopup(`
        <div>
            <h3>${loc.name}</h3>
            <img src="${loc.img}" alt="${loc.name}" loading="lazy">
            <p>${loc.description}</p>
        </div>
    `, {
        maxWidth: 280,
        className: 'custom-popup'
    });
});

// Dodaj merilo in kontrolnike
L.control.scale({
    imperial: false,
    position: 'bottomright'
}).addTo(map);

// Dodaj zoom kontrole z lepšim stilom
map.zoomControl.setPosition('topleft');

// Preprečuj zoom z dvojnim klikom (opcijsko)
// map.doubleClickZoom.disable();

// Dodaj animacijo na load
map.whenReady(function() {
    setTimeout(function() {
        map.invalidateSize();
    }, 100);
});

console.log('🗺️ Bela krajina zemljevid naložen!');
console.log(`📍 Prikazano ${locations.length} lokacij`);