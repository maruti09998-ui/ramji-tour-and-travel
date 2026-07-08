import { supabaseClient } from './supabase-config.js';
export async function fetchDestinations() {
    const { data, error } = await supabaseClient
        .from('destinations')
        .select('*, travel_packages(price, duration_days)')
        .order('popularity_score', { ascending: false })
        .limit(4);
    if (error) {
        console.error('Error fetching destinations:', error);
        return [];
    }

    let localDestinations = [];
    try {
        const res = await fetch('data/destinations.json');
        localDestinations = await res.json();
    } catch (e) {
        console.error("Could not fetch local destinations for coordinates");
    }

    return data.map((dest) => {
        // Determine min price and max duration from associated packages
        let minPrice = 0;
        let duration = "Variable";
        if (dest.travel_packages && dest.travel_packages.length > 0) {
            minPrice = Math.min(...dest.travel_packages.map((p) => p.price));
            const maxDays = Math.max(...dest.travel_packages.map((p) => p.duration_days || 0));
            duration = `${maxDays} Days`;
        }
        
        // Match by title substring to handle differences like "Munnar" vs "Munnar, Kerala"
        const localMatch = localDestinations.find(ld => 
          ld.title.toLowerCase().includes(dest.name.toLowerCase()) || 
          dest.name.toLowerCase().includes(ld.title.toLowerCase())
        );
        
        // Fix broken Unsplash image for Munnar
        const imageUrl = dest.image_url === 'https://images.unsplash.com/photo-1593693397690-362cb9666c59?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' 
            ? 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' 
            : dest.image_url;

        return {
            id: dest.id,
            title: dest.name,
            location: dest.country,
            duration: duration,
            price: minPrice > 0 ? `₹${minPrice}` : 'TBD',
            image: imageUrl,
            lat: dest.lat || (localMatch ? localMatch.lat : null),
            lng: dest.lng || (localMatch ? localMatch.lng : null)
        };
    });
}
export async function fetchPackages() {
    const { data, error } = await supabaseClient
        .from('travel_packages')
        .select('*, destinations(name, country)')
        .limit(6);
    if (error) {
        console.error('Error fetching packages:', error);
        return [];
    }
    let activitiesMap = {};
    try {
        const actRes = await fetch('data/activities.json');
        activitiesMap = await actRes.json();
    } catch (err) {
        console.error("Could not fetch activities", err);
    }
    
    let localDestinations = [];
    try {
        const res = await fetch('data/destinations.json');
        localDestinations = await res.json();
    } catch (e) {
        console.error("Could not fetch local destinations for coordinates");
    }

    return data.map((pkg) => {
        const pkgActivities = activitiesMap[pkg.id] || [];
        const topActivities = pkgActivities.filter((a) => a.topPick).map((a) => a.title).slice(0, 3).join(', ');

        const destName = pkg.destinations ? pkg.destinations.name : '';
        const localMatch = localDestinations.find(ld => 
          destName && (ld.title.toLowerCase().includes(destName.toLowerCase()) || 
          destName.toLowerCase().includes(ld.title.toLowerCase()))
        );

        return {
            id: pkg.id,
            title: pkg.title,
            duration: `${pkg.duration_days} Days`,
            budget: `₹${pkg.price}`,
            category: 'Tour', // Could add category to DB later
            image: pkg.image_url,
            description: pkg.description,
            location: destName,
            places: topActivities ? [topActivities] : [],
            lat: pkg.destinations ? (pkg.destinations.lat || (localMatch ? localMatch.lat : null)) : (localMatch ? localMatch.lat : null),
            lng: pkg.destinations ? (pkg.destinations.lng || (localMatch ? localMatch.lng : null)) : (localMatch ? localMatch.lng : null)
        };
    });
}
