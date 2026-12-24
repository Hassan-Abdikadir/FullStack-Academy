import React from 'react';
import { filterInput } from '../../utils/validationUtils';

/**
 * A reusable input/textarea component with built-in validation filtering.
 */
const ValidatedInput = ({ 
    type = 'text', 
    textarea,       // If set, renders a <textarea>
    validationType, // 'name', 'number', 'decimal', 'phone'
    onChange, 
    value, 
    className, 
    ...props 
}) => {
    const handleChange = (e) => {
        let val = e.target.value;
        
        if (validationType) {
            val = filterInput(val, validationType);
        }
        
        if (onChange) {
            onChange({
                ...e,
                target: {
                    ...e.target,
                    name: props.name,
                    value: val
                }
            });
        }
    };

    if (textarea) {
        return (
            <textarea
                {...props}
                value={value}
                onChange={handleChange}
                className={className}
            />
        );
    }

    return (
        <input
            {...props}
            type={type}
            value={value}
            onChange={handleChange}
            className={className}
        />
    );
};

export default ValidatedInput;
