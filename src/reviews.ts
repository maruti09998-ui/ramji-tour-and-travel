import { supabaseClient } from './supabase-config.js';

export async function fetchReviews(packageId: string) {
    const { data, error } = await supabaseClient
        .from('reviews')
        .select(`
            id,
            rating,
            comment,
            created_at,
            profiles ( first_name, last_name )
        `)
        .eq('package_id', packageId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching reviews:", error);
        return [];
    }
    return data;
}

export async function submitReview(packageId: string, rating: number, comment: string) {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        alert("You must be logged in to leave a review.");
        return false;
    }

    const { error } = await supabaseClient
        .from('reviews')
        .insert({
            user_id: session.user.id,
            package_id: packageId,
            rating,
            comment
        });

    if (error) {
        alert("Error submitting review: " + error.message);
        return false;
    }
    return true;
}

export function renderReviews(reviews: any[], containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (reviews.length === 0) {
        container.innerHTML = '<p class="text-gray-500 italic dark:text-gray-400">No reviews yet. Be the first to review!</p>';
        return;
    }

    let html = '<div class="space-y-4">';
    reviews.forEach(review => {
        const name = review.profiles ? `${review.profiles.first_name || 'User'} ${review.profiles.last_name || ''}` : 'Anonymous';
        const date = new Date(review.created_at).toLocaleDateString();
        
        // Star rating
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= review.rating) {
                stars += '<svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>';
            } else {
                stars += '<svg class="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>';
            }
        }

        html += `
            <div class="bg-gray-50 p-4 rounded-xl border border-gray-100 dark:border-slate-700 dark:bg-slate-900">
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <h4 class="font-bold text-gray-800 dark:text-gray-100">${name}</h4>
                        <div class="flex items-center gap-1 mt-1">${stars}</div>
                    </div>
                    <span class="text-xs text-gray-400">${date}</span>
                </div>
                <p class="text-gray-600 text-sm mt-2 dark:text-gray-300">${review.comment}</p>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}
