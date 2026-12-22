import 'server-only';
import crypto from 'crypto';

function hashReadme(text) {
  return crypto
    .createHash('sha256')
    .update(String(text || ''), 'utf8')
    .digest('hex');
}

export { hashReadme };