/**
 * Mobile Haptic Feedback Utility
 * Provides tactile vibration feedback for mobile devices (Android / iOS touch devices)
 */

export const triggerHaptic = (type = 'light') => {
    if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
        try {
            switch (type) {
                case 'light':
                    navigator.vibrate(10);
                    break;
                case 'medium':
                    navigator.vibrate(25);
                    break;
                case 'heavy':
                    navigator.vibrate([40, 30, 40]);
                    break;
                case 'success':
                    navigator.vibrate([15, 50, 20]);
                    break;
                case 'error':
                    navigator.vibrate([50, 40, 50, 40, 50]);
                    break;
                default:
                    navigator.vibrate(15);
            }
        } catch (e) {
            // Haptics not supported or blocked by user gesture policy
        }
    }
};
