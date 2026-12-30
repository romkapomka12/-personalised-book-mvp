type UrlApi = Pick<typeof URL, 'createObjectURL' | 'revokeObjectURL'>;
export type PhotoError = 'PHOTO_TYPE' | 'PHOTO_SIZE' | 'PHOTO_DECODE' | 'PHOTO_CHANGED';
export function decodePhoto(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => { image.onload = null; image.onerror = null; resolve(); };
    image.onerror = () => { image.onload = null; image.onerror = null; reject(new Error('PHOTO_DECODE')); };
    image.src = url;
  });
}
export class PhotoSession {
  private urls = new Map<string, string>();
  private versions = new Map<string, number>();
  private pending = new Map<string, string>();
  constructor(private readonly api: UrlApi, private readonly decode: (url: string) => Promise<void>) {}
  async select(heroId: string, file: File): Promise<string> {
    const version = (this.versions.get(heroId) ?? 0) + 1;
    this.versions.set(heroId, version);
    for (const [pendingUrl, id] of this.pending) if (id === heroId) { this.api.revokeObjectURL(pendingUrl); this.pending.delete(pendingUrl); }
    // Even an invalid new choice supersedes an older decode for this hero.
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('PHOTO_TYPE');
    if (!file.size || file.size > 10 * 1024 * 1024) throw new Error('PHOTO_SIZE');
    const url = this.api.createObjectURL(file);
    this.pending.set(url, heroId);
    try { await this.decode(url); }
    catch {
      if (this.pending.delete(url)) this.api.revokeObjectURL(url);
      throw new Error(version === this.versions.get(heroId) ? 'PHOTO_DECODE' : 'PHOTO_CHANGED');
    }
    if (version !== this.versions.get(heroId)) {
      if (this.pending.delete(url)) this.api.revokeObjectURL(url);
      throw new Error('PHOTO_CHANGED');
    }
    this.pending.delete(url);
    const old = this.urls.get(heroId); if (old) this.api.revokeObjectURL(old);
    this.urls.set(heroId, url); return url;
  }
  isPending(heroId: string) { return [...this.pending.values()].includes(heroId); }
  remove(heroId: string) {
    this.versions.set(heroId, (this.versions.get(heroId) ?? 0) + 1);
    const url = this.urls.get(heroId); if (url) this.api.revokeObjectURL(url);
    for (const [pendingUrl, id] of this.pending) if (id === heroId) { this.api.revokeObjectURL(pendingUrl); this.pending.delete(pendingUrl); }
    this.urls.delete(heroId);
  }
  clear() { for (const id of this.versions.keys()) this.remove(id); }
}
