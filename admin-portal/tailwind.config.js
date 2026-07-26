/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    primary: '#005AAC',
                    dark: '#004282',
                    light: '#E6EFFF',
                }
            }
        },
    },
    plugins: [],
}
