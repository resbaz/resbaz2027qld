const raw = (process.env.PAGES_BASE_PATH || '').replace(/^\/+|\/+$/g,'');
if (raw && !/^[A-Za-z0-9_.-]+$/.test(raw)) throw Error('Invalid PAGES_BASE_PATH: ' + raw);
export const pathPrefix = raw ? '/' + raw + '/' : '/';
