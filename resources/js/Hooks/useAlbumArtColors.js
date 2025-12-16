import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook to extract dominant colors from album art image
 * Returns an array of color values that can be used for gradients
 * 
 * @param {string} imageUrl - URL of the album art image
 * @param {number} colorCount - Number of colors to extract (default: 3)
 * @returns {{ colors: string[], isLoading: boolean, error: string | null }}
 */
export default function useAlbumArtColors(imageUrl, colorCount = 3) {
    const [colors, setColors] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const imageRef = useRef(null);

    // Helper: Convert RGB to HSL
    const rgbToHsl = (r, g, b) => {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0; // achromatic
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }
        return [h * 360, s * 100, l * 100];
    };

    // Helper: Convert HSL to RGB
    const hslToRgb = (h, s, l) => {
        h /= 360;
        s /= 100;
        l /= 100;
        let r, g, b;

        if (s === 0) {
            r = g = b = l; // achromatic
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }

        return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    };

    // Helper: Boost saturation and adjust brightness for better gradients
    const enhanceColor = (r, g, b) => {
        const [h, s, l] = rgbToHsl(r, g, b);
        
        // Boost saturation (make colors more vibrant) but cap at 85%
        const newS = Math.min(85, s * 1.3);
        
        // Adjust lightness: if too dark, brighten; if too light, darken slightly
        let newL = l;
        if (l < 20) {
            newL = Math.min(35, l * 1.5); // Brighten very dark colors
        } else if (l > 80) {
            newL = Math.max(60, l * 0.9); // Darken very light colors slightly
        }
        
        const [newR, newG, newB] = hslToRgb(h, newS, newL);
        return [newR, newG, newB];
    };

    // Helper: Calculate color distance (for ensuring diversity)
    const colorDistance = (r1, g1, b1, r2, g2, b2) => {
        return Math.sqrt(
            Math.pow(r1 - r2, 2) + 
            Math.pow(g1 - g2, 2) + 
            Math.pow(b1 - b2, 2)
        );
    };

    // Helper: Check if color is too dark or too light
    const isGoodColor = (r, g, b) => {
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        // Avoid very dark (< 15) and very light (> 240) colors
        return brightness >= 15 && brightness <= 240;
    };

    useEffect(() => {
        if (!imageUrl) {
            setColors([]);
            setIsLoading(false);
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        // Create image element
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
            try {
                // Create canvas to analyze image
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Use larger canvas for better color accuracy (150px max)
                const maxSize = 150;
                const scale = Math.min(maxSize / img.width, maxSize / img.height);
                canvas.width = Math.floor(img.width * scale);
                canvas.height = Math.floor(img.height * scale);
                
                // Draw image to canvas
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                // Get image data
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const pixels = imageData.data;
                
                // Improved color extraction with better quantization
                const colorMap = new Map();
                const pixelCount = canvas.width * canvas.height;
                
                // Sample pixels with focus on center and edges for better coverage
                for (let i = 0; i < pixels.length; i += 4) {
                    const r = pixels[i];
                    const g = pixels[i + 1];
                    const b = pixels[i + 2];
                    const a = pixels[i + 3];
                    
                    // Skip transparent or nearly transparent pixels
                    if (a < 200) continue;
                    
                    // Filter out very dark or very light colors
                    if (!isGoodColor(r, g, b)) continue;
                    
                    // Better quantization: use 24 levels instead of 32 for more precision
                    const quantizedR = Math.floor(r / 24) * 24;
                    const quantizedG = Math.floor(g / 24) * 24;
                    const quantizedB = Math.floor(b / 24) * 24;
                    
                    const colorKey = `${quantizedR},${quantizedG},${quantizedB}`;
                    const count = colorMap.get(colorKey) || 0;
                    colorMap.set(colorKey, count + 1);
                }
                
                // Get top colors by frequency
                const sortedByFrequency = Array.from(colorMap.entries())
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, colorCount * 3); // Get more candidates for better selection
                
                // Select diverse colors
                const selectedColors = [];
                const minDistance = 40; // Minimum color distance for diversity
                
                for (const [colorKey, count] of sortedByFrequency) {
                    const [r, g, b] = colorKey.split(',').map(Number);
                    
                    // Check if this color is sufficiently different from already selected
                    const isDiverse = selectedColors.every(selected => {
                        const [sr, sg, sb] = selected.split(',').map(Number);
                        return colorDistance(r, g, b, sr, sg, sb) >= minDistance;
                    });
                    
                    if (isDiverse) {
                        // Enhance the color (boost saturation, adjust brightness)
                        const [enhancedR, enhancedG, enhancedB] = enhanceColor(r, g, b);
                        selectedColors.push(`rgb(${enhancedR}, ${enhancedG}, ${enhancedB})`);
                        
                        if (selectedColors.length >= colorCount) break;
                    }
                }
                
                // Fill remaining slots if needed
                while (selectedColors.length < colorCount) {
                    if (sortedByFrequency.length > selectedColors.length) {
                        const [colorKey] = sortedByFrequency[selectedColors.length];
                        const [r, g, b] = colorKey.split(',').map(Number);
                        const [enhancedR, enhancedG, enhancedB] = enhanceColor(r, g, b);
                        selectedColors.push(`rgb(${enhancedR}, ${enhancedG}, ${enhancedB})`);
                    } else {
                        // Fallback to purple gradient
                        selectedColors.push('rgb(140, 0, 255)');
                    }
                }
                
                setColors(selectedColors.slice(0, colorCount));
                setIsLoading(false);
            } catch (err) {
                console.error('Error extracting colors from album art:', err);
                setError(err.message);
                // Fallback to purple gradient
                setColors(Array(colorCount).fill('rgb(140, 0, 255)'));
                setIsLoading(false);
            }
        };
        
        img.onerror = () => {
            console.error('Error loading album art image:', imageUrl);
            setError('Failed to load image');
            // Fallback to purple gradient
            setColors(Array(colorCount).fill('rgb(140, 0, 255)'));
            setIsLoading(false);
        };
        
        imageRef.current = img;
        img.src = imageUrl;
        
        // Cleanup
        return () => {
            if (imageRef.current) {
                imageRef.current.onload = null;
                imageRef.current.onerror = null;
            }
        };
    }, [imageUrl, colorCount]);

    return { colors, isLoading, error };
}

