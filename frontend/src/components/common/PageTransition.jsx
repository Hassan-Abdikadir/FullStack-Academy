import { motion } from 'framer-motion';

/* ── PageTransition ───────────────────────────────────────────────
   Lightweight fade+slide: NO blur, NO 3D transforms.
   These were the main causes of "heavy" page switching.
   ─────────────────────────────────────────────────────────────── */
const pageVariants = {
    initial: {
        opacity: 0,
        y: 14,
    },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.38,
            ease: [0.22, 1, 0.36, 1],
        },
    },
    exit: {
        opacity: 0,
        y: -8,
        transition: {
            duration: 0.22,
            ease: [0.4, 0, 1, 1],
        },
    },
};

const PageTransition = ({ children }) => {
    return (
        <motion.div
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ width: '100%', minHeight: '100vh' }}
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;
