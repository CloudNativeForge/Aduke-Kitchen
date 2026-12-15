// Jest 27 (bundled with react-scripts 5) ignores package.json "exports", so
// subpath imports such as "react-router/dom" or "@radix-ui/utils/react" fail.
// When the default resolver can't find a module, look it up in the package's
// "exports" map using CommonJS conditions.
const fs = require('node:fs');
const path = require('node:path');

const CONDITIONS = ['development', 'require', 'node', 'default'];

function pickTarget(entry, wildcard) {
  if (typeof entry === 'string') return wildcard === undefined ? entry : entry.split('*').join(wildcard);
  if (Array.isArray(entry)) return entry.map((e) => pickTarget(e, wildcard)).find(Boolean);
  if (entry && typeof entry === 'object') {
    for (const condition of CONDITIONS) {
      if (condition in entry) {
        const target = pickTarget(entry[condition], wildcard);
        if (target) return target;
      }
    }
  }
  return undefined;
}

function splitRequest(request) {
  const parts = request.split('/');
  const nameLength = request.startsWith('@') ? 2 : 1;
  return {
    name: parts.slice(0, nameLength).join('/'),
    subpath: ['.', ...parts.slice(nameLength)].join('/'),
  };
}

function findPackageDir(name, basedir) {
  let dir = basedir;
  for (;;) {
    const candidate = path.join(dir, 'node_modules', name, 'package.json');
    if (fs.existsSync(candidate)) return path.dirname(candidate);
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

function resolveFromExports(request, basedir) {
  if (request.startsWith('.') || path.isAbsolute(request)) return undefined;
  const { name, subpath } = splitRequest(request);
  const packageDir = findPackageDir(name, basedir);
  if (!packageDir) return undefined;
  const { exports } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
  if (!exports) return undefined;
  const map = typeof exports === 'string' || !Object.keys(exports)[0]?.startsWith('.') ? { '.': exports } : exports;
  if (map[subpath]) {
    const target = pickTarget(map[subpath]);
    return target ? path.join(packageDir, target) : undefined;
  }
  for (const [key, entry] of Object.entries(map)) {
    const [prefix, suffix, extra] = key.split('*');
    if (suffix === undefined || extra !== undefined) continue;
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix) && subpath.length >= key.length - 1) {
      const target = pickTarget(entry, subpath.slice(prefix.length, subpath.length - suffix.length));
      if (target) return path.join(packageDir, target);
    }
  }
  return undefined;
}

module.exports = (request, options) => {
  try {
    return options.defaultResolver(request, options);
  } catch (error) {
    const resolved = resolveFromExports(request, options.basedir);
    if (resolved && fs.existsSync(resolved)) return resolved;
    throw error;
  }
};
