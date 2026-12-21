import '@testing-library/jest-dom'

// Aísla el almacenamiento de pruebas del localStorage nativo de Node.
const storage = new Map<string, string>()
const localStorageMock: Storage = {
  get length() {
    return storage.size
  },
  clear: () => storage.clear(),
  getItem: (key) => storage.get(String(key)) ?? null,
  key: (index) => Array.from(storage.keys())[index] ?? null,
  removeItem: (key) => storage.delete(String(key)),
  setItem: (key, value) => { storage.set(String(key), String(value)) },
}
Object.defineProperty(window, 'localStorage', { configurable: true, value: localStorageMock })

// Evita avisos de jsdom al ejecutar window.scrollTo durante las pruebas de navegación SPA
window.scrollTo = () => undefined

// jsdom no abre diálogos nativos; reproducimos su estado visible para las pruebas.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
