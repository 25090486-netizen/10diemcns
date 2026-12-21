import {
  CHARM_OPTIONS,
  COLOR_OPTIONS,
  DEFAULT_HEART_CONFIG,
  FRAME_OPTIONS,
  MATERIAL_OPTIONS,
  type HeartCharmId,
  type HeartColorId,
  type HeartConfig,
  type HeartFrameId,
  type HeartMaterialId,
} from '../types/valentime';

const MATERIAL_SET = new Set<string>(MATERIAL_OPTIONS.map((m) => m.id));
const COLOR_SET = new Set<string>(COLOR_OPTIONS.map((c) => c.id));
const FRAME_SET = new Set<string>(FRAME_OPTIONS.map((f) => f.id));
const CHARM_SET = new Set<string>(CHARM_OPTIONS.map((c) => c.id));

function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(input: string): string {
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeHeartConfig(config: HeartConfig): string {
  const payload = {
    m: config.material,
    c: config.color,
    f: config.frame,
    k: config.charms,
    t: config.to.slice(0, 40),
    s: config.from.slice(0, 40),
    n: config.note.slice(0, 160),
  };
  return utf8ToBase64Url(JSON.stringify(payload));
}

export function decodeHeartConfig(raw: string): HeartConfig | null {
  try {
    const parsed = JSON.parse(base64UrlToUtf8(raw)) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    const material =
      typeof parsed.m === 'string' && MATERIAL_SET.has(parsed.m)
        ? (parsed.m as HeartMaterialId)
        : DEFAULT_HEART_CONFIG.material;
    const color =
      typeof parsed.c === 'string' && COLOR_SET.has(parsed.c)
        ? (parsed.c as HeartColorId)
        : DEFAULT_HEART_CONFIG.color;
    const frame =
      typeof parsed.f === 'string' && FRAME_SET.has(parsed.f)
        ? (parsed.f as HeartFrameId)
        : DEFAULT_HEART_CONFIG.frame;
    const charms = Array.isArray(parsed.k)
      ? parsed.k.filter(
          (item): item is HeartCharmId =>
            typeof item === 'string' && CHARM_SET.has(item),
        )
      : DEFAULT_HEART_CONFIG.charms;

    return {
      material,
      color,
      frame,
      charms,
      to:
        typeof parsed.t === 'string' && parsed.t.trim().length > 0
          ? parsed.t.slice(0, 40)
          : DEFAULT_HEART_CONFIG.to,
      from:
        typeof parsed.s === 'string' && parsed.s.trim().length > 0
          ? parsed.s.slice(0, 40)
          : DEFAULT_HEART_CONFIG.from,
      note:
        typeof parsed.n === 'string' && parsed.n.trim().length > 0
          ? parsed.n.slice(0, 160)
          : DEFAULT_HEART_CONFIG.note,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(config: HeartConfig): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('v', encodeHeartConfig(config));
  return url.toString();
}

export function readSharedConfigFromUrl(): HeartConfig | null {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('v');
  if (!raw) return null;
  return decodeHeartConfig(raw);
}
