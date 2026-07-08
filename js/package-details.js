import { supabaseClient } from './supabase-config.js';

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const packageId = urlParams.get('id');
    const container = document.getElementById('package-detail-container');

    if (!packageId) {
        container.innerHTML = '<div class="text-center py-20 text-red-500 font-bold">Package ID not found.</div>';
        return;
    }

    try {
        const { data: pkg, error } = await supabaseClient
            .from('travel_packages')
            .select('*, destinations(name, country)')
            .eq('id', packageId)
            .single();

        if (error || !pkg) throw error;

        // Render Inclusions
        const inclusionsHtml = (pkg.includes || []).map(inc => `<li class="flex items-center gap-2 text-green-700 dark:text-green-400"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>${inc}</li>`).join('');
        const exclusionsHtml = (pkg.exclusions || []).map(exc => `<li class="flex items-center gap-2 text-red-700 dark:text-red-400"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>${exc}</li>`).join('');

        // Render WhatsApp Link
        const businessNumber = '919508220116';
        const waText = encodeURIComponent(`Hello Ramji Travels! I'm interested in booking the "${pkg.title}" package.`);
        const waLink = `https://wa.me/${businessNumber}?text=${waText}`;

        // Render Itinerary (Accordion)
        let itineraryHtml = '<p class="text-gray-500 italic dark:text-gray-300">Detailed itinerary not available yet.</p>';
        if (pkg.day_wise_itinerary && Array.isArray(pkg.day_wise_itinerary)) {
            itineraryHtml = pkg.day_wise_itinerary.map((day, idx) => `
                <details class="bg-gray-50 dark:bg-slate-800 rounded-xl mb-4 shadow-sm cursor-pointer group">
                    <summary class="font-bold text-lg p-4 outline-none">${day.title || 'Day ' + (idx+1)}</summary>
                    <div class="p-4 pt-0 text-gray-600 dark:text-gray-300 border-t border-gray-200 dark:border-slate-700 mt-2 pt-4">
                        ${day.description || 'Details coming soon.'}
                    </div>
                </details>
            `).join('');
        }

        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <!-- Left Content -->
                <div class="lg:col-span-2 space-y-12">
                    <div class="relative h-96 rounded-3xl overflow-hidden shadow-lg">
                        <img src="${pkg.image_url}" alt="${pkg.title}" class="w-full h-full object-cover">
                        <div class="absolute top-4 left-4 bg-brand-orange text-white px-4 py-2 rounded-full font-bold uppercase tracking-wide">
                            ${pkg.duration_days} Days
                        </div>
                    </div>
                    
                    <div>
                        <h1 class="text-4xl font-extrabold text-brand-blue dark:text-white mb-4">${pkg.title}</h1>
                        <p class="text-xl text-gray-600 dark:text-gray-300 mb-8">${pkg.description}</p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div class="bg-green-50 dark:bg-green-900/20 p-6 rounded-2xl border border-green-100 dark:border-green-800">
                            <h3 class="text-2xl font-bold text-green-800 dark:text-green-300 mb-4">What's Included</h3>
                            <ul class="space-y-3 font-medium">${inclusionsHtml || '<li>Standard inclusions apply.</li>'}</ul>
                        </div>
                        <div class="bg-red-50 dark:bg-red-900/20 p-6 rounded-2xl border border-red-100 dark:border-red-800">
                            <h3 class="text-2xl font-bold text-red-800 dark:text-red-300 mb-4">What's Excluded</h3>
                            <ul class="space-y-3 font-medium">${exclusionsHtml || '<li>Standard exclusions apply.</li>'}</ul>
                        </div>
                    </div>

                    <div>
                        <h2 class="text-3xl font-bold text-brand-blue dark:text-white mb-6">Day-by-Day Itinerary</h2>
                        ${itineraryHtml}
                    </div>
                </div>

                <!-- Right Sidebar -->
                <div class="space-y-8">
                    <div class="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-700 sticky top-24">
                        <div class="text-center mb-6">
                            <span class="block text-gray-500 font-medium mb-1 dark:text-gray-300">Starting from</span>
                            <span class="text-5xl font-extrabold text-brand-orange">₹${pkg.price}</span>
                        </div>
                        
                        <div class="space-y-4 mb-8">
                            ${pkg.hotel_details ? `<div class="flex items-start gap-3"><svg class="w-6 h-6 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg><span class="text-gray-700 dark:text-gray-300"><strong>Hotel:</strong> ${pkg.hotel_details}</span></div>` : ''}
                            ${pkg.vehicle_details ? `<div class="flex items-start gap-3"><svg class="w-6 h-6 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg><span class="text-gray-700 dark:text-gray-300"><strong>Vehicle:</strong> ${pkg.vehicle_details}</span></div>` : ''}
                        </div>

                        <div class="space-y-4">
                            <a href="booking.html?package=${pkg.id}" class="flex items-center justify-center gap-2 w-full bg-brand-orange text-white py-4 rounded-xl font-bold text-lg hover:bg-orange-600 transition-colors shadow-md">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                                Book Now
                            </a>
                            
                            <a href="${waLink}" target="_blank" class="flex items-center justify-center gap-2 w-full bg-[#25D366] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#20bd5a] transition-colors shadow-md">
                                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0a12 12 0 00-11.36 15.82L0 24l8.36-2.19A12 12 0 1012 0zm0 22a10 10 0 01-5.07-1.37l-.36-.22-3.76.99.99-3.67-.24-.38A10 10 0 1112 22zm5.55-7.58c-.3-.15-1.78-.88-2.06-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.23-.65.08-.3-.15-1.27-.47-2.42-1.5-1.12-1-1.25-1.5-1.42-1.8-.18-.3-.02-.46.13-.61.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.28.3-1.07 1.05-1.07 2.56 0 1.5 1.1 2.96 1.25 3.16.15.2 2.15 3.28 5.2 4.54 2.14.88 2.53.75 3.03.65.5-.1 1.78-.73 2.03-1.43.25-.7.25-1.3.17-1.43-.07-.13-.27-.2-.57-.35z"/></svg>
                                Book via WhatsApp
                            </a>
                            
                            <a href="itinerary-builder.html?package=${pkg.id}" class="block w-full text-center border-2 border-brand-blue text-brand-blue dark:border-gray-500 dark:text-gray-300 font-bold py-4 rounded-xl hover:bg-brand-blue hover:text-white transition-colors">
                                Customize Itinerary
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;

    } catch (err) {
        console.error("Error loading package details:", err);
        container.innerHTML = '<div class="text-center py-20 text-red-500 font-bold">Failed to load package details. Please try again later.</div>';
    }
});
