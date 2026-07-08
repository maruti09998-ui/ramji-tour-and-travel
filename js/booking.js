import { supabaseClient } from './supabase-config.js';
import { fetchDestinations, fetchPackages } from './data-fetcher.js';

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const targetId = urlParams.get('pkg') || urlParams.get('dest') || urlParams.get('package');
    
    if (targetId) {
        try {
            const [destinations, packages] = await Promise.all([
                fetchDestinations(),
                fetchPackages()
            ]);
            
            const allItems = [...destinations, ...packages];
            const item = allItems.find(i => String(i.id) === targetId);
            
            if (item) {
                // Drop location is the second input in step-1
                const inputs = document.getElementById('step-1')?.querySelectorAll('input');
                if (inputs && inputs[1]) {
                    inputs[1].value = item.title;
                }
            }
        } catch (e) {
            console.error('Error prefilling drop location:', e);
        }
    }
});

export async function submitBooking() {
    // Validate session
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        alert("You must be logged in to book.");
        return false;
    }
    const userId = session.user.id;
    
    // Gather data from Step 1
    const inputs = document.getElementById('step-1')?.querySelectorAll('input, select');
    const from = inputs[0].value;
    const to = inputs[1].value;
    const date = inputs[2].value;
    const people = parseInt(inputs[3].value);
    const cabType = inputs[4].value;
    
    // Gather data from Step 2
    const name = (document.getElementById('step-2')?.querySelectorAll('input')[0]).value;
    const phone = (document.getElementById('step-2')?.querySelectorAll('input')[1]).value;
    const email = (document.getElementById('step-2')?.querySelectorAll('input')[2]).value;
    
    // Gather data from Step 3 (Package)
    let packageTier = 'Basic';
    let pricePerPerson = 1000;
    const radios = document.getElementById('step-3')?.querySelectorAll('input[type="radio"]');
    
    if (radios[1]?.checked) {
        packageTier = 'Ordinary';
        pricePerPerson = 2500;
    } else if (radios[2]?.checked) {
        packageTier = 'Luxury';
        pricePerPerson = 5000;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const packageId = urlParams.get('package');
    const isCustom = urlParams.get('custom_itinerary') === 'true';
    const customBudget = parseInt(urlParams.get('budget')) || 0;

    // Dynamic Price Calculation
    let totalPrice = 500; // base cab price
    if (isCustom && customBudget > 0) {
        totalPrice = customBudget * people;
    } else if (packageId) {
        totalPrice = pricePerPerson * people;
    }

    try {
        const btn = document.getElementById('payment-btn');
        if (btn) btn.innerText = "Processing...";

        // 1. Update Profile with phone if missing
        await supabaseClient.from('profiles').update({ phone: phone }).eq('id', userId);

        // 2. Call Edge Function to create Razorpay Order
        const { data: orderData, error: orderError } = await supabaseClient.functions.invoke('create-razorpay-order', {
            body: { amount: totalPrice * 100, currency: "INR" } // Amount in paise
        });

        if (orderError) throw orderError;
        if (orderData.error) throw new Error(orderData.error);

        // 3. Open Razorpay Checkout
        const options = {
            key: "rzp_test_T68hrwL667xLxF",
            amount: orderData.amount,
            currency: orderData.currency,
            name: "Ramji Travels",
            description: isCustom ? "Custom Itinerary Booking" : (packageId ? `Package Booking (${packageTier})` : "Cab Booking"),
            order_id: orderData.id,
            handler: async function (response) {
                try {
                    // 4. Verify Payment & Save Booking via Edge Function
                    const bookingType = (packageId || isCustom) ? 'package' : 'cab';
                    const bookingData = (packageId || isCustom) ? {
                        user_id: userId,
                        package_id: packageId || null,
                        start_date: date,
                        end_date: date, // Should calculate duration ideally
                        travelers: people,
                        total_price: totalPrice
                    } : {
                        user_id: userId,
                        pickup_location: from,
                        dropoff_location: to,
                        pickup_date: new Date(date).toISOString(),
                        vehicle_type: cabType,
                        status: 'pending'
                    };

                    const { data: verifyData, error: verifyError } = await supabaseClient.functions.invoke('verify-razorpay-payment', {
                        body: {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            booking_type: bookingType,
                            booking_data: bookingData
                        }
                    });

                    if (verifyError || (verifyData && verifyData.error)) {
                        throw new Error(verifyError?.message || verifyData?.error);
                    }

                    window.location.href = 'booking-success.html';
                } catch (err) {
                    alert("Payment verification failed: " + err.message);
                    if (btn) btn.innerText = "Confirm Booking";
                }
            },
            prefill: {
                name: name,
                email: email,
                contact: phone
            },
            theme: {
                color: "#ff6b35"
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response){
            alert("Payment failed: " + response.error.description);
            if (btn) btn.innerText = "Confirm Booking";
        });
        rzp.open();
        return true;
    } catch (err) {
        alert("Error creating order: " + err.message);
        const btn = document.getElementById('payment-btn');
        if (btn) btn.innerText = "Confirm Booking";
        return false;
    }
}
window.submitBooking = submitBooking;
