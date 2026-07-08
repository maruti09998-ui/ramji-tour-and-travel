import { supabaseClient } from './supabase-config.js';

export async function submitBooking() {
  // Validate session
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    alert("You must be logged in to book.");
    return false;
  }

  const userId = session.user.id;

  // Gather data from Step 1
  const inputs = document.getElementById('step-1')?.querySelectorAll('input, select') as NodeListOf<HTMLInputElement | HTMLSelectElement>;
  const from = inputs[0].value;
  const to = inputs[1].value;
  const date = inputs[2].value;
  const people = parseInt(inputs[3].value);
  const cabType = inputs[4].value;

  // Gather data from Step 2
  const name = (document.getElementById('step-2')?.querySelectorAll('input')[0] as HTMLInputElement).value;
  const phone = (document.getElementById('step-2')?.querySelectorAll('input')[1] as HTMLInputElement).value;
  const email = (document.getElementById('step-2')?.querySelectorAll('input')[2] as HTMLInputElement).value;

  // Gather data from Step 3 (Package)
  let packageTier = 'Basic';
  const radios = document.getElementById('step-3')?.querySelectorAll('input[type="radio"]') as NodeListOf<HTMLInputElement>;
  if (radios[1].checked) packageTier = 'Ordinary';
  if (radios[2].checked) packageTier = 'Luxury';

  try {
    // 1. Update Profile with phone if missing
    await supabaseClient.from('profiles').update({ phone: phone }).eq('id', userId);

    // Simulated Payment Alert
    alert("Processing simulated payment...");

    // 2. Insert Cab Booking
    const { error: cabError } = await supabaseClient.from('cab_bookings').insert({
        user_id: userId,
        pickup_location: from,
        dropoff_location: to,
        pickup_date: new Date(date).toISOString(),
        vehicle_type: cabType,
        status: 'pending',
        payment_status: 'paid'
    });

    if (cabError) throw cabError;

    // 3. Since there isn't a specific package selected by ID from this form, 
    // we would ideally look up a package ID. For now, we will just use the cab booking.
    // If the user selected a specific package from packages.html, it would pass ?package=id
    const urlParams = new URLSearchParams(window.location.search);
    const packageId = urlParams.get('package');

    if (packageId) {
       const { error: bookingError } = await supabaseClient.from('bookings').insert({
          user_id: userId,
          package_id: packageId,
          start_date: date,
          end_date: date, // Needs to be calculated based on duration
          travelers: people,
          total_price: 1000, // Placeholder, should calculate from tier
          payment_status: 'paid'
       });
       if (bookingError) throw bookingError;
    }

    window.location.href = 'booking-success.html';
    return true;
  } catch (err: any) {
    alert("Error saving booking: " + err.message);
    return false;
  }
}

(window as any).submitBooking = submitBooking;
