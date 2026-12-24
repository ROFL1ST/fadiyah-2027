export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function computePreloadProgress({
  completedImages = 0,
  totalImages = 0,
  videoLoadedBytes = 0,
  videoTotalBytes = 0,
  videoDone = false,
}) {
  const imgRatio = totalImages > 0 ? Math.min(1, Math.max(0, completedImages / totalImages)) : 1;
  const vidRatio = videoDone
    ? 1
    : videoTotalBytes > 0
      ? Math.min(1, Math.max(0, videoLoadedBytes / videoTotalBytes))
      : 0;
  return Math.min(100, Math.max(0, Math.round((imgRatio * 0.45 + vidRatio * 0.55) * 100)));
}

export function collectMediaManifest(heroPhoto, galleryItems, potteryVideo) {
  const seen = new Set();
  const imageUrls = [];

  const pushUnique = (src) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    imageUrls.push(src);
  };

  if (heroPhoto?.src) pushUnique(heroPhoto.src);
  if (Array.isArray(galleryItems)) {
    for (const item of galleryItems) {
      pushUnique(item?.src);
    }
  }

  return {
    imageUrls,
    videoUrl: potteryVideo?.src || '',
  };
}

function loadSingleImage(url, signal) {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve({ ok: false, aborted: true });
      return;
    }

    const img = new Image();
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', onAbort);
      img.onload = null;
      img.onerror = null;
      resolve(result);
    };

    const onAbort = () => {
      img.src = '';
      finish({ ok: false, aborted: true });
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(() => finish({ ok: true, aborted: false }));
      } else {
        finish({ ok: true, aborted: false });
      }
    };
    img.onerror = () => finish({ ok: false, aborted: false });
    img.src = url;
  });
}

export async function preloadAllMedia({ imageUrls = [], videoUrl = '', signal, onProgress }) {
  const state = {
    completedImages: 0,
    totalImages: imageUrls.length,
    failedImages: 0,
    videoLoadedBytes: 0,
    videoTotalBytes: 0,
    videoDone: !videoUrl,
    videoFailed: false,
    videoBlobUrl: null,
    stageLabel: 'Mengunduh foto kenangan',
  };

  const emit = () => {
    if (signal?.aborted) return;
    onProgress?.({ ...state, percent: computePreloadProgress(state) });
  };

  emit();

  const downloadVideo = async () => {
    if (!videoUrl || signal?.aborted) return;
    let lastEmitAt = 0;

    try {
      const response = await fetch(videoUrl, { signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentLength = Number(response.headers.get('content-length') || 0);
      if (Number.isFinite(contentLength) && contentLength > 0) {
        state.videoTotalBytes = contentLength;
      }
      state.stageLabel = 'Mengunduh video pottery';
      emit();

      let blob;
      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const chunks = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            state.videoLoadedBytes += value.byteLength;
            const now = Date.now();
            if (now - lastEmitAt >= 80) {
              lastEmitAt = now;
              emit();
            }
          }
        }
        blob = new Blob(chunks, { type: 'video/mp4' });
      } else {
        blob = await response.blob();
        state.videoLoadedBytes = blob.size;
        if (!state.videoTotalBytes) state.videoTotalBytes = blob.size;
      }

      if (signal?.aborted) return;

      const blobUrl = URL.createObjectURL(blob);
      if (signal?.aborted) {
        URL.revokeObjectURL(blobUrl);
        return;
      }

      state.videoBlobUrl = blobUrl;
      state.videoDone = true;
      if (!state.videoTotalBytes) state.videoTotalBytes = state.videoLoadedBytes;
      emit();
    } catch (error) {
      if (error?.name === 'AbortError' || signal?.aborted) return;
      state.videoFailed = true;
      state.videoDone = true;
      emit();
    }
  };

  // Run image batches of 4 so the hero photo finishes first and network stays responsive
  const BATCH_SIZE = 4;
  let videoTask = null;

  for (let i = 0; i < imageUrls.length; i += BATCH_SIZE) {
    if (signal?.aborted) break;
    const batch = imageUrls.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(batch.map((url) => loadSingleImage(url, signal)));
    for (const res of results) {
      if (res.aborted) break;
      state.completedImages += 1;
      if (!res.ok) state.failedImages += 1;
    }
    emit();

    if (i === 0 && videoUrl && !signal?.aborted) {
      videoTask = downloadVideo();
    }
  }

  if (!videoTask && videoUrl && !signal?.aborted) {
    videoTask = downloadVideo();
  }

  if (videoTask) {
    await videoTask;
  }

  if (signal?.aborted) {
    if (state.videoBlobUrl) {
      URL.revokeObjectURL(state.videoBlobUrl);
      state.videoBlobUrl = null;
    }
    return { aborted: true };
  }

  state.stageLabel =
    state.failedImages > 0 || state.videoFailed
      ? 'Sebagian media belum berhasil diunduh'
      : 'Semua media siap!';
  emit();

  return {
    aborted: false,
    completedImages: state.completedImages,
    totalImages: state.totalImages,
    failedImages: state.failedImages,
    videoFailed: state.videoFailed,
    videoBlobUrl: state.videoBlobUrl,
  };
}
