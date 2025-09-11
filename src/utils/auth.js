// Browser-compatible authentication utilities

// Secure password hashing with salt and iterations
const SALT_LENGTH = 16
const ITERATIONS = 100000
const KEY_LENGTH = 64
const DIGEST = 'SHA-512'

// Generate random bytes for salt (browser-compatible)
const getRandomBytes = (length) => {
  const array = new Uint8Array(length)
  window.crypto.getRandomValues(array)
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('')
}

// PBKDF2 implementation for browsers
export const hashPassword = async (password) => {
  const salt = getRandomBytes(SALT_LENGTH)
  
  // Convert password and salt to ArrayBuffer
  const encoder = new TextEncoder()
  const passwordBuffer = encoder.encode(password)
  const saltBuffer = encoder.encode(salt)
  
  // Import key
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  )
  
  // Derive key
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: ITERATIONS,
      hash: DIGEST
    },
    keyMaterial,
    KEY_LENGTH * 8
  )
  
  // Convert to hex
  const hash = Array.from(new Uint8Array(derivedBits))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
  
  return `${salt}:${hash}:${ITERATIONS}`
}

export const verifyPassword = async (password, storedHash) => {
  const [salt, originalHash, iterations] = storedHash.split(':')
  
  // Convert password and salt to ArrayBuffer
  const encoder = new TextEncoder()
  const passwordBuffer = encoder.encode(password)
  const saltBuffer = encoder.encode(salt)
  
  // Import key
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  )
  
  // Derive key
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: parseInt(iterations),
      hash: DIGEST
    },
    keyMaterial,
    KEY_LENGTH * 8
  )
  
  // Convert to hex
  const hash = Array.from(new Uint8Array(derivedBits))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
  
  return hash === originalHash
}

// JWT-like token generation for session management
export const generateAuthToken = () => {
  return getRandomBytes(32) + Date.now().toString(36)
}

// Session storage with expiration
export const setSession = (token, username) => {
  const sessionData = {
    token,
    username,
    expires: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
  }
  localStorage.setItem('admin_session', JSON.stringify(sessionData))
}

export const getSession = () => {
  const session = localStorage.getItem('admin_session')
  if (!session) return null
  
  const sessionData = JSON.parse(session)
  if (Date.now() > sessionData.expires) {
    localStorage.removeItem('admin_session')
    return null
  }
  
  return sessionData
}

export const clearSession = () => {
  localStorage.removeItem('admin_session')
}