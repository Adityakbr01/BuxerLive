function createStorage() {
  const map = new Map<string, string>()
  const canUseLocalStorage = typeof window !== 'undefined' && window.localStorage != null

  return {
    set(key: string, value: string) {
      if (canUseLocalStorage) try { localStorage.setItem(key, value); return } catch {}
      map.set(key, value)
    },
    getString(key: string) {
      if (canUseLocalStorage) try { return localStorage.getItem(key) } catch {}
      return map.get(key)
    },
    remove(key: string) {
      if (canUseLocalStorage) try { localStorage.removeItem(key); return } catch {}
      map.delete(key)
    },
  }
}

const storage = createStorage()

export function getToken() {
  return storage.getString('token')
}

export function getRefreshToken() {
  return storage.getString('refreshToken')
}

export function setTokens(token: string, refreshToken: string) {
  storage.set('token', token)
  storage.set('refreshToken', refreshToken)
}

export function clearTokens() {
  storage.remove('token')
  storage.remove('refreshToken')
}

export { storage }
