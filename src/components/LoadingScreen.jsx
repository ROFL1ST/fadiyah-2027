import { useEffect, useRef, useState } from 'react';
import { GALLERY_ITEMS, HERO_PHOTO, POTTERY_VIDEO } from '../data/memories.js';
import {
  collectMediaManifest,
  formatBytes,
  preloadAllMedia,
} from '../utils/mediaPreloader.js';
import { BoyCharacter, FadiyahCharacter } from './WorldCharacters.jsx';
import { AlertIcon, CheckIcon, RefreshIcon } from './Icons.jsx';

const MANIFEST = collectMediaManifest(HERO_PHOTO, GALLERY_ITEMS, POTTERY_VIDEO);

export default function LoadingScreen({ motionEnabled, onComplete }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  const [progress, setProgress] = useState({
    percent: 0,
    completedImages: 0,
    totalImages: MANIFEST.imageUrls.length,
    failedImages: 0,
    videoLoadedBytes: 0,
    videoTotalBytes: 0,
    videoDone: false,
    videoFailed: false,
    videoBlobUrl: null,
    stageLabel: 'Menyiapkan foto kenangan',
  });

  const controllerRef = useRef(null);
  const doneTimerRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const motionRef = useRef(motionEnabled);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    motionRef.current = motionEnabled;
  }, [motionEnabled]);

  useEffect(() => {
    const controller = new AbortController();
    controllerRef.current = controller;

    setStatus('loading');
    setProgress({
      percent: 0,
      completedImages: 0,
      totalImages: MANIFEST.imageUrls.length,
      failedImages: 0,
      videoLoadedBytes: 0,
      videoTotalBytes: 0,
      videoDone: false,
      videoFailed: false,
      videoBlobUrl: null,
      stageLabel: 'Mengunduh foto kenangan',
    });

    let active = true;

    preloadAllMedia({
      imageUrls: MANIFEST.imageUrls,
      videoUrl: MANIFEST.videoUrl,
      signal: controller.signal,
      onProgress: (next) => {
        if (!active) return;
        setProgress(next);
      },
    }).then((result) => {
      if (!active || result.aborted) return;

      if (result.failedImages > 0 || result.videoFailed) {
        setStatus('error');
        setProgress((prev) => ({
          ...prev,
          failedImages: result.failedImages,
          videoFailed: result.videoFailed,
          videoBlobUrl: result.videoBlobUrl,
          stageLabel: 'Sebagian media belum berhasil diunduh',
        }));
        return;
      }

      setStatus('ready');
      doneTimerRef.current = window.setTimeout(
        () => {
          onCompleteRef.current(result.videoBlobUrl);
        },
        motionRef.current ? 420 : 80
      );
    });

    return () => {
      active = false;
      if (doneTimerRef.current) {
        window.clearTimeout(doneTimerRef.current);
        doneTimerRef.current = null;
      }
      controller.abort();
    };
  }, [attempt]);

  const handleSkip = () => {
    if (doneTimerRef.current) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
    controllerRef.current?.abort();
    onCompleteRef.current(null);
  };

  const handleRetry = () => {
    if (progress.videoBlobUrl) {
      URL.revokeObjectURL(progress.videoBlobUrl);
    }
    setAttempt((prev) => prev + 1);
  };

  const handleContinueAfterError = () => {
    onCompleteRef.current(progress.videoBlobUrl || null);
  };

  const percent = status === 'ready' ? 100 : progress.percent;

  const videoStatusText = progress.videoFailed
    ? 'Gagal diunduh'
    : progress.videoDone
      ? progress.videoTotalBytes > 0
        ? `Siap (${formatBytes(progress.videoTotalBytes)})`
        : 'Siap'
      : progress.videoTotalBytes > 0
        ? `${formatBytes(progress.videoLoadedBytes)} / ${formatBytes(progress.videoTotalBytes)}`
        : progress.videoLoadedBytes > 0
          ? formatBytes(progress.videoLoadedBytes)
          : 'Menyiapkan...';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preloader-heading"
      aria-busy={status === 'loading'}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto px-4 py-8 text-porcelain"
      style={{
        background: 'linear-gradient(180deg, #1E4E8C 0%, #102B57 52%, #0B1A33 100%)',
      }}
    >
      <div className="w-full max-w-lg rounded-sm border border-porcelain/25 bg-midnight-elevated p-5 sm:p-7 shadow-[0_28px_68px_-24px_rgba(3,9,22,0.9)] space-y-5">
        <div className="space-y-1.5">
          <h1
            id="preloader-heading"
            className="font-display text-3xl sm:text-4xl leading-tight font-normal text-porcelain"
          >
            Menyiapkan <span className="italic text-gold">Kenangan</span>
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-gold tabular-nums">
            Blue Hour · 21 Desember 2026
          </p>
        </div>

        {/* Mini Platformer Progress Track */}
        <div
          className="relative h-24 w-full overflow-hidden rounded-sm border border-porcelain/20 bg-midnight px-3"
          aria-hidden="true"
        >
          <div className="absolute inset-x-0 bottom-0 h-3 bg-cobalt border-t-2 border-gold" />

          <div
            className="absolute bottom-2.5 z-10 transition-[left] duration-150 ease-out"
            style={{ left: `calc(12px + (100% - 112px) * ${percent / 100})` }}
          >
            <BoyCharacter
              isWalking={motionEnabled && status === 'loading'}
              isAirborne={false}
              facing={1}
              className="w-10 h-15"
            />
          </div>

          <div className="absolute bottom-2.5 right-3">
            <FadiyahCharacter isReunited={percent >= 100} className="w-10 h-15" />
          </div>
        </div>

        {/* Accessible Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-medium text-mist truncate">{progress.stageLabel}</span>
            <span className="shrink-0 font-bold text-gold tabular-nums">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres unduhan media"
            className="h-3 w-full overflow-hidden rounded-xs border border-porcelain/20 bg-cobalt"
          >
            <div
              className="h-full bg-gold transition-[width] duration-150 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Real Media Readouts */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-sm border border-porcelain/15 bg-midnight px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-mist">Foto kenangan</p>
            <p className="mt-0.5 text-sm font-semibold text-porcelain tabular-nums">
              {progress.completedImages}/{progress.totalImages}
              {progress.failedImages > 0 ? ` (${progress.failedImages} gagal)` : ''}
            </p>
          </div>
          <div className="rounded-sm border border-porcelain/15 bg-midnight px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-mist">Video pottery</p>
            <p className="mt-0.5 text-sm font-semibold text-porcelain tabular-nums">
              {videoStatusText}
            </p>
          </div>
        </div>

        {status === 'ready' && (
          <p className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gold">
            <CheckIcon className="h-4 w-4 shrink-0" />
            <span>Semua media siap! Membuka layar awal...</span>
          </p>
        )}

        {status === 'error' && (
          <div
            role="alert"
            className="rounded-sm border border-gold/55 bg-midnight px-4 py-3 text-xs sm:text-sm text-porcelain space-y-1"
          >
            <p className="flex items-center gap-2 font-semibold text-gold">
              <AlertIcon className="h-4 w-4 shrink-0" />
              <span>Unduhan belum lengkap</span>
            </p>
            <p className="text-mist leading-relaxed">
              {progress.failedImages > 0 ? `${progress.failedImages} foto` : ''}
              {progress.failedImages > 0 && progress.videoFailed ? ' dan ' : ''}
              {progress.videoFailed ? 'video pottery' : ''} gagal diunduh. Kamu bisa mencoba ulang
              atau tetap masuk ke permainan.
            </p>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {status === 'error' ? (
            <>
              <button
                type="button"
                onClick={handleContinueAfterError}
                className="inline-flex min-h-11 items-center justify-center rounded-sm border border-porcelain/30 bg-midnight px-4 py-2.5 text-xs sm:text-sm font-medium text-porcelain transition-colors hover:border-gold hover:text-gold"
              >
                Lanjut masuk
              </button>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-xs sm:text-sm font-bold text-midnight transition-colors hover:bg-porcelain"
              >
                <RefreshIcon className="h-4 w-4" />
                <span>Coba unduh ulang</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleSkip}
              disabled={status === 'ready'}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-porcelain/30 bg-midnight px-4 py-2.5 text-xs sm:text-sm font-medium text-porcelain transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
            >
              Lewati, muat sambil main
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
