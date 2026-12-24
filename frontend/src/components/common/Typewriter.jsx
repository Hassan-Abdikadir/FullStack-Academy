import React, { useState, useEffect, useMemo } from 'react';

/**
 * Typewriter — cycles through an array of words with smooth type/delete/pause.
 */
const Typewriter = ({
    words = ['Development', 'Cybersecurity', 'Intelligence', 'Technology', 'Programming', 'Engineering'],
    typingSpeed   = 70,
    deletingSpeed = 40,
    pauseDelay    = 2000,
    className     = '',
}) => {
    const [wordIdx,  setWordIdx]  = useState(0);
    const [text,     setText]     = useState('');
    const [deleting, setDeleting] = useState(false);

    // Ensure words array is safe and memoized by value string
    const wordList = useMemo(() => {
        return Array.isArray(words) && words.length > 0 ? words : ['Development'];
    }, [words ? words.join(',') : '']);

    useEffect(() => {
        const full = wordList[wordIdx % wordList.length] || '';

        if (!deleting && text === full) {
            const pause = setTimeout(() => setDeleting(true), pauseDelay);
            return () => clearTimeout(pause);
        }

        if (deleting && text === '') {
            setDeleting(false);
            setWordIdx(i => (i + 1) % wordList.length);
            return;
        }

        const speed = deleting ? deletingSpeed : typingSpeed;
        const timer = setTimeout(() => {
            setText(deleting
                ? full.slice(0, Math.max(0, text.length - 1))
                : full.slice(0, text.length + 1)
            );
        }, speed);

        return () => clearTimeout(timer);
    }, [text, deleting, wordIdx, wordList, typingSpeed, deletingSpeed, pauseDelay]);

    return (
        <span className={`typewriter-wrap ${className}`} aria-live="polite">
            <span className="typewriter-text">{text || wordList[0]}</span>
            <span className="typewriter-cursor" aria-hidden="true">|</span>
        </span>
    );
};

export default Typewriter;

