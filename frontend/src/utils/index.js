import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard Shadcn/UI utility for merging Tailwind classes safely.
 * @param {...ClassValue} inputs 
 * @returns {string}
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
