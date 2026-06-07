/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./resources/**/*.blade.php",
        "./resources/**/*.js",
        "./resources/**/*.vue",
    ],
    theme: {
        extend: {
        colors: {
            // Tonal Surfaces & Canvas
            'surface': '#f9f9ff',
            'surface-dim': '#d9d9e2',
            'surface-bright': '#f9f9ff',
            'surface-container-lowest': '#ffffff',
            'surface-container-low': '#f2f3fc',
            'surface-container': '#ededf6',
            'surface-container-high': '#e7e8f0',
            'surface-container-highest': '#e1e2ea',
            'surface-variant': '#e1e2ea',
            'background': '#f9f9ff',

            // Brand & Accents
            'primary': '#003f87',
            'primary-container': '#0056b3',
            'inverse-primary': '#acc7ff',
            'surface-tint': '#115cb9',
            
            'secondary': '#505f76',
            'secondary-container': '#d0e1fb',
            
            'tertiary': '#3e4244',
            'tertiary-container': '#56595b',
            
            'error': '#ba1a1a',
            'error-container': '#ffdad6',

            // Typography Foreground Colors
            'on-surface': '#191c21',
            'on-surface-variant': '#424752',
            'on-primary': '#ffffff',
            'on-primary-container': '#bbd0ff',
            'on-secondary': '#ffffff',
            'on-secondary-container': '#54647a',
            'on-tertiary': '#ffffff',
            'on-tertiary-container': '#cdd0d2',
            'on-error': '#ffffff',
            'on-error-container': '#93000a',
            'on-background': '#191c21',

            // Inverses
            'inverse-surface': '#2e3037',
            'inverse-on-surface': '#f0f0f9',

            // Borders & Outlines
            'outline': '#727784',
            'outline-variant': '#c2c6d4',

            // Fixed Elements
            'primary-fixed': '#d7e2ff',
            'primary-fixed-dim': '#acc7ff',
            'on-primary-fixed': '#001a40',
            'on-primary-fixed-variant': '#004491',
            
            'secondary-fixed': '#d3e4fe',
            'secondary-fixed-dim': '#b7c8e1',
            'on-secondary-fixed': '#0b1c30',
            'on-secondary-fixed-variant': '#38485d',
            
            'tertiary-fixed': '#e0e3e5',
            'tertiary-fixed-dim': '#c4c7c9',
            'on-tertiary-fixed': '#191c1e',
            'on-tertiary-fixed-variant': '#444749',
        },
        fontFamily: {
            // Mengunci sistem tipografi hanya menggunakan 'Inter' sesuai standar dokumen
            sans: ['Inter', 'sans-serif'],
        },
        borderRadius: {
            // Soft shape language
            'sm': '0.125rem',         // 2px
            'DEFAULT': '0.25rem',    // 4px (Standar tombol & input)
            'md': '0.375rem',        // 6px
            'lg': '0.5rem',          // 8px (Container & modal)
            'xl': '0.75rem',         // 12px
            'full': '9999px',        // Pill-shaped untuk status chip
        },
        spacing: {
            // Layout, Rhythm & Touch Targets
            'base': '4px',
            'touch-target-min': '48px', // Memastikan aksesibilitas tangan bersarung tangan
            'gutter': '16px',
            'margin-mobile': '16px',
            'margin-desktop': '32px',
            'stack-sm': '8px',
            'stack-md': '16px',
            'stack-lg': '24px',
        },
        maxWidth: {
            // Batas maksimal kontainer desktop agar keterbacaan terjaga
            'content-desktop': '1440px',
        }
        },
    },
    plugins: [],
    }