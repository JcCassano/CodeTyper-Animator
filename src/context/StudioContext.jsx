import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { samples } from '../data/samples';
import { generateVideoFromFrames } from '../lib/ffmpeg';

const StudioContext = createContext(null);

const RECORDING = {
  idle: 'idle',
  capturing: 'capturing',
  captured: 'captured',
  processing: 'processing',
  ready: 'ready',
  error: 'error',
};

const FINAL_HOLD_MS = 600;
const RECORDING_EXPORT_FPS = 30;

export const StudioProvider = ({ children }) => {
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const [inputVisible, setInputVisible] = useState(true);
  const [animationSpeed, setAnimationSpeed] = useState(200);
  const [isPlaying, setIsPlaying] = useState(false);
  const [language, setLanguage] = useState('javascript');

  const [recordOnPlay, setRecordOnPlay] = useState(false);
  const [recordFormat, setRecordFormat] = useState('mp4');
  const [recordingStatus, setRecordingStatus] = useState(RECORDING.idle);
  const [recordingError, setRecordingError] = useState(null);
  const [capturedFrameCount, setCapturedFrameCount] = useState(0);

  const indexRef = useRef(0);
  const animationTimeout = useRef(null);
  const textareaRef = useRef(null);
  const framesRef = useRef([]);

  const [cursor, setCursor] = useState('|');
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setCursor((prev) => (prev === '\u00a0' ? '|' : '\u00a0'));
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  useEffect(() => () => {
    clearTimeout(animationTimeout.current);
  }, []);

  useEffect(() => {
    if (!recordOnPlay) {
      framesRef.current = [];
      setCapturedFrameCount(0);
      setRecordingStatus(RECORDING.idle);
      setRecordingError(null);
    }
  }, [recordOnPlay]);

  const handleInputChange = (event) => {
    setInput(event.target.value);
  };

  const handleSpeedChange = (event) => {
    setAnimationSpeed(Number(event.target.value));
  };

  const beginRecordingSession = () => {
    if (!recordOnPlay) {
      framesRef.current = [];
      setCapturedFrameCount(0);
      setRecordingError(null);
      setRecordingStatus(RECORDING.idle);
      return;
    }
    framesRef.current = [];
    setCapturedFrameCount(0);
    setRecordingError(null);
    setRecordingStatus(RECORDING.capturing);
  };

  const addRecordingFrame = useCallback((frameBytes) => {
    if (!recordOnPlay) return;
    framesRef.current.push(frameBytes);
    setCapturedFrameCount(framesRef.current.length);
  }, [recordOnPlay]);

  const completeRecordingCapture = () => {
    if (!recordOnPlay) {
      setRecordingStatus(RECORDING.idle);
      return;
    }
    if (framesRef.current.length > 0) {
      setCapturedFrameCount(framesRef.current.length);
      setRecordingStatus(RECORDING.captured);
    } else {
      setRecordingStatus(RECORDING.idle);
    }
  };

  const buildRecording = async () => {
    if (!framesRef.current.length) {
      setRecordingError('No frames recorded yet.');
      setRecordingStatus(RECORDING.error);
      return null;
    }

    setRecordingError(null);
    setRecordingStatus(RECORDING.processing);
    try {
      const blob = await generateVideoFromFrames(framesRef.current, recordFormat, RECORDING_EXPORT_FPS);
      const filename = `keystage-${Date.now()}.${recordFormat}`;
      framesRef.current = [];
      setRecordingStatus(RECORDING.ready);
      return { blob, filename };
    } catch (error) {
      setRecordingStatus(RECORDING.error);
      setRecordingError(error?.message || 'Failed to export video');
      return null;
    }
  };

  const animateCode = () => {
    setCode('');
    indexRef.current = 0;
    clearTimeout(animationTimeout.current);
    beginRecordingSession();
    setIsPlaying(true);
    typeCode();
  };

  const typeCode = () => {
    if (indexRef.current < input.length) {
      const nextChar = input.charAt(indexRef.current);
      setCode((prevCode) => prevCode + nextChar);
      indexRef.current += 1;
      const delay = Math.max(16, Math.round(200 - 0.6 * animationSpeed));
      animationTimeout.current = setTimeout(typeCode, delay);
    } else {
      clearTimeout(animationTimeout.current);
      animationTimeout.current = setTimeout(() => {
        setIsPlaying(false);
        completeRecordingCapture();
      }, FINAL_HOLD_MS);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const { selectionStart, selectionEnd } = textareaRef.current;
      const newText = `${input.substring(0, selectionStart)}    ${input.substring(selectionEnd)}`;
      setInput(newText);
      textareaRef.current.selectionStart = selectionStart + 4;
      textareaRef.current.selectionEnd = selectionStart + 4;
    }
  };

  const toggleInputVisibility = () => {
    setInputVisible((prev) => !prev);
  };

  const resetRecordingState = () => {
    framesRef.current = [];
    setCapturedFrameCount(0);
    setRecordingStatus(RECORDING.idle);
    setRecordingError(null);
  };

  const stopPlayback = () => {
    clearTimeout(animationTimeout.current);
    setIsPlaying(false);
    completeRecordingCapture();
  };

  const loadSample = () => {
    const sample = samples[language] || '';
    setInput(sample);
    setCode('');
  };

  const clearInput = () => {
    setInput('');
    setCode('');
  };

  return (
    <StudioContext.Provider value={{
      input,
      setInput,
      code,
      setCode,
      inputVisible,
      toggleInputVisibility,
      animationSpeed,
      setAnimationSpeed,
      cursor,
      handleInputChange,
      handleSpeedChange,
      animateCode,
      handleKeyDown,
      textareaRef,
      recordOnPlay,
      setRecordOnPlay,
      recordFormat,
      setRecordFormat,
      recordingStatus,
      recordingError,
      capturedFrameCount,
      addRecordingFrame,
      buildRecording,
      resetRecordingState,
      isPlaying,
      stopPlayback,
      language,
      setLanguage,
      loadSample,
      clearInput,
    }}>
      {children}
    </StudioContext.Provider>
  );
};

export const useStudio = () => {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used within StudioProvider');
  }
  return ctx;
};

export { RECORDING };
