import type { PhotoResult } from '../services/planner';
import { PHOTO_FOODS } from './foods';

/** Written next to the weights when the model is trained. */
interface ModelInfo {
  labels: string[];
  /** Below this the model does not count as sure. */
  sure: number;
  /** Side of the square photo the model looks at. */
  size: number;
}

export interface Guess {
  label: string;
  /** From 0 to 1. */
  chance: number;
}

/** Looks at one photo. Null while the model is not there. */
export type Recognise = (image: string) => Promise<{ guess: Guess; sure: number }>;

export function best(scores: ArrayLike<number>, labels: string[]): Guess {
  let top = 0;
  for (let i = 1; i < labels.length; i++) if (scores[i]! > scores[top]!) top = i;
  let sum = 0;
  for (let i = 0; i < labels.length; i++) sum += Math.exp(scores[i]! - scores[top]!);
  return { label: labels[top]!, chance: 1 / sum };
}

/** Null when Claude should look: not sure, food that comes in a package, or no food at all. */
export function toResult({ guess, sure }: { guess: Guess; sure: number }): PhotoResult | null {
  const food = PHOTO_FOODS[guess.label];
  if (!food || guess.chance < sure) return null;
  const { name, per100, grams, piece } = food;
  return {
    name, kind: 'specific', per100, packageGrams: grams, weightFrom: piece ? 'count' : 'estimate',
    ...(piece ? { pieces: { count: 1, grams } } : {}),
    nutritionFrom: 'typical', packaged: false, byModel: true,
  };
}

/** The middle square of the photo, as the model was trained: three layers of values from -1 to 1. */
async function pixels(image: string, size: number): Promise<Float32Array> {
  const img = new Image();
  img.src = image;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  context.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  const area = size * size;
  const out = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) for (let c = 0; c < 3; c++) out[c * area + i] = data[i * 4 + c]! / 127.5 - 1;
  return out;
}

const file = (name: string) => new URL(`photo-model/${name}`, document.baseURI).href;

async function get(name: string): Promise<Response> {
  const reply = await fetch(file(name));
  if (!reply.ok) throw new Error(`${name}: ${reply.status}`);
  return reply;
}

async function load(): Promise<Recognise> {
  const ort = await import('onnxruntime-web/wasm');
  // More threads need a page that is isolated from other sites, which this one is not.
  ort.env.wasm.numThreads = 1;
  const [info, text, wasm] = await Promise.all([
    get('model.json').then((r) => r.json() as Promise<ModelInfo>),
    get('model.txt').then((r) => r.text()),
    get('runtime.wasm').then((r) => r.arrayBuffer()),
  ]);
  ort.env.wasm.wasmBinary = wasm;
  const session = await ort.InferenceSession.create(Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0)), { executionProviders: ['wasm'] });
  return async (image) => {
    const input = new ort.Tensor('float32', await pixels(image, info.size), [1, 3, info.size, info.size]);
    const output = await session.run({ [session.inputNames[0]!]: input });
    return { guess: best(output[session.outputNames[0]!]!.data as Float32Array, info.labels), sure: info.sure };
  };
}

let model: Promise<Recognise> | null = null;

/** Fetched once, the first time a photo is added. A failed attempt is tried again with the next photo. */
export const recogniser = (): Promise<Recognise> => (model ??= load().catch((error: unknown) => {
  model = null;
  throw error;
}));
