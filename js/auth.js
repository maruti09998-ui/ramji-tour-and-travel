import { supabaseClient } from './supabase-config.js';
export async function signUp(email, password, firstName, lastName) {
    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: {
                first_name: firstName,
                last_name: lastName
            }
        }
    });
    if (error)
        throw error;
    return data;
}
export async function signIn(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });
    if (error)
        throw error;
    return data;
}
export async function signOut() {
    const { error } = await supabaseClient.auth.signOut();
    if (error)
        throw error;
}
export async function resetPassword(email) {
    const { data, error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password.html`,
    });
    if (error)
        throw error;
    return data;
}
export function initAuthUI() {
    const updateAuthUI = (session) => {
        const loginBtn = document.getElementById('login-btn');
        const profileBtn = document.getElementById('profile-btn');
        if (session) {
            if (loginBtn)
                loginBtn.classList.add('hidden');
            if (profileBtn)
                profileBtn.classList.remove('hidden');
        }
        else {
            if (loginBtn)
                loginBtn.classList.remove('hidden');
            if (profileBtn)
                profileBtn.classList.add('hidden');
        }
    };
    // Check initial session
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
        updateAuthUI(session);
    });
    // Listen for changes
    supabaseClient.auth.onAuthStateChange((event, session) => {
        updateAuthUI(session);
    });
    const form = document.getElementById('auth-form');
    const toggleBtn = document.getElementById('auth-toggle-btn');
    const toggleText = document.getElementById('auth-toggle-text');
    const title = document.getElementById('auth-title');
    const submitBtn = document.getElementById('auth-submit');
    const signupFields = document.getElementById('signup-fields');
    let isLogin = true;
    if (toggleBtn && title && submitBtn && signupFields && toggleText) {
        toggleBtn.addEventListener('click', () => {
            isLogin = !isLogin;
            if (isLogin) {
                title.textContent = 'Welcome Back';
                submitBtn.textContent = 'Login';
                toggleText.textContent = "Don't have an account?";
                toggleBtn.textContent = 'Sign Up';
                signupFields.classList.add('hidden');
                const firstName = document.getElementById('auth-first-name');
                const lastName = document.getElementById('auth-last-name');
                if (firstName)
                    firstName.removeAttribute('required');
                if (lastName)
                    lastName.removeAttribute('required');
            }
            else {
                title.textContent = 'Create an Account';
                submitBtn.textContent = 'Sign Up';
                toggleText.textContent = 'Already have an account?';
                toggleBtn.textContent = 'Login';
                signupFields.classList.remove('hidden');
                const firstName = document.getElementById('auth-first-name');
                const lastName = document.getElementById('auth-last-name');
                if (firstName)
                    firstName.setAttribute('required', 'true');
                if (lastName)
                    lastName.setAttribute('required', 'true');
            }
        });
    }
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('auth-email').value;
            const password = document.getElementById('auth-password').value;
            try {
                if (isLogin) {
                    await signIn(email, password);
                    alert('Logged in successfully!');
                    hideLoginModal();
                }
                else {
                    const firstName = document.getElementById('auth-first-name').value;
                    const lastName = document.getElementById('auth-last-name').value;
                    await signUp(email, password, firstName, lastName);
                    alert('Signed up successfully! Please check your email.');
                    hideLoginModal();
                }
            }
            catch (error) {
                alert(error.message);
            }
        });
    }
}
function showLoginModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}
export function hideLoginModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}
// Ensure init is called
document.addEventListener('DOMContentLoaded', initAuthUI);
