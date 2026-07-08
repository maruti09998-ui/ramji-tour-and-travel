import { supabaseClient } from './supabase-config.js';
async function initProfile() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        alert("Please log in to view your profile.");
        window.location.href = 'index.html';
        return;
    }
    const user = session.user;
    const userId = user.id;
    // Load Profile Info
    async function loadProfile() {
        const { data: profile, error } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        if (error) {
            console.error("Error fetching profile:", error);
            return;
        }
        const currentFullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
        document.getElementById('profile-name').value = currentFullName;
        document.getElementById('profile-email').value = user.email || '';
        document.getElementById('profile-phone').value = profile.phone || '';
        document.getElementById('profile-dob').value = profile.dob || '';
        document.getElementById('profile-address').value = profile.address || '';
        // Update Sidebar
        const sidebarName = document.getElementById('sidebar-name');
        const sidebarEmail = document.getElementById('sidebar-email');
        const sidebarAvatar = document.getElementById('sidebar-avatar');
        if (sidebarName)
            sidebarName.innerText = currentFullName || 'Traveler';
        if (sidebarEmail)
            sidebarEmail.innerText = user.email || '';
        if (sidebarAvatar && currentFullName) {
            sidebarAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentFullName)}&background=ff6b35&color=fff&size=128`;
        }
        // Update Loyalty Section
        const loyaltyPoints = profile.loyalty_points || 0;
        const loyaltyTier = profile.loyalty_tier || 'Bronze';
        
        const tierDisplay = document.getElementById('loyalty-tier-display');
        const pointsDisplay = document.getElementById('loyalty-points-display');
        const progressBar = document.getElementById('loyalty-progress-bar');
        
        if (tierDisplay) tierDisplay.innerText = loyaltyTier;
        if (pointsDisplay) pointsDisplay.innerText = loyaltyPoints;
        
        if (progressBar) {
            let percentage = 0;
            if (loyaltyTier === 'Bronze') percentage = Math.min((loyaltyPoints / 500) * 100, 100);
            else if (loyaltyTier === 'Silver') percentage = Math.min(((loyaltyPoints - 500) / 1000) * 100, 100);
            else percentage = 100;
            progressBar.style.width = `${percentage}%`;
        }
    }
    // Save Profile Info
    document.getElementById('save-profile-btn')?.addEventListener('click', async (e) => {
        e.preventDefault();
        const fullName = document.getElementById('profile-name').value;
        const nameParts = fullName.trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        const email = document.getElementById('profile-email').value;
        const phone = document.getElementById('profile-phone').value;
        const dob = document.getElementById('profile-dob').value;
        const address = document.getElementById('profile-address').value;

        let emailMessage = "";
        if (email !== user.email) {
            const { error: authError } = await supabaseClient.auth.updateUser({ email: email });
            if (authError) {
                alert("Error updating email: " + authError.message);
                return;
            }
            emailMessage = "An email confirmation has been sent. Please check your inbox to confirm the new email. ";
        }

        const { error } = await supabaseClient
            .from('profiles')
            .update({
            first_name: firstName,
            last_name: lastName,
            phone: phone,
            dob: dob,
            address: address
        })
            .eq('id', userId);
        if (error) {
            alert("Error saving profile: " + error.message);
        }
        else {
            alert(emailMessage + "Profile saved successfully!");
            loadProfile(); // Reload to sync sidebar
        }
    });
    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        window.location.href = 'index.html';
    });
    // Load Bookings
    async function loadBookings() {
        // Cab Bookings
        const { data: cabs } = await supabaseClient.from('cab_bookings').select('*').eq('user_id', userId).order('created_at', { ascending: false });
        
        // Package Bookings
        const { data: packages } = await supabaseClient.from('bookings').select('*, travel_packages(title)').eq('user_id', userId).order('created_at', { ascending: false });
        
        // Render Active Bookings
        const activeContainerList = document.getElementById('active-bookings-list');
        if (activeContainerList) {
            activeContainerList.innerHTML = '';
            
            const hasCabs = cabs && cabs.length > 0;
            const hasPackages = packages && packages.length > 0;
            
            if (hasCabs || hasPackages) {
                if (hasCabs) {
                    cabs.forEach(cab => {
                        const cabDate = new Date(cab.pickup_date).toLocaleString();
                    const bookingHtml = `
                    <div class="border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden hover:shadow-md transition-shadow mb-6">
                        <div class="bg-gray-50 dark:bg-slate-900 p-4 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <span class="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded uppercase tracking-wide">Cab Booking</span>
                                <span class="text-xs font-bold text-gray-500 dark:text-gray-400 ml-2">ID: ${cab.id.substring(0, 8)}...</span>
                            </div>
                            <div class="text-right">
                                <p class="text-xs font-semibold text-green-600 capitalize">Status: ${cab.status}</p>
                            </div>
                        </div>
                        <div class="p-5">
                            <div class="flex flex-col md:flex-row gap-6">
                                <div class="flex-1">
                                    <h3 class="font-bold text-lg text-brand-blue dark:text-white mb-2">${cab.pickup_location} to ${cab.dropoff_location}</h3>
                                    <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-1">
                                        <svg class="w-4 h-4 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                        ${cabDate}
                                    </div>
                                    <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-4">
                                        <svg class="w-4 h-4 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        ${cab.vehicle_type || 'Cab'}
                                    </div>
                                </div>
                                <div class="w-full md:w-64 flex flex-col justify-center gap-2">
                                    <a href="track-cab.html?booking_id=${cab.id}" class="w-full bg-brand-orange hover:bg-orange-600 text-white text-sm font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                                        Live Track Cab
                                    </a>
                                    <button onclick="window.downloadInvoice('${cab.id}', 'Cab', '${cab.pickup_location} to ${cab.dropoff_location}', '${cab.vehicle_type}')" class="w-full bg-brand-light hover:bg-gray-200 text-brand-blue text-sm font-bold py-2 rounded-xl shadow-sm transition-colors border border-gray-200 dark:border-slate-700">Download Invoice</button>
                                    ${cab.status !== 'cancelled' && cab.status !== 'cancellation_requested' && cab.status !== 'completed' ? `<button onclick="window.requestCancellation('${cab.id}', 'cab')" class="w-full text-red-500 hover:text-red-700 text-sm font-bold py-2 transition-colors">Request Cancellation</button>` : ''}
                                </div>
                            </div>
                        </div>
                    </div>`;
                    activeContainerList.innerHTML += bookingHtml;
                });
                }
                
                if (hasPackages) {
                    packages.forEach(pkg => {
                        const startDate = new Date(pkg.start_date).toLocaleDateString();
                        const pkgTitle = pkg.travel_packages ? pkg.travel_packages.title : 'Custom Package';
                        const bookingHtml = `
                        <div class="border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden hover:shadow-md transition-shadow mb-6">
                            <div class="bg-gray-50 dark:bg-slate-900 p-4 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <span class="bg-green-100 text-green-800 text-xs font-bold px-2.5 py-1 rounded uppercase tracking-wide">Tour Package</span>
                                    <span class="text-xs font-bold text-gray-500 dark:text-gray-400 ml-2">ID: ${pkg.id.substring(0, 8)}...</span>
                                </div>
                                <div class="text-right">
                                    <p class="text-xs font-semibold text-green-600 capitalize">Status: ${pkg.status}</p>
                                </div>
                            </div>
                            <div class="p-5">
                                <div class="flex flex-col md:flex-row gap-6">
                                    <div class="flex-1">
                                        <h3 class="font-bold text-lg text-brand-blue dark:text-white mb-2">${pkgTitle}</h3>
                                        <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-1">
                                            <svg class="w-4 h-4 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            ${startDate}
                                        </div>
                                        <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-4">
                                            <svg class="w-4 h-4 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                            ${pkg.travelers} Travelers
                                        </div>
                                    </div>
                                    <div class="w-full md:w-64 flex flex-col justify-center gap-2">
                                        <a href="package-details.html?id=${pkg.package_id}" class="block w-full text-center bg-brand-blue hover:bg-blue-900 text-white text-sm font-bold py-3 rounded-xl shadow-sm transition-colors border border-brand-blue">
                                            View Details
                                        </a>
                                        <button onclick="window.downloadInvoice('${pkg.id}', 'Package', '${pkgTitle.replace(/'/g, "\\'")}', '${pkg.total_price}')" class="w-full bg-brand-light hover:bg-gray-200 text-brand-blue text-sm font-bold py-2 rounded-xl shadow-sm transition-colors border border-gray-200 dark:border-slate-700">Download Invoice</button>
                                        ${pkg.status !== 'cancelled' && pkg.status !== 'cancellation_requested' && pkg.status !== 'completed' ? `<button onclick="window.requestCancellation('${pkg.id}', 'package')" class="w-full text-red-500 hover:text-red-700 text-sm font-bold py-2 transition-colors">Request Cancellation</button>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>`;
                        activeContainerList.innerHTML += bookingHtml;
                    });
                }
            } else {
                activeContainerList.innerHTML = '<p class="text-gray-500 dark:text-gray-400">No active bookings found.</p>';
            }
        }
    }
    // Load Badges
    async function loadBadges() {
        const { data: userBadges, error } = await supabaseClient
            .from('user_badges')
            .select('earned_at, badges (name, description, icon_svg)')
            .eq('user_id', userId);
            
        const badgesContainer = document.getElementById('badges-container');
        if (!badgesContainer) return;
        
        badgesContainer.innerHTML = '';
        
        if (error || !userBadges || userBadges.length === 0) {
            badgesContainer.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-sm col-span-full">Complete your first booking to earn badges!</p>';
            return;
        }
        
        userBadges.forEach(ub => {
            const badge = ub.badges;
            const earnedDate = new Date(ub.earned_at).toLocaleDateString();
            const badgeHtml = `
            <div class="bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-xl p-4 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                <div class="w-16 h-16 bg-white dark:bg-slate-800 rounded-full shadow-sm flex items-center justify-center mb-3">
                    ${badge.icon_svg}
                </div>
                <h4 class="font-bold text-gray-800 dark:text-gray-100 text-sm mb-1">${badge.name}</h4>
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-2">${badge.description}</p>
                <span class="text-[10px] font-bold text-brand-orange uppercase tracking-wider bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">Earned ${earnedDate}</span>
            </div>`;
            badgesContainer.innerHTML += badgeHtml;
        });
    }

    await loadProfile();
    await loadBookings();
    await loadBadges();
}

// Global functions for inline onclick handlers
window.downloadInvoice = function(bookingId, type, title, detail) {
    if (!window.jspdf) {
        alert("Invoice generator is loading, please try again in a moment.");
        return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Brand Header
    doc.setFillColor(11, 46, 89); // brand-blue
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("Ramji Tour and Travel", 105, 20, { align: "center" });

    // Invoice Details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.text("Booking Invoice / Receipt", 105, 50, { align: "center" });
    
    doc.setFontSize(12);
    doc.text(`Booking ID: ${bookingId}`, 20, 70);
    doc.text(`Type: ${type}`, 20, 80);
    doc.text(`Details: ${title}`, 20, 90);
    doc.text(`Price/Value: ${detail}`, 20, 100);
    
    doc.text(`Date Issued: ${new Date().toLocaleDateString()}`, 20, 120);
    
    doc.text("Thank you for choosing Ramji Tour and Travel!", 105, 140, { align: "center" });
    
    doc.save(`Invoice_${bookingId}.pdf`);
};

window.requestCancellation = async function(bookingId, type) {
    const reason = prompt("Please provide a reason for cancellation:");
    if (reason === null) return; // User cancelled prompt
    
    if (reason.trim() === '') {
        alert("Cancellation reason is required.");
        return;
    }
    
    const table = type === 'cab' ? 'cab_bookings' : 'bookings';
    
    const { error } = await supabaseClient
        .from(table)
        .update({ status: 'cancellation_requested', cancellation_reason: reason })
        .eq('id', bookingId);
        
    if (error) {
        alert("Error requesting cancellation: " + error.message);
    } else {
        alert("Cancellation request submitted successfully. We will process it shortly.");
        window.location.reload();
    }
};
document.addEventListener('DOMContentLoaded', initProfile);
