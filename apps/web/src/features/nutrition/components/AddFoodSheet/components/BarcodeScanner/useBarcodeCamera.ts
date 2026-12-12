import { type RefObject, useEffect, useRef, useState } from 'react';

/** The parts of the Barcode Detection API used here (Chromium and Android; not Safari yet). */
interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>;
}
type BarcodeDetectorConstructor = new (options: { formats: string[] }) => BarcodeDetectorLike;

const detectorClass = (): BarcodeDetectorConstructor | null =>
  (globalThis as { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector ?? null;

export const canScanWithCamera = (): boolean =>
  detectorClass() !== null && 'mediaDevices' in navigator;

export type CameraState = 'starting' | 'scanning' | 'denied' | 'unsupported';

/**
 * Streams the rear camera into `video` and reports the first EAN/UPC code it reads. Stops the
 * camera when the component unmounts or a code is found.
 */
export const useBarcodeCamera = (
  video: RefObject<HTMLVideoElement | null>,
  onCode: (code: string) => void,
): CameraState => {
  const [state, setState] = useState<CameraState>(() =>
    canScanWithCamera() ? 'starting' : 'unsupported',
  );
  // The latest callback, so a new one on each render doesn't restart the camera.
  const onCodeRef = useRef(onCode);
  useEffect(() => {
    onCodeRef.current = onCode;
  });

  useEffect(() => {
    const Detector = detectorClass();
    if (!Detector || !canScanWithCamera()) return;
    let stream: MediaStream | null = null;
    let timer = 0;
    let isDone = false;
    const detector = new Detector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });

    const scan = async () => {
      const element = video.current;
      if (isDone || !element) return;
      const codes = await detector.detect(element).catch(() => []);
      const code = codes.find((item) => /^\d{8,14}$/.test(item.rawValue));
      if (code) {
        isDone = true;
        onCodeRef.current(code.rawValue);
        return;
      }
      timer = window.setTimeout(() => void scan(), 250);
    };

    void navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(async (media) => {
        stream = media;
        if (isDone || !video.current) return;
        video.current.srcObject = media;
        await video.current.play();
        setState('scanning');
        void scan();
      })
      .catch(() => {
        setState('denied');
      });

    return () => {
      isDone = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, [video]);

  return state;
};
