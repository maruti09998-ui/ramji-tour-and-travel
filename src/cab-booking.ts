import { supabaseClient } from './supabase-config.js';

export async function submitCabBooking() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    alert("You must be logged in to book a cab.");
    // Optionally trigger auth modal
    const authModal = document.getElementById('auth-modal');
    if (authModal) authModal.classList.remove('hidden');
    return;
  }

  const userId = session.user.id;

  // Gather data
  const pickupLocation = (document.querySelectorAll('input[type="text"]')[0] as HTMLInputElement).value;
  const dropoffLocation = (document.querySelectorAll('input[type="text"]')[1] as HTMLInputElement).value;
  const pickupDate = (document.querySelector('input[type="date"]') as HTMLInputElement).value;
  const pickupTime = (document.querySelector('input[type="time"]') as HTMLInputElement).value;
  
  // Passenger details
  const passengerName = (document.querySelectorAll('input[type="text"]')[2] as HTMLInputElement).value;
  const contactNumber = (document.querySelector('input[type="tel"]') as HTMLInputElement).value;
  
  // Find selected cab
  let selectedCab = "Sedan"; // Default
  const activeCabCard = document.querySelector('.cab-card.border-brand-orange');
  if (activeCabCard) {
      const cabTitle = activeCabCard.querySelector('h3')?.innerText;
      if (cabTitle) selectedCab = cabTitle;
  }

  if (!pickupLocation || !dropoffLocation || !pickupDate) {
      alert("Please fill in pickup location, drop-off, and date.");
      return;
  }

  // Simulated Payment Step
  const wantsToPay = confirm(`Simulate Payment for ${selectedCab} Cab Booking?\nThis is a test transaction.`);
  if (!wantsToPay) {
      alert("Payment cancelled.");
      return;
  }

  try {
    const { error } = await supabaseClient.from('cab_bookings').insert({
        user_id: userId,
        pickup_location: pickupLocation,
        dropoff_location: dropoffLocation,
        pickup_date: new Date(`${pickupDate}T${pickupTime || '00:00'}`).toISOString(),
        vehicle_type: selectedCab,
        status: 'pending',
        payment_status: 'paid'
    });

    if (error) throw error;
    
    window.location.href = 'booking-success.html';

  } catch (err: any) {
    alert("Error booking cab: " + err.message);
  }
}

// Update button UI based on auth state
supabaseClient.auth.onAuthStateChange((event, session) => {
    const btn = document.getElementById('submit-cab-booking-btn');
    if (btn) {
        if (session) {
            btn.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                Proceed to Payment (Simulated)
            `;
        } else {
            btn.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                Sign In to Book Cab
            `;
        }
    }
});

(window as any).submitCabBooking = submitCabBooking;
