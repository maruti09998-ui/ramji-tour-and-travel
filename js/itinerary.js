// @ts-nocheck
import { supabaseClient } from './supabase-config.js';
document.addEventListener('DOMContentLoaded', () => {
    // State
    let dayCount = 1;
    let budget = 0;
    // Elements
    const addDayBtn = document.getElementById('btn-add-day');
    const saveBtn = document.getElementById('btn-save');
    const exportPdfBtn = document.getElementById('btn-export-pdf');
    const bookCustomBtn = document.getElementById('btn-book-custom');
    const daysContainer = document.getElementById('days-container');
    const budgetTotalEl = document.getElementById('budget-total');
    let routingControl = null; // Smart routing control
    // Map Setup
    let map = L.map('itinerary-map').setView([26.9124, 75.7873], 10);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);
    let routeLayer = L.layerGroup().addTo(map);
    // Initialization
    loadPackageDetails().then(() => {
        loadFromLocalStorage();
        setupDragAndDrop();
        updateBudgetAndMap();
    });
    async function loadPackageDetails() {
        const urlParams = new URLSearchParams(window.location.search);
        let packageId = urlParams.get('package');
        let destId = urlParams.get('dest');

        // Resolve Supabase UUID to local ID for packages
        if (packageId && packageId.length > 10) {
            try {
                const { data: dbPkg } = await supabaseClient.from('travel_packages').select('title').eq('id', packageId).single();
                if (dbPkg) {
                    const pkgRes = await fetch('data/packages.json');
                    const allPkgs = await pkgRes.json();
                    const matched = allPkgs.find(p => p.title === dbPkg.title);
                    if (matched) packageId = matched.id;
                }
            } catch (e) {}
        }

        // Resolve Supabase UUID to local ID for destinations
        if (destId && destId.length > 10) {
            try {
                const { data: dbDest } = await supabaseClient.from('destinations').select('name').eq('id', destId).single();
                if (dbDest) {
                    const destRes = await fetch('data/destinations.json');
                    const allDests = await destRes.json();
                    const matched = allDests.find(d => d.title === dbDest.name || d.title.includes(dbDest.name));
                    if (matched) destId = matched.id;
                }
            } catch (e) {}
        }

        const activeId = packageId || destId;
        try {
            const locSelector = document.getElementById('location-selector');
            if (locSelector) {
                const destRes = await fetch('data/destinations.json');
                const allDestinations = await destRes.json();
                
                const pkgRes = await fetch('data/packages.json');
                const allPackages = await pkgRes.json();
                
                const optGroupDest = document.createElement('optgroup');
                optGroupDest.label = 'Destinations';
                allDestinations.forEach((d) => {
                    const option = document.createElement('option');
                    option.value = d.id;
                    option.textContent = d.title;
                    if (d.id === destId || d.id === packageId) {
                        option.selected = true;
                    }
                    optGroupDest.appendChild(option);
                });
                locSelector.appendChild(optGroupDest);

                const optGroupPkg = document.createElement('optgroup');
                optGroupPkg.label = 'Packages';
                allPackages.forEach((p) => {
                    const option = document.createElement('option');
                    option.value = p.id;
                    option.textContent = p.title;
                    if (p.id === destId || p.id === packageId) {
                        option.selected = true;
                    }
                    optGroupPkg.appendChild(option);
                });
                locSelector.appendChild(optGroupPkg);

                locSelector.addEventListener('change', (e) => {
                    const val = e.target.value;
                    if (val) {
                        if (val.startsWith('p')) {
                            window.location.search = `?package=${val}`;
                        } else {
                            window.location.search = `?dest=${val}`;
                        }
                    } else {
                        window.location.search = '';
                    }
                });
            }

            if (packageId) {
                const response = await fetch('data/packages.json');
                const packages = await response.json();
                const pkg = packages.find((p) => p.id === packageId);
                if (pkg) {
                    const titleEl = document.querySelector('h1');
                    if (titleEl)
                        titleEl.innerText = `My ${pkg.title} Itinerary`;
                }
            }
            else if (destId) {
                const response = await fetch('data/destinations.json');
                const destinations = await response.json();
                const dest = destinations.find((d) => d.id === destId);
                if (dest) {
                    const titleEl = document.querySelector('h1');
                    if (titleEl)
                        titleEl.innerText = `My ${dest.title} Itinerary`;
                }
            }
            if (activeId) {
                const actRes = await fetch('data/activities.json');
                const activitiesMap = await actRes.json();
                const activities = activitiesMap[activeId] || [];
                const bank = document.getElementById('activity-bank');
                if (bank) {
                    bank.innerHTML = activities.map((act) => `
                        <div class="activity-card bg-white border border-gray-200 p-3 rounded-lg shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition dark:border-slate-700 dark:bg-slate-800" draggable="true" data-id="${act.id}" data-cost="${act.cost}" data-lat="${act.lat}" data-lng="${act.lng}" data-title="${act.title}">
                            <div class="flex justify-between items-start mb-1">
                                <h4 class="font-bold text-brand-blue text-sm pr-1 leading-tight dark:text-white">${act.title}</h4>
                                ${act.topPick ? '<span class="bg-yellow-100 text-yellow-800 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide whitespace-nowrap shadow-sm border border-yellow-200">⭐ Top Pick</span>' : ''}
                            </div>
                            <div class="text-xs text-gray-500 flex justify-between items-center mt-2 dark:text-gray-400">
                                <span class="flex items-center gap-1"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> ${act.time}</span>
                                <span class="font-bold text-brand-orange text-sm">₹${act.cost}</span>
                            </div>
                        </div>
                    `).join('');
                }
            }
        }
        catch (err) {
            console.error("Failed to load itinerary details", err);
        }
    }
    // Event Listeners
    addDayBtn?.addEventListener('click', () => {
        dayCount++;
        const dayHtml = `
            <div class="day-block bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden dark:border-slate-700 dark:bg-slate-800" data-day="${dayCount}" draggable="true">
                <div class="bg-gray-100 px-4 py-3 border-b border-gray-200 flex justify-between items-center cursor-move dark:border-slate-700 dark:bg-slate-800" title="Drag to reorder day">
                    <h3 class="font-bold text-brand-blue dark:text-white">Day ${dayCount}</h3>
                    <button class="text-gray-400 hover:text-red-500 transition btn-delete-day" title="Remove Day"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                </div>
                <div class="drop-zone p-4 min-h-[100px] flex flex-col gap-2 transition-colors bg-white dark:bg-slate-800">
                    <p class="text-center text-gray-400 text-sm italic placeholder-text py-4 pointer-events-none">Drop activities here</p>
                </div>
            </div>
        `;
        daysContainer?.insertAdjacentHTML('beforeend', dayHtml);
        setupDragAndDrop();
    });
    daysContainer?.addEventListener('click', (e) => {
        if (e.target.closest('.btn-delete-day')) {
            const block = e.target.closest('.day-block');
            // Move activities back to bank before deleting
            const activities = block?.querySelectorAll('.activity-card');
            const bank = document.getElementById('activity-bank');
            activities?.forEach(act => bank?.appendChild(act));
            block?.remove();
            updateBudgetAndMap();
        }
    });
    saveBtn?.addEventListener('click', async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) {
            alert("Please sign in to save your itinerary to your profile.");
            return;
        }
        const state = [];
        document.querySelectorAll('.day-block').forEach(block => {
            const dayNum = block.dataset.day;
            const acts = [];
            block.querySelectorAll('.activity-card').forEach(act => {
                acts.push(act.dataset.id || '');
            });
            state.push({ day: dayNum, activities: acts });
        });
        try {
            const { error } = await supabaseClient.from('itineraries').insert({
                user_id: session.user.id,
                title: 'My Custom Itinerary',
                details_json: state
            });
            if (error)
                throw error;
            alert('Itinerary saved to your Supabase profile successfully!');
        }
        catch (err) {
            alert('Error saving itinerary: ' + err.message);
        }
    });
    exportPdfBtn?.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Brand Header
        doc.setFillColor(11, 46, 89); // brand-blue
        doc.rect(0, 0, 210, 30, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text("Ramji Travels", 20, 20);
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text("Premium Itinerary Itinerary", 140, 20);

        doc.setTextColor(0, 0, 0); // Reset text color
        const pageTitle = document.querySelector('h1')?.innerText || "My Custom Itinerary";
        
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text(pageTitle, 20, 45);
        
        doc.setDrawColor(255, 107, 53); // brand-orange
        doc.setLineWidth(1);
        doc.line(20, 50, 190, 50);

        let yPos = 60;
        
        document.querySelectorAll('.day-block').forEach(block => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            
            const dayTitle = block.querySelector('h3').innerText;
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(11, 46, 89);
            doc.text(dayTitle, 20, yPos);
            yPos += 8;
            
            doc.setTextColor(50, 50, 50);
            const acts = block.querySelectorAll('.activity-card');
            
            if (acts.length === 0) {
                doc.setFontSize(11);
                doc.setFont('helvetica', 'italic');
                doc.text("Leisure Day (No activities planned)", 25, yPos);
                yPos += 10;
            } else {
                acts.forEach(act => {
                    if (yPos > 280) {
                        doc.addPage();
                        yPos = 20;
                    }
                    const title = act.dataset.title;
                    const cost = act.dataset.cost;
                    doc.setFontSize(11);
                    doc.setFont('helvetica', 'normal');
                    
                    // Bullet point
                    doc.text("•", 25, yPos);
                    // Title
                    doc.text(title, 30, yPos);
                    // Cost (right-aligned)
                    doc.text(`INR ${cost}`, 190, yPos, { align: 'right' });
                    
                    yPos += 7;
                });
            }
            yPos += 5; // Extra spacing between days
        });
        
        // Total Budget Footer
        const totalBudget = document.getElementById('budget-total').innerText;
        if (yPos > 270) { doc.addPage(); yPos = 20; }
        doc.setDrawColor(200, 200, 200);
        doc.line(20, yPos, 190, yPos);
        yPos += 10;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text("Estimated Total:", 120, yPos);
        doc.setTextColor(255, 107, 53); // brand-orange
        doc.text(totalBudget, 190, yPos, { align: 'right' });

        doc.save("Ramji_Itinerary.pdf");
    });

    bookCustomBtn?.addEventListener('click', () => {
        const urlParams = new URLSearchParams(window.location.search);
        const packageId = urlParams.get('package');
        const destId = urlParams.get('dest');
        const budgetTotalEl = document.getElementById('budget-total');
        const totalBudget = budgetTotalEl ? budgetTotalEl.innerText.replace('₹', '') : 0;
        
        let query = '?custom_itinerary=true';
        if (packageId) query += `&package=${packageId}`;
        else if (destId) query += `&dest=${destId}`;
        
        query += `&budget=${totalBudget}`;
        
        window.location.href = `booking.html${query}`;
    });
    function setupDragAndDrop() {
        const draggables = document.querySelectorAll('.activity-card:not(.drag-initialized)');
        const dropZones = document.querySelectorAll('.drop-zone:not(.drop-initialized), #activity-bank:not(.drop-initialized)');
        const dayBlocks = document.querySelectorAll('.day-block:not(.drag-initialized-day)');
        // Activity Dragging
        draggables.forEach(draggable => {
            draggable.classList.add('drag-initialized');
            draggable.addEventListener('dragstart', (e) => {
                e.stopPropagation();
                draggable.classList.add('dragging');
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'move';
                }
            });
            draggable.addEventListener('dragend', () => {
                draggable.classList.remove('dragging');
                updateBudgetAndMap();
            });
        });
        // Activity Drop Zones
        dropZones.forEach(zone => {
            zone.classList.add('drop-initialized');
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (zone.classList.contains('drop-zone') && document.querySelector('.dragging')) {
                    zone.classList.add('drag-over');
                }
            });
            zone.addEventListener('dragleave', () => {
                zone.classList.remove('drag-over');
            });
            zone.addEventListener('drop', (e) => {
                e.preventDefault();
                zone.classList.remove('drag-over');
                const draggable = document.querySelector('.dragging');
                if (draggable) {
                    const placeholder = zone.querySelector('.placeholder-text');
                    if (placeholder)
                        placeholder.style.display = 'none';
                    zone.appendChild(draggable);
                }
            });
        });
        // Day Block Dragging
        dayBlocks.forEach(block => {
            block.classList.add('drag-initialized-day');
            block.addEventListener('dragstart', (e) => {
                e.stopPropagation();
                block.classList.add('dragging-day');
                block.classList.add('opacity-50');
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'move';
                }
            });
            block.addEventListener('dragend', () => {
                block.classList.remove('dragging-day');
                block.classList.remove('opacity-50');
                updateDayLabels();
            });
        });
        // Day Block Reordering
        const daysContainerZone = document.getElementById('days-container');
        if (daysContainerZone && !daysContainerZone.classList.contains('drop-initialized-days')) {
            daysContainerZone.classList.add('drop-initialized-days');
            daysContainerZone.addEventListener('dragover', (e) => {
                const draggingDay = document.querySelector('.dragging-day');
                if (draggingDay) {
                    e.preventDefault();
                    const afterElement = getDragAfterElementForDays(daysContainerZone, e.clientY);
                    if (afterElement == null) {
                        daysContainerZone.appendChild(draggingDay);
                    }
                    else {
                        daysContainerZone.insertBefore(draggingDay, afterElement);
                    }
                }
            });
        }
    }
    function getDragAfterElementForDays(container, y) {
        const draggableElements = [...container.querySelectorAll('.day-block:not(.dragging-day)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            }
            else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
    function updateDayLabels() {
        let count = 1;
        document.querySelectorAll('.day-block').forEach(block => {
            block.dataset.day = count.toString();
            const h3 = block.querySelector('h3');
            if (h3)
                h3.innerText = `Day ${count}`;
            count++;
        });
        dayCount = count - 1;
    }
    function updateBudgetAndMap() {
        let currentBudget = 0;
        routeLayer.clearLayers();
        const latlngs = [];
        const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
        let seq = 1;
        document.querySelectorAll('.day-block').forEach((block, dayIndex) => {
            const dayColor = colors[dayIndex % colors.length];
            block.querySelectorAll('.activity-card').forEach(act => {
                // Sum Budget
                const cost = parseInt(act.dataset.cost || '0');
                currentBudget += cost;
                // Add to Map
                const lat = parseFloat(act.dataset.lat || '0');
                const lng = parseFloat(act.dataset.lng || '0');
                const title = act.dataset.title;
                if (!isNaN(lat) && !isNaN(lng)) {
                    latlngs.push([lat, lng]);
                    const customIcon = L.divIcon({
                        className: 'custom-map-marker',
                        html: `<div style="background-color: ${dayColor}; width: 28px; height: 28px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.4); font-size: 14px;">${seq}</div>`,
                        iconSize: [28, 28],
                        iconAnchor: [14, 14]
                    });
                    L.marker([lat, lng], { icon: customIcon }).addTo(routeLayer).bindPopup(`<b>Day ${dayIndex + 1}: ${title}</b>`);
                    seq++;
                }
            });
        });
        budgetTotalEl.innerText = `₹${currentBudget}`;
        budgetTotalEl.innerText = `₹${currentBudget}`;
        
        // Remove existing smart route
        if (routingControl) {
            map.removeControl(routingControl);
            routingControl = null;
        }

        // Draw line connecting stops using Smart Routing
        if (latlngs.length > 1) {
            // PROD READY: To use a premium provider like Mapbox (which is highly recommended for a real travel agency), 
            // you would initialize a router like this:
            // router: L.Routing.mapbox('YOUR_MAPBOX_ACCESS_TOKEN_HERE')
            // For now, we use the default open source OSRM backend which requires no API key.
            
            routingControl = L.Routing.control({
                waypoints: latlngs.map(l => L.latLng(l[0], l[1])),
                routeWhileDragging: false,
                addWaypoints: false,
                show: false, // Hide textual directions panel
                createMarker: () => null, // Disable default markers since we drew custom ones
                lineOptions: {
                    styles: [{ color: '#1e3a8a', weight: 4, opacity: 0.8, className: 'animate-dash' }]
                }
            }).addTo(map);
            
            routingControl.on('routesfound', function(e) {
                var routes = e.routes;
                var bounds = L.latLngBounds();
                routes[0].coordinates.forEach(function(c) {
                    bounds.extend(c);
                });
                map.fitBounds(bounds, { padding: [50, 50] });
            });
        } else if (latlngs.length === 1) {
            map.setView(latlngs[0], 13);
        }
    }
    function loadFromLocalStorage() {
        // Basic implementation to show capability
        const saved = localStorage.getItem('ramji_itinerary');
        if (saved) {
            console.log("Found saved itinerary:", JSON.parse(saved));
            // Detailed reconstruction logic would go here
        }
    }

    // Expose functions to global window object for AI Assistant to access
    window.setupDragAndDrop = setupDragAndDrop;
    window.updateBudgetAndMap = updateBudgetAndMap;
});
