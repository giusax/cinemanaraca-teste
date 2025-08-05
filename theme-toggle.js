// ===== THEME TOGGLE FUNCTIONALITY =====

// Theme management
class ThemeManager {
    constructor() {
        this.currentTheme = 'dark'; // Default theme
        this.themeToggleBtn = null;
        this.body = document.body;
        
        this.init();
    }
    
    init() {
        // Get saved theme from localStorage or use default
        this.currentTheme = localStorage.getItem('cinema-naraca-theme') || 'dark';
        
        // Apply saved theme
        this.applyTheme(this.currentTheme);
        
        // Initialize theme toggle button
        this.initThemeToggle();
        
        // Listen for system theme changes
        this.listenForSystemThemeChanges();
    }
    
    initThemeToggle() {
        this.themeToggleBtn = document.getElementById('theme-toggle');
        
        if (this.themeToggleBtn) {
            // Set initial icon
            this.updateToggleIcon();
            
            // Add click event listener
            this.themeToggleBtn.addEventListener('click', () => {
                this.toggleTheme();
            });
            
            // Add keyboard support
            this.themeToggleBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleTheme();
                }
            });
        }
    }
    
    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        
        // Add visual feedback
        this.addToggleAnimation();
    }
    
    setTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme(theme);
        this.saveTheme(theme);
        this.updateToggleIcon();
        
        // Dispatch custom event for other components
        this.dispatchThemeChangeEvent(theme);
    }
    
    applyTheme(theme) {
        // Set data-theme attribute on body
        this.body.setAttribute('data-theme', theme);
        
        // Update meta theme-color for mobile browsers
        this.updateMetaThemeColor(theme);
        
        // Apply theme-specific styles to navbar
        this.updateNavbarTheme(theme);
    }
    
    updateMetaThemeColor(theme) {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        
        const color = theme === 'dark' ? '#000000' : '#FFFFFF';
        metaThemeColor.content = color;
    }
    
    updateNavbarTheme(theme) {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            if (theme === 'light') {
                navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
                navbar.style.borderBottom = '1px solid var(--border-color)';
            } else {
                navbar.style.backgroundColor = 'rgba(0, 0, 0, 0.95)';
                navbar.style.borderBottom = 'none';
            }
        }
    }
    
    updateToggleIcon() {
        if (this.themeToggleBtn) {
            const icon = this.themeToggleBtn.querySelector('i');
            if (icon) {
                if (this.currentTheme === 'dark') {
                    icon.className = 'fas fa-sun';
                    this.themeToggleBtn.setAttribute('aria-label', 'Alternar para tema claro');
                } else {
                    icon.className = 'fas fa-moon';
                    this.themeToggleBtn.setAttribute('aria-label', 'Alternar para tema escuro');
                }
            }
        }
    }
    
    addToggleAnimation() {
        if (this.themeToggleBtn) {
            this.themeToggleBtn.style.transform = 'rotate(360deg)';
            this.themeToggleBtn.style.transition = 'transform 0.5s ease';
            
            setTimeout(() => {
                this.themeToggleBtn.style.transform = 'rotate(0deg)';
                setTimeout(() => {
                    this.themeToggleBtn.style.transition = '';
                }, 500);
            }, 500);
        }
    }
    
    saveTheme(theme) {
        try {
            localStorage.setItem('cinema-naraca-theme', theme);
        } catch (error) {
            console.warn('Could not save theme preference:', error);
        }
    }
    
    listenForSystemThemeChanges() {
        // Listen for system theme changes
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            
            mediaQuery.addEventListener('change', (e) => {
                // Only auto-switch if user hasn't manually set a preference
                if (!localStorage.getItem('cinema-naraca-theme')) {
                    const systemTheme = e.matches ? 'dark' : 'light';
                    this.setTheme(systemTheme);
                }
            });
        }
    }
    
    dispatchThemeChangeEvent(theme) {
        const event = new CustomEvent('themeChanged', {
            detail: { theme: theme }
        });
        document.dispatchEvent(event);
    }
    
    // Public method to get current theme
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    // Public method to check if dark theme is active
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }
    
    // Public method to check if light theme is active
    isLightTheme() {
        return this.currentTheme === 'light';
    }
}

// Theme-aware component updates
class ThemeAwareComponents {
    constructor(themeManager) {
        this.themeManager = themeManager;
        this.init();
    }
    
    init() {
        // Listen for theme changes
        document.addEventListener('themeChanged', (e) => {
            this.updateComponents(e.detail.theme);
        });
        
        // Initial update
        this.updateComponents(this.themeManager.getCurrentTheme());
    }
    
    updateComponents(theme) {
        this.updateScrollbar(theme);
        this.updateSelectionColors(theme);
        this.updatePlaceholderStyles(theme);
    }
    
    updateScrollbar(theme) {
        // Create or update scrollbar styles
        let scrollbarStyles = document.getElementById('scrollbar-styles');
        
        if (!scrollbarStyles) {
            scrollbarStyles = document.createElement('style');
            scrollbarStyles.id = 'scrollbar-styles';
            document.head.appendChild(scrollbarStyles);
        }
        
        const scrollbarCSS = theme === 'dark' ? `
            ::-webkit-scrollbar {
                width: 8px;
            }
            ::-webkit-scrollbar-track {
                background: #111111;
            }
            ::-webkit-scrollbar-thumb {
                background: #333333;
                border-radius: 4px;
            }
            ::-webkit-scrollbar-thumb:hover {
                background: #555555;
            }
        ` : `
            ::-webkit-scrollbar {
                width: 8px;
            }
            ::-webkit-scrollbar-track {
                background: #f1f1f1;
            }
            ::-webkit-scrollbar-thumb {
                background: #c1c1c1;
                border-radius: 4px;
            }
            ::-webkit-scrollbar-thumb:hover {
                background: #a8a8a8;
            }
        `;
        
        scrollbarStyles.textContent = scrollbarCSS;
    }
    
    updateSelectionColors(theme) {
        // Create or update selection styles
        let selectionStyles = document.getElementById('selection-styles');
        
        if (!selectionStyles) {
            selectionStyles = document.createElement('style');
            selectionStyles.id = 'selection-styles';
            document.head.appendChild(selectionStyles);
        }
        
        const selectionCSS = theme === 'dark' ? `
            ::selection {
                background-color: rgba(255, 107, 53, 0.3);
                color: #E5E5E5;
            }
            ::-moz-selection {
                background-color: rgba(255, 107, 53, 0.3);
                color: #E5E5E5;
            }
        ` : `
            ::selection {
                background-color: rgba(255, 107, 53, 0.2);
                color: #2C2C2C;
            }
            ::-moz-selection {
                background-color: rgba(255, 107, 53, 0.2);
                color: #2C2C2C;
            }
        `;
        
        selectionStyles.textContent = selectionCSS;
    }
    
    updatePlaceholderStyles(theme) {
        // Update placeholder colors for form inputs
        const inputs = document.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            if (theme === 'dark') {
                input.style.setProperty('--placeholder-color', '#808080');
            } else {
                input.style.setProperty('--placeholder-color', '#999999');
            }
        });
    }
}

// Theme transition effects
class ThemeTransitions {
    constructor() {
        this.transitionDuration = 300; // milliseconds
        this.init();
    }
    
    init() {
        document.addEventListener('themeChanged', (e) => {
            this.addTransitionEffect();
        });
    }
    
    addTransitionEffect() {
        // Add transition class to body
        document.body.classList.add('theme-transitioning');
        
        // Remove transition class after animation
        setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, this.transitionDuration);
    }
}

// Theme persistence across page reloads
class ThemePersistence {
    constructor(themeManager) {
        this.themeManager = themeManager;
        this.init();
    }
    
    init() {
        // Apply theme immediately to prevent flash
        this.applyThemeImmediately();
        
        // Listen for storage changes (for multi-tab sync)
        window.addEventListener('storage', (e) => {
            if (e.key === 'cinema-naraca-theme' && e.newValue) {
                this.themeManager.setTheme(e.newValue);
            }
        });
    }
    
    applyThemeImmediately() {
        const savedTheme = localStorage.getItem('cinema-naraca-theme') || 'dark';
        document.body.setAttribute('data-theme', savedTheme);
    }
}

// Initialize theme system
let themeManager;
let themeAwareComponents;
let themeTransitions;
let themePersistence;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme manager
    themeManager = new ThemeManager();
    
    // Initialize theme-aware components
    themeAwareComponents = new ThemeAwareComponents(themeManager);
    
    // Initialize theme transitions
    themeTransitions = new ThemeTransitions();
    
    // Initialize theme persistence
    themePersistence = new ThemePersistence(themeManager);
    
    console.log('Theme system initialized successfully!');
});

// Apply theme immediately (before DOM ready) to prevent flash
(function() {
    const savedTheme = localStorage.getItem('cinema-naraca-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

// Add transition styles
const themeTransitionStyles = document.createElement('style');
themeTransitionStyles.textContent = `
    .theme-transitioning * {
        transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
    }
    
    .theme-transitioning *:before,
    .theme-transitioning *:after {
        transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
    }
`;
document.head.appendChild(themeTransitionStyles);

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ThemeManager, ThemeAwareComponents, ThemeTransitions, ThemePersistence };
}

// Global theme utilities
window.CinemaTheme = {
    getCurrentTheme: () => themeManager ? themeManager.getCurrentTheme() : 'dark',
    setTheme: (theme) => themeManager ? themeManager.setTheme(theme) : null,
    toggleTheme: () => themeManager ? themeManager.toggleTheme() : null,
    isDarkTheme: () => themeManager ? themeManager.isDarkTheme() : true,
    isLightTheme: () => themeManager ? themeManager.isLightTheme() : false
};

console.log('Cinema na Raça - Theme Toggle loaded successfully!');

