// Keeps the columns in a private GitHub repo, straight from this browser. The key is kept only in this browser and sent only to api.github.com.
const store = (() => {
  const API = 'https://api.github.com', KEY = 'write-key', REPO = 'write-repo', FORM = /^[\w.-]+\/[\w.-]+$/;
  const get = k => { try { return localStorage.getItem(k) || '' } catch { return '' } };
  const put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { } };
  let key = get(KEY), repo = get(REPO);
  const files = new Map(), old = new Set(), views = {}, pics = new Map();
  class Problem extends Error { constructor(kind) { super(kind); this.kind = kind } }

  async function call(path, { method = 'GET', body, raw, root } = {}) {
    let r;
    try {
      r = await fetch(API + (root ? '' : '/repos/' + repo) + path, {
        method, cache: 'no-store', referrerPolicy: 'no-referrer', body: body && JSON.stringify(body),
        headers: { Authorization: 'Bearer ' + key, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
      });
    } catch { throw new Problem('offline') }
    if (r.ok) return raw ? r.blob() : r.status === 204 ? null : r.json();
    throw new Problem(r.status === 401 ? 'key' : r.status === 404 ? 'none' : r.status === 409 || r.status === 422 ? 'changed' : r.status === 403 || r.status === 429 ? 'refused' : 'other');
  }
  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s) };
  const at = path => '/contents/page/' + path.split('/').map(encodeURIComponent).join('/');
  async function write(path, bytes, sha, message) {
    return (await call(at(path), { method: 'PUT', body: { message, content: b64(bytes), ...(sha ? { sha } : {}) } })).content.sha;
  }
  async function list(folder) { try { return (await call(at(folder) + '?t=' + Date.now())).filter(f => f.type === 'file') } catch (e) { if (e.kind === 'none') return []; throw e } }

  async function load(name) {
    const found = (await list(name)).filter(f => f.name.endsWith('.json')), there = new Set(found.map(f => f.path));
    await Promise.all(found.map(async f => {
      const path = name + '/' + f.name, mine = files.get(path);
      if (mine?.sha === f.sha || old.has(f.sha)) return;  // GitHub may show the version before the last save for a moment
      files.set(path, { sha: f.sha, data: JSON.parse(await (await call('/git/blobs/' + f.sha, { raw: true })).text()), seen: Date.now() });
    }));
    for (const [path, f] of files) if (path.startsWith(name + '/') && !there.has('page/' + path) && Date.now() - f.seen > 30000) files.delete(path);
    show(name);
  }
  function show(name) {
    const docs = [...files].filter(([p]) => p.startsWith(name + '/')).map(([p, f]) => ({ id: p.slice(name.length + 1, -5), data: () => JSON.parse(JSON.stringify(f.data)) }));
    (views[name] || []).forEach(f => f({ docs }));
  }
  const db = {
    doc(p) {
      const path = p + '.json', name = p.split('/')[0];
      return {
        async set(data, { over } = {}) {
          const bytes = new TextEncoder().encode(JSON.stringify(data, null, 1)), was = files.get(path);
          let sha;
          try { sha = await write(path, bytes, was?.sha, 'Writing page') }
          catch (e) {
            if (e.kind !== 'changed') throw e;
            const now = (await list(name)).find(f => f.path === 'page/' + path);
            // Saved from another device in between. The caller keeps both
            if (now && now.sha !== was?.sha && !old.has(now.sha) && !over) { await load(name); throw e }
            sha = await write(path, bytes, now?.sha, 'Writing page');
          }
          if (was) old.add(was.sha);
          files.set(path, { sha, data: JSON.parse(JSON.stringify(data)), seen: Date.now() }); show(name);
        },
        async delete() {
          const now = (await list(name)).find(f => f.path === 'page/' + path);
          if (now) { await call(at(path), { method: 'DELETE', body: { message: 'Writing page', sha: now.sha } }); old.add(now.sha) }
          files.delete(path); show(name);
        }
      };
    },
    collection(name) { return { onSnapshot(f, bad) { (views[name] ||= []).push(f); load(name).catch(bad) } } },
    refresh: load
  };
  const assets = {
    async upload(blob) {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await write('img/' + id + '.jpg', new Uint8Array(await blob.arrayBuffer()), '', 'Picture');
      pics.set(id, Promise.resolve(URL.createObjectURL(blob))); return { id };
    },
    async delete(id) { const now = (await list('img')).find(f => f.name === id + '.jpg'); if (now) await call(at('img/' + id + '.jpg'), { method: 'DELETE', body: { message: 'Picture removed', sha: now.sha } }) },
    url(id) {
      if (!/^[\w-]{4,80}$/.test(id)) return Promise.reject(Error('id'));
      if (!pics.has(id)) { const p = call(at('img/' + id + '.jpg'), { raw: true }).then(b => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' }))); p.catch(() => pics.delete(id)); pics.set(id, p) } return pics.get(id);
    }
  };
  return {
    db, assets, get ready() { return !!key && FORM.test(repo) }, get repo() { return repo },
    async settings() { try { return JSON.parse(await (await call(at('settings.json'), { raw: true })).text()) } catch (e) { if (e.kind === 'none') return {}; throw e } },
    // The key must reach the drafts and nothing more: with a wider one, whoever takes it could change the site's code
    async open(newRepo, newKey) {
      if (!FORM.test(newRepo)) throw new Problem('repo');
      const before = [repo, key]; repo = newRepo; key = newKey.trim();
      try {
        if (/^gh[po]_/.test(key)) throw new Problem('wide');
        if (!(await call('')).private) throw new Problem('public');
        // GitHub answers with the person's rights and not with the key's, so the only test is to try: an empty blob that nothing points to
        const can = async name => { try { await call('/repos/' + repo.split('/')[0] + '/' + name + '/git/blobs', { root: true, method: 'POST', body: { content: '' } }); return true } catch (e) { if (e.kind === 'none' || e.kind === 'refused') return false; throw e } };
        if (!await can(repo.split('/')[1])) throw new Problem('read');
        for (const other of ['blog', repo.split('/')[0] + '.github.io']) if (await can(other)) throw new Problem('wide');
      } catch (e) { [repo, key] = before; throw e }
      put(KEY, key); put(REPO, repo); put('write-since', String(Date.now()));
    },
    // Keys are made for a year. The page only knows when this one was pasted
    get daysLeft() { const t = +get('write-since'); return t ? 365 - Math.floor((Date.now() - t) / 864e5) : 365 },
    close() { key = ''; put(KEY, ''); }
  };
})();
