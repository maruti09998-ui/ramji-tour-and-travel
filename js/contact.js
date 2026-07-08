import { supabaseClient } from './supabase-config.js';

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('btn-contact-submit');
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const message = document.getElementById('contact-message').value.trim();
            
            if (!name || !email || !message) {
                alert("Please fill out all fields.");
                return;
            }

            const originalBtnText = submitBtn.innerText;
            submitBtn.innerText = "Sending...";
            submitBtn.disabled = true;

            try {
                // 1. Save to Supabase
                const { error } = await supabaseClient.from('contact_messages').insert({
                    name,
                    email,
                    message
                });

                if (error) throw error;

                // 2. Format WhatsApp Message
                // Business number provided: 9508220116. Adding country code 91.
                const whatsappNumber = "919508220116";
                const text = `Hello Ramji Travels! \n\nMy name is ${name}.\nMy email is ${email}.\n\nMessage:\n${message}`;
                const encodedText = encodeURIComponent(text);
                
                const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedText}`;

                // Reset form
                contactForm.reset();
                submitBtn.innerText = "Message Sent!";
                
                // 3. Open WhatsApp redirect
                window.open(whatsappUrl, '_blank');
                
                setTimeout(() => {
                    submitBtn.innerText = originalBtnText;
                    submitBtn.disabled = false;
                }, 3000);

            } catch (err) {
                console.error("Error submitting contact form:", err);
                alert("There was an error sending your message. Please try again.");
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
});
