import { supabaseClient } from './supabase-config.js';
export async function submitCabBooking() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        alert("You must be logged in to book a cab.");
        // Optionally trigger auth modal
        const authModal = document.getElementById('auth-modal');
        if (authModal)
            authModal.classList.remove('hidden');
        return;
    }
    const userId = session.user.id;
    // Gather data
    const pickupLocation = document.querySelectorAll('input[type="text"]')[0].value;
    const dropoffLocation = document.querySelectorAll('input[type="text"]')[1].value;
    const pickupDate = document.querySelector('input[type="date"]').value;
    const pickupTime = document.querySelector('input[type="time"]').value;
    // Passenger details
    const passengerName = document.querySelectorAll('input[type="text"]')[2].value;
    const contactNumber = document.querySelector('input[type="tel"]').value;
    // Find selected cab
    let selectedCab = "Sedan"; // Default
    const activeCabCard = document.querySelector('.cab-card.border-brand-orange');
    if (activeCabCard) {
        const cabTitle = activeCabCard.querySelector('h3')?.innerText;
        if (cabTitle)
            selectedCab = cabTitle;
    }
    if (!pickupLocation || !dropoffLocation || !pickupDate) {
        alert("Please fill in pickup location, drop-off, and date.");
        return;
    }
    // Extract Cab Price
    let cabPrice = 500; // default
    if (activeCabCard) {
        const priceText = activeCabCard.querySelector('.text-2xl')?.innerText.replace('₹', '').trim();
        if (priceText && !isNaN(parseInt(priceText))) {
            cabPrice = parseInt(priceText);
        }
    }

    if (!pickupLocation || !dropoffLocation || !pickupDate) {
        alert("Please fill in pickup location, drop-off, and date.");
        return;
    }

    try {
        const btn = document.getElementById('submit-cab-booking-btn');
        if (btn) btn.innerText = "Processing...";

        // 1. Call Edge Function to create Razorpay Order
        const { data: orderData, error: orderError } = await supabaseClient.functions.invoke('create-razorpay-order', {
            body: { amount: cabPrice * 100, currency: "INR" } // Amount in paise
        });

        if (orderError) throw orderError;
        if (orderData.error) throw new Error(orderData.error);

        // 2. Open Razorpay Checkout
        const options = {
            key: "rzp_test_T68hrwL667xLxF",
            amount: orderData.amount,
            currency: orderData.currency,
            name: "Ramji Travels",
            description: "Cab Booking: " + selectedCab,
            order_id: orderData.id,
            handler: async function (response) {
                try {
                    // 3. Verify Payment & Save Cab Booking via Edge Function
                    const bookingData = {
                        user_id: userId,
                        pickup_location: pickupLocation,
                        dropoff_location: dropoffLocation,
                        pickup_date: new Date(`${pickupDate}T${pickupTime || '00:00'}`).toISOString(),
                        vehicle_type: selectedCab,
                        status: 'pending' // verified later by webhook or set by verify-razorpay-payment
                    };

                    const { data: verifyData, error: verifyError } = await supabaseClient.functions.invoke('verify-razorpay-payment', {
                        body: {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            booking_type: 'cab',
                            booking_data: bookingData
                        }
                    });

                    if (verifyError || (verifyData && verifyData.error)) {
                        throw new Error(verifyError?.message || verifyData?.error);
                    }

                    // Award Loyalty Points (50 points for Cab Booking)
                    try {
                        const { data: profile } = await supabaseClient.from('profiles').select('loyalty_points').eq('id', userId).single();
                        if (profile) {
                            const newPoints = (profile.loyalty_points || 0) + 50;
                            await supabaseClient.from('profiles').update({ loyalty_points: newPoints }).eq('id', userId);
                        }
                    } catch (pointErr) {
                        console.error("Error updating points:", pointErr);
                    }

                    window.location.href = 'booking-success.html';
                } catch (err) {
                    alert("Payment verification failed: " + err.message);
                    if (btn) btn.innerText = "Proceed to Payment";
                }
            },
            prefill: {
                name: passengerName,
                contact: contactNumber
            },
            theme: {
                color: "#ff6b35"
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response){
            alert("Payment failed: " + response.error.description);
            if (btn) btn.innerText = "Proceed to Payment";
        });
        rzp.open();

    } catch (err) {
        alert("Error creating order: " + err.message);
        const btn = document.getElementById('submit-cab-booking-btn');
        if (btn) btn.innerText = "Proceed to Payment";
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
        }
        else {
            btn.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                Sign In to Book Cab
            `;
        }
    }
});
window.submitCabBooking = submitCabBooking;
