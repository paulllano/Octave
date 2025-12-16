# Complete Font Setup Example

Here's a step-by-step example of adding a custom font called "MusicFont":

## Step 1: Place Font Files
Put your font files in `resources/fonts/`:
```
resources/fonts/
  ├── MusicFont-Regular.woff2
  ├── MusicFont-Regular.woff
  ├── MusicFont-Bold.woff2
  └── MusicFont-Bold.woff
```

## Step 2: Add @font-face in app.css
Open `resources/css/app.css` and add:

```css
@font-face {
    font-family: 'MusicFont';
    src: url('../fonts/MusicFont-Regular.woff2') format('woff2'),
         url('../fonts/MusicFont-Regular.woff') format('woff');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
}

@font-face {
    font-family: 'MusicFont';
    src: url('../fonts/MusicFont-Bold.woff2') format('woff2'),
         url('../fonts/MusicFont-Bold.woff') format('woff');
    font-weight: 700;
    font-style: normal;
    font-display: swap;
}
```

## Step 3: Update Tailwind Config
In `tailwind.config.js`, update the fontFamily:

```js
fontFamily: {
    sans: ['MusicFont', ...defaultTheme.fontFamily.sans],
    // Or create a custom class:
    display: ['MusicFont', 'cursive'],
},
```

## Step 4: Use in Your Components
```jsx
// Use as default sans font
<div className="font-sans">This uses MusicFont</div>

// Or use custom class
<div className="font-display">This also uses MusicFont</div>
```

## Notes
- `font-display: swap` ensures text is visible while font loads
- `.woff2` is preferred (smaller file size)
- Include `.woff` as fallback for older browsers

