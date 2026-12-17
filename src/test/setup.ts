import '@testing-library/jest-dom'

// Evita avisos de jsdom al ejecutar window.scrollTo durante las pruebas de navegación SPA
window.scrollTo = () => undefined
