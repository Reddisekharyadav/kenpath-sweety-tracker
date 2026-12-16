const jwt = require('jsonwebtoken');
const SECRET = () => process.env.JWT_SECRET || 'dev-secret-change-me';

function sign(user) {
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, SECRET(), { expiresIn: '7d' });
}
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Login required' });
  try {
    const payload = jwt.verify(token, SECRET());
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
module.exports = { sign, requireAuth };
