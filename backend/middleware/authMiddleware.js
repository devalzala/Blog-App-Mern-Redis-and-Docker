import { verifyToken } from '../jwt.js';

function getCookieToken(cookieHeader) {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === 'auth-token') {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export function requireAuth(req, res, next) {
  const authorization = req.get('authorization');
  const [scheme, headerToken] = authorization?.split(' ') ?? [];
  const token = scheme === 'Bearer' && headerToken ? headerToken : getCookieToken(req.headers.cookie);

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}
