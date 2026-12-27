type WorkerResponse =
  | { id: string; ok: true; blob: Blob }
  | { id: string; ok: false; error: string };

let workerInstance: Worker | null = null;
let warningIssued = false;

function getWorker(): Worker {
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./heicWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return workerInstance;
}

export async function decodeHeicWithFallback(
  file: Blob,
  onWarnLazyLoad?: () => void
): Promise<Blob> {
  if (!warningIssued && onWarnLazyLoad) {
    warningIssued = true;
    onWarnLazyLoad();
  }

  if (typeof Worker === 'undefined') {
    throw new Error('HEIC/HEIF decoding requires Web Worker support in this browser.');
  }

  const worker = getWorker();
  const id = crypto.randomUUID();

  return new Promise<Blob>((resolve, reject) => {
    const handleMessage = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.id !== id) return;
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      if (event.data.ok) {
        resolve(event.data.blob);
      } else {
        reject(new Error(event.data.error));
      }
    };

    const handleError = (err: ErrorEvent) => {
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      reject(new Error(err.message || 'HEIC worker error.'));
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);
    worker.postMessage({ id, file });
  });
}
