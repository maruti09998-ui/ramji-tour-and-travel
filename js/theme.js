// Dark Theme Initialization and Logic
// This script runs early in the <head> to prevent FOUC (Flash of Unstyled Content)

function getInitialTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        return 'dark';
    }
    if (localStorage.getItem('theme') === 'light') {
        return 'light';
    }
    // If no preference is stored, fallback to system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
    }
    return 'light';
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
    } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
    }
}

// Initial application
const currentTheme = getInitialTheme();
applyTheme(currentTheme);

// DOM Content Loaded to attach event listeners
document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
    const sunIcons = document.querySelectorAll('.theme-icon-sun');
    const moonIcons = document.querySelectorAll('.theme-icon-moon');

    function updateIcons(theme) {
        if (theme === 'dark') {
            sunIcons.forEach(icon => icon.classList.remove('hidden'));
            moonIcons.forEach(icon => icon.classList.add('hidden'));
        } else {
            sunIcons.forEach(icon => icon.classList.add('hidden'));
            moonIcons.forEach(icon => icon.classList.remove('hidden'));
        }
    }
    
    // Initial icon state
    updateIcons(getInitialTheme());

    themeToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const isDark = document.documentElement.classList.contains('dark');
            const newTheme = isDark ? 'light' : 'dark';
            
            localStorage.setItem('theme', newTheme);
            applyTheme(newTheme);
            updateIcons(newTheme);
        });
    });
});
