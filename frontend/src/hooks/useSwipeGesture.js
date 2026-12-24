import { useEffect, useRef } from 'react';

/**
 * Custom hook to detect mobile touch swipe gestures (left, right, up, down)
 */
export const useSwipeGesture = ({ onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold = 50 }) => {
    const touchStart = useRef({ x: 0, y: 0 });
    const touchEnd = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const handleTouchStart = (e) => {
            touchStart.current = {
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY,
            };
        };

        const handleTouchMove = (e) => {
            touchEnd.current = {
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY,
            };
        };

        const handleTouchEnd = () => {
            if (!touchStart.current.x || !touchEnd.current.x) return;

            const diffX = touchStart.current.x - touchEnd.current.x;
            const diffY = touchStart.current.y - touchEnd.current.y;

            if (Math.abs(diffX) > Math.abs(diffY)) {
                // Horizontal Swipe
                if (Math.abs(diffX) > threshold) {
                    if (diffX > 0 && onSwipeLeft) {
                        onSwipeLeft();
                    } else if (diffX < 0 && onSwipeRight) {
                        onSwipeRight();
                    }
                }
            } else {
                // Vertical Swipe
                if (Math.abs(diffY) > threshold) {
                    if (diffY > 0 && onSwipeUp) {
                        onSwipeUp();
                    } else if (diffY < 0 && onSwipeDown) {
                        onSwipeDown();
                    }
                }
            }

            // Reset
            touchStart.current = { x: 0, y: 0 };
            touchEnd.current = { x: 0, y: 0 };
        };

        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: true });
        window.addEventListener('touchend', handleTouchEnd);

        return () => {
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold]);
};

export default useSwipeGesture;
