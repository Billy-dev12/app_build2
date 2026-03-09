/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                farm: {
                    bg: '#0a0f1a',
                    card: 'rgba(15, 23, 42, 0.55)',
                },
            },
            animation: {
                'spin-slow': 'spin 1s linear infinite',
                'pulse-dot': 'pulse-dot 2s infinite',
                'toast-in': 'toast-in 0.4s ease-out',
                'toast-out': 'toast-out 0.4s ease-in 2.6s forwards',
                'fade-in': 'fade-in 0.3s ease-out',
            },
            keyframes: {
                'pulse-dot': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.3' },
                },
                'toast-in': {
                    from: { opacity: '0', transform: 'translateX(30px)' },
                    to: { opacity: '1', transform: 'translateX(0)' },
                },
                'toast-out': {
                    to: { opacity: '0', transform: 'translateX(30px)' },
                },
                'fade-in': {
                    from: { opacity: '0', transform: 'translateY(-5px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
            },
        },
    },
    plugins: [],
}
