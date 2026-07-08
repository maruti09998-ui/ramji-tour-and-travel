import { supabaseClient } from './supabase-config.js';

export async function submitContactForm() {
    const name = (document.querySelectorAll('input[type="text"]')[0] as HTMLInputElement).value;
    const email = (document.querySelectorAll('input[type="email"]')[0] as HTMLInputElement).value;
    const message = (document.querySelector('textarea') as HTMLTextAreaElement).value;

    if (!name || !email || !message) {
        alert("Please fill out all fields.");
        return;
    }

    try {
        const { error } = await supabaseClient.from('contact_messages').insert({
            name,
            email,
            message
        });

        if (error) throw error;
        
        alert("Your message has been sent successfully!");
        
        // Reset form
        (document.querySelectorAll('input[type="text"]')[0] as HTMLInputElement).value = '';
        (document.querySelectorAll('input[type="email"]')[0] as HTMLInputElement).value = '';
        (document.querySelector('textarea') as HTMLTextAreaElement).value = '';
        
    } catch (err: any) {
        alert("Error sending message: " + err.message);
    }
}

(window as any).submitContactForm = submitContactForm;
