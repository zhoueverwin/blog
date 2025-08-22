import { jwtDecode } from 'jwt-decode';

export class TokenValidation {
  static validateGoogleToken(token) {
    try {
      const decoded = jwtDecode(token);
      
      // Check if token is expired
      const currentTime = Date.now() / 1000;
      if (decoded.exp < currentTime) {
        return { valid: false, reason: 'Token expired' };
      }
      
      // Check required claims
      const requiredClaims = ['iss', 'aud', 'exp', 'iat', 'sub', 'email'];
      for (const claim of requiredClaims) {
        if (!decoded[claim]) {
          return { valid: false, reason: `Missing required claim: ${claim}` };
        }
      }
      
      // Validate issuer
      if (decoded.iss !== 'https://accounts.google.com' && decoded.iss !== 'accounts.google.com') {
        return { valid: false, reason: 'Invalid issuer' };
      }
      
      return { valid: true, decoded };
    } catch (error) {
      return { valid: false, reason: 'Invalid token format' };
    }
  }

  static getTokenExpiration(token) {
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000; // Convert to milliseconds
    } catch {
      return null;
    }
  }

  static isTokenExpired(token) {
    const expiration = this.getTokenExpiration(token);
    return !expiration || Date.now() > expiration;
  }

  static getTokenRemainingTime(token) {
    const expiration = this.getTokenExpiration(token);
    if (!expiration) return 0;
    return Math.max(0, expiration - Date.now());
  }
}