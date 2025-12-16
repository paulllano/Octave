import { useState, useEffect } from 'react';

export default function TypingText({ 
    text, 
    speed = 100, 
    className = '',
    style = {},
    showCursor = true,
    cursorChar = '|',
    onComplete = null
}) {
    const [displayedText, setDisplayedText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        if (currentIndex < text.length) {
            const timer = setTimeout(() => {
                setDisplayedText(text.slice(0, currentIndex + 1));
                setCurrentIndex(currentIndex + 1);
            }, speed);

            return () => clearTimeout(timer);
        } else if (!isComplete) {
            setIsComplete(true);
            if (onComplete) {
                onComplete();
            }
        }
    }, [currentIndex, text, speed, isComplete, onComplete]);

    // Reset when text changes
    useEffect(() => {
        setDisplayedText('');
        setCurrentIndex(0);
        setIsComplete(false);
    }, [text]);

    return (
        <span className={className} style={style}>
            {displayedText}
            {showCursor && (
                <span 
                    className={`inline-block ml-1 typing-cursor ${isComplete ? 'opacity-0' : ''}`}
                    style={{ 
                        color: style.color || '#8C00FF',
                        transition: 'opacity 0.3s'
                    }}
                >
                    {cursorChar}
                </span>
            )}
        </span>
    );
}

