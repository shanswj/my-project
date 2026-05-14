export function isTokenValid() {
  const token = localStorage.getItem('token')
  if (!token || token.trim() === '') return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      localStorage.removeItem('token')
      return false
    }
    return true
  } catch {
    localStorage.removeItem('token')
    return false
  }
}

export function clearToken() {
  localStorage.removeItem('token')
}