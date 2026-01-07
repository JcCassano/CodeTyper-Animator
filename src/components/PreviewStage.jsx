import React, { useCallback, useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/plugins/line-numbers/prism-line-numbers';
import html2canvas from 'html2canvas';
import { dataUrlToUint8Array } from '../lib/image';
import { useStudio, RECORDING } from '../context/StudioContext';
import { useTheme } from '../context/ThemeContext';
import { samples } from '../data/samples';

const CAMERA_MARGIN_LINES = 5;
const RECORDING_WIDTH = 1280;
const RECORDING_HEIGHT = 720;
const CAPTURE_MIN_INTERVAL = 33;

const PreviewStage = () => {
  const {
    code,
    input,
    language,
    recordOnPlay,
    recordingStatus,
    addRecordingFrame,
  } = useStudio();
  const { themeKey } = useTheme();
  const shouldShowSample = code.trim().length === 0 && input.trim().length === 0;
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const captureStageRef = useRef(null);
  const captureViewportRef = useRef(null);
  const codeSource = shouldShowSample ? samples[language] || '' : code || '';

  const ensureCursorVisible = useCallback((viewport, behavior) => {
    if (!viewport) {
      return;
    }
    const codeNode = viewport.querySelector('code');
    const computed = codeNode ? window.getComputedStyle(codeNode) : window.getComputedStyle(viewport);
    const lineHeight = parseFloat(computed.lineHeight) || parseFloat(computed.fontSize) || 24;
    const marginPx = CAMERA_MARGIN_LINES * lineHeight;
    const totalLines = Math.max(1, codeSource.split('\n').length);
    const cursorLine = totalLines - 1;
    const cursorTop = cursorLine * lineHeight;
    const cursorBottom = cursorTop + lineHeight;
    const viewTop = viewport.scrollTop;
    const viewBottom = viewTop + viewport.clientHeight;
    const maxScrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);

    let targetScroll = null;
    if (cursorTop - marginPx < viewTop) {
      targetScroll = Math.max(0, cursorTop - marginPx);
    } else if (cursorBottom + marginPx > viewBottom) {
      targetScroll = Math.min(maxScrollTop, cursorBottom + marginPx - viewport.clientHeight);
    }

    if (targetScroll !== null && Number.isFinite(targetScroll)) {
      viewport.scrollTo({
        top: targetScroll,
        behavior,
      });
    }
  }, [codeSource]);

  useEffect(() => {
    const stage = stageRef.current;
    const captureStage = captureStageRef.current;
    const highlight = (root) => {
      if (!root) {
        return;
      }
      const codeElement = root.querySelector('code');
      if (codeElement) {
        Prism.highlightElement(codeElement);
      }
    };
    highlight(stage);
    highlight(captureStage);
    const rafId = requestAnimationFrame(() => {
      ensureCursorVisible(viewportRef.current, recordOnPlay ? 'auto' : 'smooth');
      ensureCursorVisible(captureViewportRef.current, 'auto');
    });
    return () => cancelAnimationFrame(rafId);
  }, [code, language, themeKey, ensureCursorVisible, recordOnPlay]);

  useEffect(() => {
    if (recordingStatus !== RECORDING.capturing) {
      return undefined;
    }
    let cancelled = false;
    let capturing = false;
    let lastCapture = 0;
    let rafId = null;

    const resolveBackground = (target) => {
      const raw = getComputedStyle(target).backgroundColor || '';
      const normalized = raw.replace(/\s+/g, '').toLowerCase();
      if (normalized === 'transparent' || /rgba\([^)]*,0\)/.test(normalized)) {
        const rootBg = getComputedStyle(document.documentElement)
          .getPropertyValue('--code-bg')
          .trim();
        return rootBg || '#111827';
      }
      return raw || '#111827';
    };

    const capture = async () => {
      const captureTarget = captureStageRef.current || stageRef.current;
      if (!captureTarget) {
        return;
      }
      try {
        const stage = captureTarget;
        const rect = stage.getBoundingClientRect();
        const background = resolveBackground(stage);
        const baseScale = recordOnPlay ? RECORDING_WIDTH / rect.width : window.devicePixelRatio || 1;
        const scale = Math.max(1, Math.min(baseScale, 2));
        const canvas = await html2canvas(stage, {
          backgroundColor: background,
          scale,
          width: rect.width,
          height: rect.height,
          windowWidth: rect.width,
          windowHeight: rect.height,
          useCORS: true,
          scrollX: 0,
          scrollY: 0,
        });
        if (!cancelled) {
          const dataUrl = canvas.toDataURL('image/png');
          addRecordingFrame(dataUrlToUint8Array(dataUrl));
        }
      } catch (error) {
        console.error('Frame capture failed', error);
      }
    };

    const tick = (timestamp) => {
      if (cancelled) return;
      if (!capturing && timestamp - lastCapture >= CAPTURE_MIN_INTERVAL) {
        capturing = true;
        capture().finally(() => {
          capturing = false;
          lastCapture = timestamp;
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    capturing = true;
    capture().finally(() => {
      capturing = false;
      lastCapture = performance.now();
    });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [recordingStatus, addRecordingFrame, recordOnPlay]);

  return (
    <section className="panel stage">
      <div className="panel-header">
        <div>
          <h2>Preview Stage</h2>
          <p>Live render with line numbers and syntax tint.</p>
        </div>
        <div className="badge">
          {recordOnPlay ? 'Capture Ready' : 'Preview'}
        </div>
      </div>
      <div
        ref={stageRef}
        className={`stage-frame${recordOnPlay ? ' stage-frame--capture' : ''}`}
      >
        <pre
          ref={viewportRef}
          className={`preview line-numbers language-${language}`}
        >
          <code className={`language-${language}`}>
            {codeSource}
          </code>
        </pre>
      </div>
      {recordOnPlay && (
        <div
          ref={captureStageRef}
          className="stage-frame stage-frame--capture-surface"
          aria-hidden="true"
        >
          <pre
            ref={captureViewportRef}
            className={`preview line-numbers language-${language}`}
          >
            <code className={`language-${language}`}>
              {codeSource}
            </code>
          </pre>
        </div>
      )}
    </section>
  );
};

export default PreviewStage;
