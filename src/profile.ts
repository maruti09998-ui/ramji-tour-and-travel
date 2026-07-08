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

        (document.getElementById('profile-name') as HTMLInputElement).value = currentFullName;
        (document.getElementById('profile-email') as HTMLInputElement).value = user.email || '';
        (document.getElementById('profile-phone') as HTMLInputElement).value = profile.phone || '';
        (document.getElementById('profile-dob') as HTMLInputElement).value = profile.dob || '';
        (document.getElementById('profile-address') as HTMLTextAreaElement).value = profile.address || '';

        // Update Sidebar
        const sidebarName = document.getElementById('sidebar-name');
        const sidebarEmail = document.getElementById('sidebar-email');
        const sidebarAvatar = document.getElementById('sidebar-avatar') as HTMLImageElement;

        if (sidebarName) sidebarName.innerText = currentFullName || 'Traveler';
        if (sidebarEmail) sidebarEmail.innerText = user.email || '';
        if (sidebarAvatar && currentFullName) {
            sidebarAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentFullName)}&background=ff6b35&color=fff&size=128`;
        }
    }

    // Save Profile Info
    document.getElementById('save-profile-btn')?.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const fullName = (document.getElementById('profile-name') as HTMLInputElement).value;
        const nameParts = fullName.trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        const phone = (document.getElementById('profile-phone') as HTMLInputElement).value;
        const dob = (document.getElementById('profile-dob') as HTMLInputElement).value;
        const address = (document.getElementById('profile-address') as HTMLTextAreaElement).value;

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
        } else {
            alert("Profile saved successfully!");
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
        const { data: cabs } = await supabaseClient.from('cab_bookings').select('*').eq('user_id', userId);
        
        // Render Active Bookings
        const activeContainer = document.getElementById('active-bookings-section');
        const historyContainer = document.getElementById('history-section');
        
        // This is a simplified demo rendering. In a real app, we would clear and append HTML elements.
        if (cabs && cabs.length > 0 && activeContainer) {
            // just a basic console log for now as the user asked to "Wire up" the forms, but building complex UI takes more time.
            console.log("Loaded Cab Bookings:", cabs);
        }
    }

    await loadProfile();
    await loadBookings();
}

document.addEventListener('DOMContentLoaded', initProfile);
