import { supabaseClient } from './supabase-config.js';

document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('gallery-container');

    try {
        const { data: images, error } = await supabaseClient
            .from('gallery')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        if (!images || images.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center py-20 text-gray-500 font-bold text-xl dark:text-gray-300">More memories coming soon!</div>';
            return;
        }

        container.innerHTML = images.map(img => `
            <div class="relative group rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 aspect-square cursor-pointer">
                <img src="${img.image_url}" alt="${img.caption || 'Gallery Image'}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700">
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                    ${img.caption ? `<h3 class="text-white font-bold text-lg mb-1 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">${img.caption}</h3>` : ''}
                    ${img.location ? `<div class="flex items-center text-gray-300 text-sm translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75">
                        <svg class="w-4 h-4 mr-1 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        ${img.location}
                    </div>` : ''}
                </div>
            </div>
        `).join('');

    } catch (err) {
        console.error("Error loading gallery:", err);
        container.innerHTML = '<div class="col-span-full text-center py-20 text-red-500 font-bold">Failed to load gallery. Please try again later.</div>';
    }
});
