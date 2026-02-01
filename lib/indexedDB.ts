import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface MarketGenDB extends DBSchema {
  files: {
    key: string;
    value: Blob;
  };
}

const DB_NAME = 'marketgen_assets_store';
const STORE_NAME = 'files';

class LocalFileStore {
  private dbPromise: Promise<IDBPDatabase<MarketGenDB>>;

  constructor() {
    this.dbPromise = openDB<MarketGenDB>(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore(STORE_NAME);
      },
    });
  }

  async saveFile(id: string, file: Blob): Promise<string> {
    const db = await this.dbPromise;
    await db.put(STORE_NAME, file, id);
    return id;
  }

  async getFile(id: string): Promise<Blob | undefined> {
    const db = await this.dbPromise;
    return db.get(STORE_NAME, id);
  }

  /**
   * Creates a temporary Blob URL for the UI to display.
   * Note: These expire on page reload, so we regenerate them on app init.
   */
  async getFileUrl(id: string): Promise<string | null> {
    const blob = await this.getFile(id);
    if (blob) {
      return URL.createObjectURL(blob);
    }
    return null;
  }
}

export const localFileStore = new LocalFileStore();
