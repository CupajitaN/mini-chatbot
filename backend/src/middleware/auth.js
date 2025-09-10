import jwt from 'jsonwebtoken';

export function optionalJwt(req, res, next) {
  if (process.env.ENABLE_AUTH !== 'true') return next();
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return res.status(401).json({ error: 'token requerido' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_me_later');
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'token inválido' });
  }
}

export function signDemoToken(username = 'admin') {
  const payload = { sub: username, role: 'admin' };
  return jwt.sign(payload, process.env.JWT_SECRET || 'change_me_later', { expiresIn: '2h' });
}
