import { fetchDestinations, fetchPackages } from './data-fetcher.js';
import { supabaseClient } from './supabase-config.js';
document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    if (navbar) {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    if (window.scrollY > 50) {
                        navbar.classList.add('shadow-md', 'bg-white/95');
                        navbar.classList.remove('bg-white/10');
                    } else {
                        navbar.classList.add('bg-white/10');
                        navbar.classList.remove('shadow-md', 'bg-white/95');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });
    }
    // Load Featured Destinations
    const featuredContainer = document.getElementById('featured-carousel');
    if (featuredContainer) {
        fetchDestinations().then(data => {
            data.forEach((dest) => {
                const card = document.createElement('div');
                card.className = 'snap-center shrink-0 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group';
                card.innerHTML = `
                    <div class="relative h-48 overflow-hidden">
                        <img src="${dest.image}" alt="${dest.title}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                        <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-brand-blue dark:text-white dark:bg-slate-800">
                            ${dest.duration}
                        </div>
                    </div>
                    <div class="p-6">
                        <div class="flex items-center text-gray-500 text-sm mb-2 dark:text-gray-400">
                            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            ${dest.location}
                        </div>
                        <h3 class="text-xl font-bold text-brand-blue mb-4 dark:text-white">${dest.title}</h3>
                        <div class="flex justify-between items-end border-t border-gray-100 pt-4 dark:border-slate-700">
                            <div>
                                <span class="block text-xs text-gray-400">From</span>
                                <span class="text-xl font-extrabold text-brand-orange">${dest.price}</span>
                            </div>
                            <a href="destination-detail.html?id=${dest.id}" class="text-sm font-semibold text-brand-blue hover:text-brand-orange transition-colors dark:text-white">Details &rarr;</a>
                        </div>
                    </div>
                `;
                featuredContainer.appendChild(card);
            });
        });
    }
    // Load Popular Packages
    const packagesContainer = document.getElementById('packages-container');
    if (packagesContainer) {
        fetchPackages().then(data => {
            if (!data || data.length === 0) {
                packagesContainer.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500 font-medium text-xl dark:text-gray-300">No packages available yet. Please add packages in the database.</div>';
                return;
            }
            data.forEach((pkg) => {
                const card = document.createElement('div');
                card.className = 'bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-shadow group';
                card.innerHTML = `
                    <div class="relative h-56 overflow-hidden">
                        <img src="${pkg.image}" alt="${pkg.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                        <div class="absolute top-4 left-4 bg-brand-orange text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                            ${pkg.category}
                        </div>
                    </div>
                    <div class="p-6">
                        <h3 class="text-2xl font-bold text-brand-blue mb-2 dark:text-white">${pkg.title}</h3>
                        <p class="text-gray-600 mb-4 h-12 overflow-hidden dark:text-gray-300">${pkg.description}</p>
                        ${pkg.places && pkg.places.length > 0 ? `<div class="mb-4 text-sm text-gray-700 dark:text-gray-200"><strong>Popular Activities:</strong> ${pkg.places.join(', ')}</div>` : ''}
                        <div class="flex justify-between items-center mb-6">
                            <div class="flex items-center text-gray-500 text-sm dark:text-gray-400">
                                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                ${pkg.duration}
                            </div>
                            <div class="text-xl font-extrabold text-brand-orange">${pkg.budget}</div>
                        </div>
                        <div class="space-y-2 mb-2">
                            <a href="package-details.html?id=${pkg.id}" class="block w-full text-center bg-brand-blue text-white font-bold py-3 rounded-xl hover:bg-blue-900 transition-colors">
                                View Details & Book
                            </a>
                            <a href="itinerary-builder.html?package=${pkg.id}" class="block w-full text-center bg-brand-blue/10 dark:bg-slate-700 text-brand-blue font-bold py-3 rounded-xl hover:bg-brand-blue/20 dark:hover:bg-slate-600 transition-colors dark:text-white">
                                Customize Itinerary
                            </a>
                        </div>
                        <p class="text-xs text-center text-gray-400 italic">* Flexible options available</p>
                    </div>
                `;
                packagesContainer.appendChild(card);
            });
        });
    }

    // Load Testimonials
    const testimonialsContainer = document.getElementById('testimonials-container');
    if (testimonialsContainer) {
        supabaseClient.from('testimonials').select('*').order('created_at', { ascending: false }).limit(3).then(({ data, error }) => {
            if (error || !data || data.length === 0) {
                testimonialsContainer.innerHTML = '<div class="col-span-full text-center text-gray-500 italic dark:text-gray-300">More traveler stories coming soon!</div>';
                return;
            }
            testimonialsContainer.innerHTML = data.map(t => `
                <div class="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 relative hover:shadow-lg transition-shadow">
                    <svg class="w-10 h-10 text-brand-orange/20 absolute top-4 left-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
                    <p class="text-gray-600 dark:text-gray-300 mb-6 italic relative z-10">"${t.comment}"</p>
                    <div class="font-bold text-brand-blue dark:text-white">${t.user_name}</div>
                    ${t.user_location ? `<div class="text-sm text-gray-500 dark:text-gray-400 mt-1">${t.user_location}</div>` : ''}
                </div>
            `).join('');
        });
    }
});
