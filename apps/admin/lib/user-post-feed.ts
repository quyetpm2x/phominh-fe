export interface CursorPage<T> {
  items: T[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
}
export interface UserPostFeedState<T> {
  items: T[];
  total: number | null;
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

/** Mỗi modal có một feed riêng: một request tại một thời điểm, giữ cursor để retry đúng trang. */
export class UserPostFeed<T extends { id: string }> {
  private state: UserPostFeedState<T> = {
    items: [],
    total: null,
    nextCursor: null,
    hasMore: true,
    loading: false,
    loaded: false,
    error: null,
  };
  private readonly listeners = new Set<() => void>();
  private controller: AbortController | null = null;
  private generation = 0;
  private readonly fetchPage: (
    cursor: string | null,
    signal: AbortSignal,
  ) => Promise<CursorPage<T>>;
  private readonly errorText: (error: unknown) => string | null;
  constructor(
    fetchPage: (cursor: string | null, signal: AbortSignal) => Promise<CursorPage<T>>,
    errorText: (error: unknown) => string | null,
  ) {
    this.fetchPage = fetchPage;
    this.errorText = errorText;
  }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private update(patch: Partial<UserPostFeedState<T>>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener();
  }
  loadMore = () => this.load(false);
  retry = () => this.load(true);
  private async load(retry: boolean): Promise<void> {
    if (this.controller || !this.state.hasMore || (this.state.error && !retry)) return;
    const controller = new AbortController();
    this.controller = controller;
    const generation = ++this.generation;
    const cursor = this.state.nextCursor;
    this.update({ loading: true, error: null });
    try {
      const page = await this.fetchPage(cursor, controller.signal);
      if (generation !== this.generation) return;
      this.append(page, cursor);
    } catch (error) {
      if (!controller.signal.aborted && generation === this.generation)
        this.update({ error: this.errorText(error) ?? 'Phiên đăng nhập đã hết hạn' });
    } finally {
      if (generation === this.generation) {
        this.controller = null;
        this.update({ loading: false });
      }
    }
  }
  private append(page: CursorPage<T>, cursor: string | null): void {
    if (page.hasMore && (!page.nextCursor || page.nextCursor === cursor))
      throw new Error('Con trỏ tải bài không tiến lên');
    const seen = new Set(this.state.items.map((item) => item.id));
    const added = page.items.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
    this.update({
      items: [...this.state.items, ...added],
      total: page.total,
      hasMore: page.hasMore,
      nextCursor: page.nextCursor,
      loaded: true,
    });
  }
  cancel = () => {
    ++this.generation;
    this.controller?.abort();
    this.controller = null;
    this.update({ loading: false });
  };
}
