// Thin JS host bridge for Blood's freestanding `wasm32-unknown-unknown` core (`portfolio.wasm`).
// Zero WebAssembly imports: Blood owns all command parsing, theme validation, tab autocomplete,
// portfolio lore, sandbox simulations, and maskon easter-egg detection.

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { ignoreBOM: true });

let instancePromise = null;
let exportsRef = null;
let ready = false;
let wasmSizeBytes = 0;

function allocBytes(ex, bytes) {
  const len = bytes.length;
  const ptr = len > 0 ? ex.blood_alloc(len, 16) : 0;
  if (len > 0) {
    if (!ptr) throw new Error('blood_alloc failed');
    new Uint8Array(ex.memory.buffer, ptr, len).set(bytes);
  }
  return { ptr, len };
}

function freeBytes(ex, alloc) {
  if (alloc.ptr && alloc.len > 0) {
    ex.blood_free(alloc.ptr, alloc.len);
  }
}

function callStringOut(fn) {
  const ex = exportsRef;
  if (!ex) return '';
  let cap = 16384;
  for (let attempt = 0; attempt < 2; attempt++) {
    const allocCap = cap;
    const outPtr = ex.blood_alloc(allocCap, 16);
    if (!outPtr) throw new Error('blood_alloc output buffer failed');
    try {
      const written = fn(ex, outPtr, allocCap) >>> 0;
      if (written > 0) {
        const view = new Uint8Array(ex.memory.buffer, outPtr, written);
        return decoder.decode(view);
      }
      // 0 can mean legitimately empty OR buffer too small; retry once with larger cap
      cap *= 2;
    } finally {
      ex.blood_free(outPtr, allocCap);
    }
  }
  return '';
}

export async function initBloodPortfolio() {
  if (instancePromise) return instancePromise;
  instancePromise = (async () => {
    const res = await fetch('/portfolio.wasm');
    if (!res.ok) throw new Error(`Failed to fetch /portfolio.wasm: ${res.status}`);
    const bytes = await res.arrayBuffer();
    wasmSizeBytes = bytes.byteLength;
    const { module, instance } = await WebAssembly.instantiate(bytes, {});
    const imports = WebAssembly.Module.imports(module);
    if (imports.length !== 0) {
      throw new Error(`Expected zero-import Blood Wasm, got ${imports.length} imports`);
    }
    exportsRef = instance.exports;
    exportsRef.b_portfolio_root(0);
    ready = true;
    return exportsRef;
  })();
  return instancePromise;
}

export function isBloodReady() {
  return ready;
}

export function getBloodVersionHex() {
  if (!exportsRef) return '';
  return `0x${(exportsRef.b_portfolio_version() >>> 0).toString(16)}`;
}

export function getBloodWasmSizeBytes() {
  return wasmSizeBytes;
}

export function bloodExec(cmd, seed = 0) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const c = allocBytes(ex, encoder.encode(String(cmd ?? '')));
    try {
      return ex.b_portfolio_exec(c.ptr, c.len, seed >>> 0, outPtr, outCap);
    } finally {
      freeBytes(ex, c);
    }
  });
  return raw ? JSON.parse(raw) : { action: 'empty', command: '', output: '', value: '' };
}

export function bloodShell(cmd, cwd = '/home/nishchal', prevCwd = '/home/nishchal', isRoot = false, seed = 0) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const c = allocBytes(ex, encoder.encode(String(cmd ?? '')));
    const cw = allocBytes(ex, encoder.encode(String(cwd ?? '/home/nishchal')));
    const pw = allocBytes(ex, encoder.encode(String(prevCwd ?? '/home/nishchal')));
    try {
      return ex.b_portfolio_shell(c.ptr, c.len, cw.ptr, cw.len, pw.ptr, pw.len, isRoot ? 1 : 0, seed >>> 0, outPtr, outCap);
    } finally {
      freeBytes(ex, pw);
      freeBytes(ex, cw);
      freeBytes(ex, c);
    }
  });
  return raw
    ? JSON.parse(raw)
    : {
        action: 'empty',
        command: '',
        output: '',
        value: '',
        cwd,
        prevCwd,
        isRoot,
        prompt: isRoot ? 'root@canon-breaker:/# ' : 'nishchal@canon-breaker:~$ ',
      };
}

export function bloodTab(prefix) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const p = allocBytes(ex, encoder.encode(String(prefix ?? '')));
    try {
      return ex.b_portfolio_tab(p.ptr, p.len, outPtr, outCap);
    } finally {
      freeBytes(ex, p);
    }
  });
  return raw ? JSON.parse(raw) : [];
}

export function bloodTabShell(cwd, input, isRoot = false) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const cw = allocBytes(ex, encoder.encode(String(cwd ?? '/home/nishchal')));
    const inp = allocBytes(ex, encoder.encode(String(input ?? '')));
    try {
      return ex.b_portfolio_tab_shell(cw.ptr, cw.len, inp.ptr, inp.len, isRoot ? 1 : 0, outPtr, outCap);
    } finally {
      freeBytes(ex, inp);
      freeBytes(ex, cw);
    }
  });
  return raw ? JSON.parse(raw) : [];
}

export function bloodAegis(kind, ts) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const k = allocBytes(ex, encoder.encode(String(kind ?? '')));
    const t = allocBytes(ex, encoder.encode(String(ts ?? '')));
    try {
      return ex.b_portfolio_aegis(k.ptr, k.len, t.ptr, t.len, outPtr, outCap);
    } finally {
      freeBytes(ex, t);
      freeBytes(ex, k);
    }
  });
  return raw ? JSON.parse(raw) : { status: 'NOMINAL', logs: [] };
}

export function bloodCve(cveId, seed = 0) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const id = allocBytes(ex, encoder.encode(String(cveId ?? '')));
    try {
      return ex.b_portfolio_cve(id.ptr, id.len, seed >>> 0, outPtr, outCap);
    } finally {
      freeBytes(ex, id);
    }
  });
  return raw ? JSON.parse(raw) : { cve: '', score: '', severity: '', status: '' };
}

export function bloodDocker(ts) {
  const raw = callStringOut((ex, outPtr, outCap) => {
    const t = allocBytes(ex, encoder.encode(String(ts ?? '')));
    try {
      return ex.b_portfolio_docker(t.ptr, t.len, outPtr, outCap);
    } finally {
      freeBytes(ex, t);
    }
  });
  return raw ? JSON.parse(raw) : [];
}

export function bloodData(key) {
  return callStringOut((ex, outPtr, outCap) => {
    const k = allocBytes(ex, encoder.encode(String(key ?? '')));
    try {
      return ex.b_portfolio_data(k.ptr, k.len, outPtr, outCap);
    } finally {
      freeBytes(ex, k);
    }
  });
}

export function bloodCheckMaskon(buf) {
  const ex = exportsRef;
  if (!ex) return false;
  const b = allocBytes(ex, encoder.encode(String(buf ?? '')));
  try {
    return (ex.b_portfolio_maskon(b.ptr, b.len) >>> 0) === 1;
  } finally {
    freeBytes(ex, b);
  }
}
