/**
 * Validation and Filtering Utilities for FullStack Academy
 */

export const validationRules = {
    // Only letters and spaces (for Names)
    name: (value) => {
        return value.replace(/[^a-zA-Z\s]/g, '');
    },
    
    // Only numbers
    number: (value) => {
        return value.replace(/[^0-9]/g, '');
    },

    // Decimals (for prices)
    decimal: (value) => {
        return value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    },

    // Email validation (regex)
    email: (value) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(value);
    },

    // Phone validation (simple)
    phone: (value) => {
        return value.replace(/[^0-9+\-()\s]/g, '');
    }
};

/**
 * Filters input value based on type
 * @param {string} value - The raw input value
 * @param {string} type - 'name', 'number', 'decimal', 'phone'
 */
export const filterInput = (value, type) => {
    if (!validationRules[type]) return value;
    return validationRules[type](value);
};

/**
 * Validates input value (returns true/false)
 * @param {string} value 
 * @param {string} type - 'email', etc.
 */
export const validateInput = (value, type) => {
    if (type === 'email') return validationRules.email(value);
    return true; // Default
};
