/// <reference lib="webworker" />

interface DecodeRequest {
  id: string;
  file: Blob;
}

interface DecodeSuccess {
  id: string;
  ok: true;
  blob: Blob;
}

interface DecodeError {
  id: string;
  ok: false;
  error: string;
}

self.onmessage = async (event: MessageEvent<DecodeRequest>) => {
  const { id, file } = event.data;
  try {
    const { heicTo } = await import('heic-to');
    const converted = await heicTo({
      blob: file,
      type: 'image/png',
      quality: 0.95,
    });
    const out: DecodeSuccess = { id, ok: true, blob: converted };
    self.postMessage(out);
  } catch (err) {
    const out: DecodeError = {
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to decode HEIC/HEIF image.',
    };
    self.postMessage(out);
  }
};
