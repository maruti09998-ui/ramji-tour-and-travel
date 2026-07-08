// @ts-nocheck
import { fetchDestinations, fetchPackages } from './data-fetcher.js';

document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('shadow-md', 'bg-white/95');
                navbar.classList.remove('bg-white/10');
            } else {
                navbar.classList.add('bg-white/10');
                navbar.classList.remove('shadow-md', 'bg-white/95');
            }
        });
    }

    // Load Featured Destinations
    const featuredContainer = document.getElementById('featured-carousel');
    if (featuredContainer) {
        fetchDestinations().then(data => {
            data.forEach((dest: any) => {
                const card = document.createElement('div');
                card.className = 'snap-center shrink-0 w-80 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group';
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
            data.forEach((pkg: any) => {
                const card = document.createElement('div');
                card.className = 'bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-shadow group';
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
                        <a href="itinerary-builder.html?package=${pkg.id}" class="block w-full text-center bg-brand-blue/10 text-brand-blue font-bold py-3 rounded-xl hover:bg-brand-blue hover:text-white transition-colors mb-2 dark:text-white">
                            Customize This Package
                        </a>
                        <p class="text-xs text-center text-gray-400 italic">* Customizable as per your preference</p>
                    </div>
                `;
                packagesContainer.appendChild(card);
            });
        });
    }
});
