import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentLoadingTask } from "pdfjs-dist/legacy/build/pdf.mjs";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

export default function MobileResumePage({ src, onLoadingChange }: {
  src: string; onLoadingChange: (loading: boolean) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const request = new AbortController();
    let documentTask: PDFDocumentLoadingTask | undefined;
    setStatus("loading");
    onLoadingChange(true);

    async function renderPage(target: HTMLCanvasElement) {
      try {
        const response = await fetch(src, { cache: "no-cache", signal: request.signal });
        if (!response.ok) throw new Error("Resume PDF could not be loaded");
        const data = await response.arrayBuffer();
        if (request.signal.aborted) return;
        documentTask = getDocument({ data });
        const document = await documentTask.promise;
        const page = await document.getPage(1);
        if (request.signal.aborted) return;
        const viewport = page.getViewport({ scale: 2.25 });
        target.width = Math.ceil(viewport.width);
        target.height = Math.ceil(viewport.height);
        await page.render({ canvas: target, viewport }).promise;
        if (!request.signal.aborted) setStatus("ready");
      } catch {
        if (!request.signal.aborted) setStatus("error");
      } finally {
        if (!request.signal.aborted) onLoadingChange(false);
      }
    }

    void renderPage(canvas);
    return () => {
      request.abort();
      void documentTask?.destroy().catch(() => {});
    };
  }, [src, onLoadingChange]);

  return (
    <a className="resume-page" href={src} target="_blank" rel="noreferrer" aria-label="Open resume PDF">
      <canvas ref={canvasRef} hidden={status !== "ready"} role="img" aria-label="First page of Evan Lee’s resume" />
      {status === "error" && <span className="resume-page-status">Open the resume PDF</span>}
    </a>
  );
}
