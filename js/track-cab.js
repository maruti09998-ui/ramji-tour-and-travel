import { supabaseClient } from './supabase-config.js';

let map;
let routingControl;
let carMarker;
let routeCoordinates = [];
let currentCoordIndex = 0;
let animationInterval;

async function initTracker() {
    const urlParams = new URLSearchParams(window.location.search);
    const bookingId = urlParams.get('booking_id');

    if (!bookingId) {
        alert("No booking ID provided.");
        window.location.href = 'profile.html';
        return;
    }

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        alert("Please log in to track your cab.");
        window.location.href = 'index.html';
        return;
    }

    try {
        // Fetch Booking
        const { data: booking, error } = await supabaseClient
            .from('cab_bookings')
            .select('*')
            .eq('id', bookingId)
            .single();

        if (error) throw error;

        // Update UI
        document.getElementById('pickup-text').innerText = booking.pickup_location;
        document.getElementById('dropoff-text').innerText = booking.dropoff_location;
        document.getElementById('vehicle-type').innerText = booking.vehicle_type || 'Cab';

        // Initialize Map (default center)
        map = L.map('map').setView([20.5937, 78.9629], 5); // India center

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
        }).addTo(map);

        // Geocode Locations
        const startCoords = await geocode(booking.pickup_location);
        const endCoords = await geocode(booking.dropoff_location);

        if (startCoords && endCoords) {
            drawRoute(startCoords, endCoords);
        } else {
            alert("Could not locate pickup or drop-off on the map.");
            document.getElementById('loading-state').innerHTML = '<p class="text-red-500 text-sm">Failed to load map data.</p>';
        }

    } catch (err) {
        console.error(err);
        alert("Failed to load tracking data.");
        window.location.href = 'profile.html';
    }
}

async function geocode(query) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', India')}`);
        const data = await response.json();
        if (data && data.length > 0) {
            return L.latLng(data[0].lat, data[0].lon);
        }
    } catch (err) {
        console.error("Geocoding error:", err);
    }
    return null;
}

function drawRoute(start, end) {
    // Custom Icons
    const startIcon = L.divIcon({
        html: '<div class="w-4 h-4 bg-brand-orange rounded-full ring-4 ring-white shadow-md"></div>',
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });
    const endIcon = L.divIcon({
        html: '<div class="w-4 h-4 bg-brand-blue rounded-full ring-4 ring-white shadow-md"></div>',
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });

    const carIconHtml = `
        <div class="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-brand-orange dark:bg-slate-800">
            <svg class="w-6 h-6 text-brand-orange" fill="currentColor" viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>
        </div>`;
    const carIcon = L.divIcon({
        html: carIconHtml,
        className: '',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });

    routingControl = L.Routing.control({
        waypoints: [start, end],
        routeWhileDragging: false,
        addWaypoints: false,
        show: false,
        createMarker: function(i, wp, nWps) {
            return L.marker(wp.latLng, { icon: i === 0 ? startIcon : endIcon });
        },
        lineOptions: {
            styles: [{ color: '#ff6b35', opacity: 0.8, weight: 6 }]
        }
    }).addTo(map);

    routingControl.on('routesfound', function(e) {
        const routes = e.routes;
        const summary = routes[0].summary;
        
        // Show UI
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('booking-details').classList.remove('hidden');
        
        const etaText = \`Arriving in \${Math.round(summary.totalTime / 60)} mins (\${(summary.totalDistance / 1000).toFixed(1)} km)\`;
        document.getElementById('eta-text').innerText = etaText;

        // Get coordinates for animation
        routeCoordinates = routes[0].coordinates;
        
        // Add car marker at start
        carMarker = L.marker(routeCoordinates[0], { icon: carIcon, zIndexOffset: 1000 }).addTo(map);

        // Adjust map bounds
        map.fitBounds(L.latLngBounds(routeCoordinates), { padding: [50, 50] });

        // Start animation
        startCarAnimation();
    });
}

function startCarAnimation() {
    currentCoordIndex = 0;
    
    // Simulate real-time movement
    animationInterval = setInterval(() => {
        if (currentCoordIndex < routeCoordinates.length - 1) {
            currentCoordIndex += 2; // Speed up animation by skipping points
            if (currentCoordIndex >= routeCoordinates.length) currentCoordIndex = routeCoordinates.length - 1;
            
            const nextCoord = routeCoordinates[currentCoordIndex];
            carMarker.setLatLng([nextCoord.lat, nextCoord.lng]);
            
            // Optionally pan map to follow car
            // map.panTo([nextCoord.lat, nextCoord.lng]);
        } else {
            clearInterval(animationInterval);
            document.getElementById('eta-text').innerText = "Driver has arrived!";
        }
    }, 100); // Update every 100ms
}

document.addEventListener('DOMContentLoaded', initTracker);
