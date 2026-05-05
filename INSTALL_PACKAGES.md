# Missing Dependencies - Quick Install

The following packages need to be installed for FixMyCity to work properly:

## Run this command in your project root:

```bash
npm install react-router-dom leaflet react-leaflet -S
npm install -D tailwindcss postcss autoprefixer
```

## Individual installs:

```bash
# Routing
npm install react-router-dom

# Map functionality
npm install leaflet react-leaflet

# Tailwind CSS (dev dependencies)
npm install -D tailwindcss postcss autoprefixer
```

## After installation, run:

```bash
npx tailwindcss init -p
```

This will create `tailwind.config.js` and `postcss.config.js`

## Verify tailwind.config.js has this content:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

## Then start the app:

```bash
npm start
```

---

✅ **Already Installed:**
- React 19.2.5
- React DOM 19.2.5
- Firebase 12.12.1

❌ **Still Needed:**
- react-router-dom
- leaflet
- react-leaflet
- tailwindcss
- postcss
- autoprefixer
