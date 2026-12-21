/** The parts of the claude.ai page runtime this app uses. Only present when the page is opened in Claude. */
export interface SampleOptions {
  images?: Blob[];
  cache?: boolean | { gcTime?: number };
  onText?: (update: { text: string; delta: string }) => void;
  signal?: AbortSignal;
  effort?: 'low' | 'medium' | 'high';
  model?: string;
  modelTier?: 'quick' | 'default' | 'complex';
}
export interface Sample {
  (input: string, options?: SampleOptions): Promise<{ text: string; truncated: boolean; /** The named model, when it was the one that answered. */ modelApplied?: string }>;
  json(input: string, options?: SampleOptions): Promise<unknown>;
  limits(): Promise<{ images?: { maxCount: number } }>;
}

export interface Snapshot {
  id: string;
  exists: boolean;
  data(): Record<string, unknown> | undefined;
}
export interface DocRef {
  set(data: Record<string, unknown>): Promise<void>;
  delete(): Promise<void>;
}
export interface Collection {
  doc(id: string): DocRef;
  get(): Promise<{ docs: Snapshot[] }>;
  onSnapshot(
    next: (snap: { docs: Snapshot[]; metadata: { fromCache: boolean; hasPendingWrites: boolean } }) => void,
    error?: (e: { code: string }) => void,
  ): () => void;
}

interface Capabilities {
  sample: Sample;
  db: { collection(path: string): Collection };
  user: { id(): Promise<string | null> };
}

declare global {
  interface Window {
    claude?: { use<K extends keyof Capabilities>(name: K): Promise<Capabilities[K] | null> };
  }
}

/** Null when this view cannot provide it. */
export const use = async <K extends keyof Capabilities>(name: K): Promise<Capabilities[K] | null> =>
  (await window.claude?.use(name)) ?? null;
