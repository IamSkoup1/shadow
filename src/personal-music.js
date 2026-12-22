let database;

function open() {
  if (!database)
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open('fuli-personal-music', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('scenes');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      database = null;
      throw error;
    });
  return database;
}

export async function readMusic(scenes) {
  const db = await open();
  const store = db.transaction('scenes').objectStore('scenes');
  return Promise.all(
    scenes.map(
      (scene) =>
        new Promise((resolve, reject) => {
          const request = store.get(scene);
          request.onsuccess = () => resolve([scene, request.result]);
          request.onerror = () => reject(request.error);
        })
    )
  );
}

// Use the existing database. Each audio Blob has one key, playlists contain only IDs.
export async function commitLibrary(meta, updates = []) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('scenes', 'readwrite');
    const store = tx.objectStore('scenes');
    for (const [id, file] of updates)
      if (file) store.put(file, id);
      else store.delete(id);
    store.put(meta, 'library-v2');
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
}
export async function restoreLibrary(scenes) {
  const [[, saved]] = await readMusic(['library-v2']);
  if (saved) {
    // The old mode-training entry was a second, lower priority training playlist.
    if (saved.lists['mode-training']) {
      saved.lists.practice = [...new Set([...(saved.lists.practice || []), ...saved.lists['mode-training']])];
      delete saved.lists['mode-training'];
      await commitLibrary(saved);
    }
    return { meta: saved, files: await readMusic(Object.keys(saved.names)) };
  }
  const meta = { names: {}, lists: {}, shuffle: false, repeat: false };
  const files = [];
  for (const [key, file] of await readMusic(scenes)) {
    if (!file) continue;
    const id = 'legacy-' + key;
    files.push([id, file]);
    meta.names[id] = file.name;
    meta.lists[key] = [id];
  }
  await commitLibrary(meta, [...files, ...files.map(([id]) => [id.slice(7), null])]);
  return { meta, files };
}
