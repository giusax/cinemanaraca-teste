// ===== FORMS MANAGEMENT =====

// Form validation and submission handler
class FormManager {
    constructor() {
        this.forms = new Map();
        this.validationRules = new Map();
        this.init();
    }
    
    init() {
        this.setupValidationRules();
        this.initializeForms();
        this.setupGlobalFormHandlers();
    }
    
    setupValidationRules() {
        // Email validation
        this.validationRules.set('email', {
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Por favor, insira um e-mail válido'
        });
        
        // Phone validation (Brazilian format)
        this.validationRules.set('phone', {
            pattern: /^(\(?\d{2}\)?\s?)?(\d{4,5})-?(\d{4})$/,
            message: 'Por favor, insira um telefone válido'
        });
        
        // Name validation
        this.validationRules.set('name', {
            pattern: /^[a-zA-ZÀ-ÿ\s]{2,50}$/,
            message: 'Nome deve conter apenas letras e ter entre 2 e 50 caracteres'
        });
        
        // URL validation
        this.validationRules.set('url', {
            pattern: /^https?:\/\/.+/,
            message: 'Por favor, insira uma URL válida (começando com http:// ou https://)'
        });
    }
    
    initializeForms() {
        const forms = document.querySelectorAll('form');
        
        forms.forEach(form => {
            const formId = form.id;
            if (formId) {
                this.forms.set(formId, {
                    element: form,
                    fields: this.getFormFields(form),
                    isValid: false
                });
                
                this.setupFormValidation(form);
                this.setupFormSubmission(form);
            }
        });
    }
    
    getFormFields(form) {
        const fields = new Map();
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            fields.set(input.name || input.id, {
                element: input,
                isValid: false,
                errorMessage: ''
            });
        });
        
        return fields;
    }
    
    setupFormValidation(form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            // Real-time validation on blur
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            // Clear errors on focus
            input.addEventListener('focus', () => {
                this.clearFieldError(input);
            });
            
            // Real-time validation for email and phone
            if (input.type === 'email' || input.type === 'tel') {
                input.addEventListener('input', this.debounce(() => {
                    this.validateField(input);
                }, 500));
            }
        });
    }
    
    setupFormSubmission(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmission(form);
        });
    }
    
    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name || field.id;
        const isRequired = field.hasAttribute('required');
        
        // Clear previous errors
        this.clearFieldError(field);
        
        // Check if required field is empty
        if (isRequired && !value) {
            this.showFieldError(field, 'Este campo é obrigatório');
            return false;
        }
        
        // Skip validation if field is empty and not required
        if (!value && !isRequired) {
            return true;
        }
        
        // Validate based on field type
        let isValid = true;
        let errorMessage = '';
        
        switch (field.type) {
            case 'email':
                const emailRule = this.validationRules.get('email');
                if (!emailRule.pattern.test(value)) {
                    isValid = false;
                    errorMessage = emailRule.message;
                }
                break;
                
            case 'tel':
                const phoneRule = this.validationRules.get('phone');
                if (!phoneRule.pattern.test(value)) {
                    isValid = false;
                    errorMessage = phoneRule.message;
                }
                break;
                
            case 'url':
                const urlRule = this.validationRules.get('url');
                if (!urlRule.pattern.test(value)) {
                    isValid = false;
                    errorMessage = urlRule.message;
                }
                break;
                
            case 'number':
                const min = field.getAttribute('min');
                const max = field.getAttribute('max');
                const numValue = parseInt(value);
                
                if (min && numValue < parseInt(min)) {
                    isValid = false;
                    errorMessage = `Valor mínimo é ${min}`;
                } else if (max && numValue > parseInt(max)) {
                    isValid = false;
                    errorMessage = `Valor máximo é ${max}`;
                }
                break;
                
            default:
                // Validate name fields
                if (fieldName.includes('name') || fieldName.includes('nome')) {
                    const nameRule = this.validationRules.get('name');
                    if (!nameRule.pattern.test(value)) {
                        isValid = false;
                        errorMessage = nameRule.message;
                    }
                }
        }
        
        // Show error if validation failed
        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }
        
        return isValid;
    }
    
    showFieldError(field, message) {
        field.classList.add('error');
        field.style.borderColor = 'var(--accent-primary)';
        
        // Remove existing error message
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        
        // Add error message
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = message;
        errorElement.style.cssText = `
            color: var(--accent-primary);
            font-size: 0.875rem;
            margin-top: 0.25rem;
            display: block;
        `;
        
        field.parentNode.appendChild(errorElement);
    }
    
    clearFieldError(field) {
        field.classList.remove('error');
        field.style.borderColor = 'var(--border-color)';
        
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }
    
    validateForm(form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        let isFormValid = true;
        
        inputs.forEach(input => {
            const isFieldValid = this.validateField(input);
            if (!isFieldValid) {
                isFormValid = false;
            }
        });
        
        return isFormValid;
    }
    
    handleFormSubmission(form) {
        const formId = form.id;
        const isValid = this.validateForm(form);
        
        if (!isValid) {
            this.showFormError(form, 'Por favor, corrija os erros antes de enviar');
            return;
        }
        
        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Show loading state
        this.setFormLoading(form, true);
        
        // Handle different form types
        switch (formId) {
            case 'registration-form':
                this.handleRegistrationForm(data, form);
                break;
            case 'casting-form':
                this.handleCastingForm(data, form);
                break;
            case 'newsletter-form':
                this.handleNewsletterForm(data, form);
                break;
            default:
                this.handleGenericForm(data, form);
        }
    }
    
    handleRegistrationForm(data, form) {
        // Simulate API call
        setTimeout(() => {
            this.setFormLoading(form, false);
            this.showFormSuccess(form, 'Inscrição realizada com sucesso! Entraremos em contato em breve.');
            this.resetForm(form);
            
            // Track event (if analytics is available)
            this.trackFormSubmission('registration', data);
        }, 2000);
    }
    
    handleCastingForm(data, form) {
        // Simulate API call
        setTimeout(() => {
            this.setFormLoading(form, false);
            this.showFormSuccess(form, 'Inscrição para casting enviada! Analisaremos seu perfil e retornaremos em breve.');
            this.resetForm(form);
            
            // Track event
            this.trackFormSubmission('casting', data);
        }, 2500);
    }
    
    handleNewsletterForm(data, form) {
        // Simulate API call
        setTimeout(() => {
            this.setFormLoading(form, false);
            this.showFormSuccess(form, 'Inscrição na newsletter realizada com sucesso!');
            this.resetForm(form);
            
            // Track event
            this.trackFormSubmission('newsletter', data);
        }, 1500);
    }
    
    handleGenericForm(data, form) {
        // Generic form handler
        setTimeout(() => {
            this.setFormLoading(form, false);
            this.showFormSuccess(form, 'Formulário enviado com sucesso!');
            this.resetForm(form);
            
            // Track event
            this.trackFormSubmission('generic', data);
        }, 2000);
    }
    
    setFormLoading(form, isLoading) {
        const submitButton = form.querySelector('button[type="submit"]');
        
        if (submitButton) {
            if (isLoading) {
                submitButton.disabled = true;
                submitButton.dataset.originalText = submitButton.textContent;
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
            } else {
                submitButton.disabled = false;
                submitButton.textContent = submitButton.dataset.originalText || 'Enviar';
            }
        }
    }
    
    showFormError(form, message) {
        this.showFormMessage(form, message, 'error');
    }
    
    showFormSuccess(form, message) {
        this.showFormMessage(form, message, 'success');
    }
    
    showFormMessage(form, message, type) {
        // Remove existing messages
        const existingMessage = form.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Create message element
        const messageElement = document.createElement('div');
        messageElement.className = `form-message form-message-${type}`;
        messageElement.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        messageElement.style.cssText = `
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 1rem;
            margin-bottom: 1rem;
            border-radius: 8px;
            background-color: ${type === 'success' ? 'rgba(78, 205, 196, 0.1)' : 'rgba(255, 107, 53, 0.1)'};
            color: ${type === 'success' ? 'var(--accent-secondary)' : 'var(--accent-primary)'};
            border: 1px solid ${type === 'success' ? 'var(--accent-secondary)' : 'var(--accent-primary)'};
        `;
        
        // Insert at the beginning of the form
        form.insertBefore(messageElement, form.firstChild);
        
        // Auto-remove success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 5000);
        }
    }
    
    resetForm(form) {
        form.reset();
        
        // Clear all field errors
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            this.clearFieldError(input);
        });
        
        // Remove form messages after a delay
        setTimeout(() => {
            const formMessage = form.querySelector('.form-message');
            if (formMessage) {
                formMessage.remove();
            }
        }, 5000);
    }
    
    trackFormSubmission(formType, data) {
        // Track form submission for analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', 'form_submit', {
                'form_type': formType,
                'form_data': JSON.stringify(data)
            });
        }
        
        console.log(`Form submitted: ${formType}`, data);
    }
    
    // Utility function for debouncing
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Public methods
    getFormData(formId) {
        const form = document.getElementById(formId);
        if (form) {
            const formData = new FormData(form);
            return Object.fromEntries(formData.entries());
        }
        return null;
    }
    
    validateFormById(formId) {
        const form = document.getElementById(formId);
        if (form) {
            return this.validateForm(form);
        }
        return false;
    }
    
    resetFormById(formId) {
        const form = document.getElementById(formId);
        if (form) {
            this.resetForm(form);
        }
    }
}

// Form field enhancements
class FormEnhancements {
    constructor() {
        this.init();
    }
    
    init() {
        this.setupFieldEnhancements();
        this.setupSelectEnhancements();
        this.setupTextareaEnhancements();
    }
    
    setupFieldEnhancements() {
        const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"]');
        
        inputs.forEach(input => {
            // Add floating label effect
            this.addFloatingLabel(input);
            
            // Add input formatting
            this.addInputFormatting(input);
        });
    }
    
    addFloatingLabel(input) {
        const label = input.parentNode.querySelector('label');
        if (label) {
            // Add floating label styles
            label.style.cssText = `
                position: absolute;
                top: 50%;
                left: 1rem;
                transform: translateY(-50%);
                transition: all 0.3s ease;
                pointer-events: none;
                color: var(--text-secondary);
                background-color: var(--bg-primary);
                padding: 0 0.25rem;
            `;
            
            input.parentNode.style.position = 'relative';
            
            // Handle focus and blur events
            const handleFocus = () => {
                label.style.top = '0';
                label.style.fontSize = '0.875rem';
                label.style.color = 'var(--accent-primary)';
            };
            
            const handleBlur = () => {
                if (!input.value) {
                    label.style.top = '50%';
                    label.style.fontSize = '1rem';
                    label.style.color = 'var(--text-secondary)';
                }
            };
            
            input.addEventListener('focus', handleFocus);
            input.addEventListener('blur', handleBlur);
            
            // Initial state
            if (input.value) {
                handleFocus();
            }
        }
    }
    
    addInputFormatting(input) {
        // Phone number formatting
        if (input.type === 'tel') {
            input.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                
                if (value.length <= 11) {
                    if (value.length <= 2) {
                        value = value.replace(/(\d{2})/, '($1) ');
                    } else if (value.length <= 7) {
                        value = value.replace(/(\d{2})(\d{4,5})/, '($1) $2-');
                    } else {
                        value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
                    }
                }
                
                e.target.value = value;
            });
        }
    }
    
    setupSelectEnhancements() {
        const selects = document.querySelectorAll('select');
        
        selects.forEach(select => {
            // Add custom styling
            select.style.cssText += `
                appearance: none;
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
                background-position: right 0.5rem center;
                background-repeat: no-repeat;
                background-size: 1.5em 1.5em;
                padding-right: 2.5rem;
            `;
        });
    }
    
    setupTextareaEnhancements() {
        const textareas = document.querySelectorAll('textarea');
        
        textareas.forEach(textarea => {
            // Auto-resize functionality
            textarea.addEventListener('input', () => {
                textarea.style.height = 'auto';
                textarea.style.height = textarea.scrollHeight + 'px';
            });
            
            // Character counter
            const maxLength = textarea.getAttribute('maxlength');
            if (maxLength) {
                this.addCharacterCounter(textarea, parseInt(maxLength));
            }
        });
    }
    
    addCharacterCounter(textarea, maxLength) {
        const counter = document.createElement('div');
        counter.className = 'character-counter';
        counter.style.cssText = `
            text-align: right;
            font-size: 0.875rem;
            color: var(--text-secondary);
            margin-top: 0.25rem;
        `;
        
        const updateCounter = () => {
            const remaining = maxLength - textarea.value.length;
            counter.textContent = `${remaining} caracteres restantes`;
            
            if (remaining < 50) {
                counter.style.color = 'var(--accent-primary)';
            } else {
                counter.style.color = 'var(--text-secondary)';
            }
        };
        
        textarea.addEventListener('input', updateCounter);
        textarea.parentNode.appendChild(counter);
        
        // Initial update
        updateCounter();
    }
}

// Initialize form management
let formManager;
let formEnhancements;

document.addEventListener('DOMContentLoaded', function() {
    formManager = new FormManager();
    formEnhancements = new FormEnhancements();
    
    console.log('Form management initialized successfully!');
});

// Global form utilities
window.CinemaForms = {
    validateForm: (formId) => formManager ? formManager.validateFormById(formId) : false,
    resetForm: (formId) => formManager ? formManager.resetFormById(formId) : null,
    getFormData: (formId) => formManager ? formManager.getFormData(formId) : null
};

console.log('Cinema na Raça - Forms loaded successfully!');

