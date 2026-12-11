export const localStorageAdapter = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      throw new Error(
        'No fue posible acceder al almacenamiento local del navegador.',
      )
    }
  },

  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value)
    } catch {
      throw new Error(
        'No fue posible guardar los datos. Es posible que el almacenamiento esté lleno o bloqueado.',
      )
    }
  },

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch {
      throw new Error(
        'No fue posible eliminar los datos del almacenamiento local.',
      )
    }
  },
}
