import { supabaseClient } from './supabase-config.js';

async function initAdminDashboard() {
    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
    
    if (!session || sessionError) {
        alert("Authentication required. Redirecting to home.");
        window.location.href = 'index.html';
        return;
    }

    // Verify Admin Role
    const { data: profile, error: profileError } = await supabaseClient
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

    if (profileError || !profile || profile.role !== 'admin') {
        alert("Access Denied: You do not have admin privileges.");
        window.location.href = 'index.html';
        return;
    }

    // Admin is verified, load dashboard
    document.getElementById('loading-state')?.classList.add('hidden');
    document.getElementById('admin-content')?.classList.remove('hidden');
    
    const emailEl = document.getElementById('admin-email');
    if (emailEl) emailEl.textContent = session.user.email || 'Admin';

    // Fetch Stats
    await loadStats();
    await loadRecentBookings();
    await loadRecentCabBookings();
}

async function loadStats() {
    // Note: In a real app with large data, use COUNT() aggregations via RPC.
    // For this template, we fetch and count length.
    const [usersRes, bookingsRes, cabsRes] = await Promise.all([
        supabaseClient.from('profiles').select('id', { count: 'exact' }),
        supabaseClient.from('bookings').select('id, total_price', { count: 'exact' }),
        supabaseClient.from('cab_bookings').select('id', { count: 'exact' })
    ]);

    const usersCount = usersRes.count || 0;
    const bookingsCount = bookingsRes.count || 0;
    const cabsCount = cabsRes.count || 0;
    
    let revenue = 0;
    if (bookingsRes.data) {
        revenue = bookingsRes.data.reduce((acc, curr) => acc + (curr.total_price || 0), 0);
    }

    const setStat = (id: string, val: string | number) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
    };

    setStat('stat-users', usersCount);
    setStat('stat-bookings', bookingsCount);
    setStat('stat-cabs', cabsCount);
    setStat('stat-revenue', `₹${revenue}`);
}

async function loadRecentBookings() {
    const { data, error } = await supabaseClient
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

    if (error) {
        console.error("Error loading bookings", error);
        return;
    }

    const tbody = document.getElementById('table-bookings');
    if (!tbody) return;

    if (!data || data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="px-6 py-4 text-gray-500 italic text-center dark:text-gray-400">No bookings found</td></tr>`;
        return;
    }

    tbody.innerHTML = data.map(b => `
        <tr>
            <td class="px-6 py-4 font-mono text-xs text-gray-600 truncate max-w-[150px] dark:text-gray-300">${b.user_id}</td>
            <td class="px-6 py-4">${new Date(b.created_at).toLocaleDateString()}</td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded text-xs font-bold ${b.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}">
                    ${b.payment_status || 'pending'}
                </span>
            </td>
        </tr>
    `).join('');
}

async function loadRecentCabBookings() {
    const { data, error } = await supabaseClient
        .from('cab_bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

    if (error) {
        console.error("Error loading cab bookings", error);
        return;
    }

    const tbody = document.getElementById('table-cabs');
    if (!tbody) return;

    if (!data || data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="px-6 py-4 text-gray-500 italic text-center dark:text-gray-400">No cab bookings found</td></tr>`;
        return;
    }

    tbody.innerHTML = data.map(b => `
        <tr>
            <td class="px-6 py-4 text-gray-800 dark:text-gray-100">
                <div class="font-bold">${b.pickup_location}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">to ${b.dropoff_location}</div>
            </td>
            <td class="px-6 py-4">${new Date(b.pickup_date).toLocaleDateString()}</td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded text-xs font-bold ${b.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}">
                    ${b.payment_status || 'pending'}
                </span>
            </td>
        </tr>
    `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    initAdminDashboard();

    document.getElementById('admin-logout')?.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        window.location.href = 'index.html';
    });
});
