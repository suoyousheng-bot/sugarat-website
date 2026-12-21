export const defaultFirmware = {
  id: '95df55785e72cdf8a9154121834c21120bc8b68731abe3699cf3ed623c61a125',
  name: 'sugarat_race-0.2.1.bin',
  url: './firmware/sugarat_race-0.2.1.bin',
};

const databaseName = 'sugarat-v1-simulator-firmware';
let opening;

function database() {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('entries', { keyPath: 'id' });
      request.result.createObjectStore('images');
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); opening = undefined; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch((error) => { opening = undefined; throw error; });
  return opening;
}

async function read(store, query) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = query(db.transaction(store).objectStore(store));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function cachedFirmware() { return read('entries', (store) => store.getAll()); }

export function cachedImage(id) { return read('images', (store) => store.get(id)); }

export async function cacheFirmware(entry, bytes) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['entries', 'images'], 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    transaction.objectStore('entries').put(entry);
    transaction.objectStore('images').put(bytes, entry.id);
  });
}
