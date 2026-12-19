import React, { useEffect, useRef, useState } from 'react';
import { SAMPLE_OCR_PRESETS } from '../data/demoData';
import { getSpeechLangCode, getTranslation } from '../data/i18n';
import {
  ACCEPTED_EXTENSIONS,
  extractReportFromFile,
  generateSampleReportImageFile,
} from '../utils/fileExtractor';
import { extractReportDate } from '../utils/reportParser';
import { isSpeechRecognitionSupported, startDictation } from '../utils/voice';

export default function UploadSection({ language = 'en', onSaveAnalyzedReport }) {
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const t = getTranslation(language);

  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, stage: '', detail: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [warningMsg, setWarningMsg] = useState('');

  const [sourceFileName, setSourceFileName] = useState('');
  const [extractionMethod, setExtractionMethod] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSampleGenerated, setIsSampleGenerated] = useState(false);

  const [reviewReady, setReviewReady] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportDate, setReportDate] = useState('');
  const [editableText, setEditableText] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
      }
    };
  }, [previewUrl]);

  const stopVoiceDictation = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsDictating(false);
  };

  const handleToggleDictation = () => {
    if (isDictating) {
      stopVoiceDictation();
      return;
    }
    setErrorMsg('');
    const rec = startDictation(getSpeechLangCode(language), {
      onResult: (chunk) => {
        setEditableText((prev) => (prev ? `${prev.trimEnd()}\n${chunk.trim()}` : chunk.trim()));
      },
      onEnd: () => {
        setIsDictating(false);
        recognitionRef.current = null;
      },
      onError: (msg) => {
        setIsDictating(false);
        recognitionRef.current = null;
        setErrorMsg(msg);
      },
    });
    if (rec) {
      recognitionRef.current = rec;
      setIsDictating(true);
    }
  };

  const resetUploadState = () => {
    stopVoiceDictation();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setSourceFileName('');
    setExtractionMethod('');
    setIsSampleGenerated(false);
    setReviewReady(false);
    setReportTitle('');
    setReportDate('');
    setEditableText('');
    setErrorMsg('');
    setWarningMsg('');
    setProgress({ percent: 0, stage: '', detail: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processFile = async (file, sampleMeta = null) => {
    setErrorMsg('');
    setWarningMsg('');
    setIsProcessing(true);
    setProgress({ percent: 5, stage: 'Starting file intake...', detail: file?.name || '' });

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (file && file.type && file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }

    try {
      const result = await extractReportFromFile(file, setProgress);
      const detected = extractReportDate(result.text);
      const baseTitle =
        sampleMeta?.title ||
        file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ') ||
        'Uploaded Medical Report';

      setSourceFileName(file.name);
      setExtractionMethod(result.method);
      setIsSampleGenerated(Boolean(sampleMeta));
      setReportTitle(baseTitle);
      setReportDate(detected || '');
      setEditableText(result.text);
      if (result.warning) setWarningMsg(result.warning);
      setReviewReady(true);
    } catch (err) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      setErrorMsg(
        err?.message ||
          'Unable to extract text from this file. You can try another file or enter text manually.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (isProcessing) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const handleRunSampleOcr = async (preset) => {
    if (isProcessing) return;
    const file = await generateSampleReportImageFile(preset);
    await processFile(file, { title: preset.title });
  };

  const handleManualEntry = () => {
    setErrorMsg('');
    setWarningMsg('');
    setSourceFileName('manual-text-entry');
    setExtractionMethod('Manual Text Entry');
    setIsSampleGenerated(false);
    setReportTitle('Entered Laboratory Report');
    setReportDate('');
    setEditableText('');
    setReviewReady(true);
  };

  const handleAnalyzeSubmit = (e) => {
    e.preventDefault();
    const trimmed = editableText.trim();
    if (trimmed.length < 5) {
      setErrorMsg('Please provide or review report text before running analysis.');
      return;
    }

    onSaveAnalyzedReport({
      title: reportTitle.trim() || 'Uploaded Medical Report',
      reportDate: reportDate || extractReportDate(trimmed) || null,
      rawText: trimmed,
      sourceFileName,
      extractionMethod: extractionMethod || 'Reviewed Text',
      isFictionalDemo: isSampleGenerated,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Step Indicator */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {t.upload.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {t.upload.subtitle}
            </p>
          </div>
          <ol className="flex items-center gap-2 text-xs font-semibold shrink-0" aria-label="Upload workflow steps">
            <li
              className={`px-2.5 py-1 rounded-full border ${
                !reviewReady
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-teal-50 text-teal-800 border-teal-200'
              }`}
            >
              1. Upload
            </li>
            <span className="text-slate-400" aria-hidden="true">→</span>
            <li
              className={`px-2.5 py-1 rounded-full border ${
                reviewReady
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              2. Review &amp; Edit
            </li>
            <span className="text-slate-400" aria-hidden="true">→</span>
            <li className="px-2.5 py-1 rounded-full border bg-slate-100 text-slate-500 border-slate-200">
              3. Summary
            </li>
          </ol>
        </div>
      </section>

      {/* Dropzone & Sample OCR Triggers */}
      {!reviewReady && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
              dragActive
                ? 'border-sky-600 bg-sky-50/70'
                : 'border-slate-300 bg-slate-50/60 hover:border-sky-400'
            }`}
          >
            <input
              ref={fileInputRef}
              id="report-file-input"
              type="file"
              accept={ACCEPTED_EXTENSIONS.join(',')}
              onChange={handleFileChange}
              disabled={isProcessing}
              className="sr-only"
            />

            <div className="mx-auto w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>

            <h2 className="text-base font-bold text-slate-900">
              {t.upload.dropTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {t.upload.dropSub}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <label
                htmlFor="report-file-input"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 transition cursor-pointer ${
                  isProcessing ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                {t.upload.chooseFile}
              </label>

              <button
                type="button"
                onClick={handleManualEntry}
                disabled={isProcessing}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 transition cursor-pointer"
              >
                {t.upload.pasteManual}
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          {isProcessing && (
            <div
              aria-live="polite"
              className="rounded-xl bg-sky-50 border border-sky-200 p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-sky-950">
                <span>{progress.stage}</span>
                <span>{progress.percent}%</span>
              </div>
              <div className="w-full h-2.5 bg-sky-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-700 transition-all duration-200"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              {progress.detail && (
                <p className="text-xs text-sky-800">{progress.detail}</p>
              )}
            </div>
          )}

          {/* Error Box */}
          {errorMsg && (
            <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-900 space-y-2.5">
              <div>
                <p className="font-bold">Upload / Extraction Notice</p>
                <p className="mt-1 text-xs sm:text-sm">{errorMsg}</p>
              </div>
              <button
                type="button"
                onClick={handleManualEntry}
                className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-rose-900 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
              >
                Enter Text Manually Instead
              </button>
            </div>
          )}

          {/* Quick Fictional OCR Test Presets */}
          <div className="pt-4 border-t border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Project Demonstration: Test Live OCR with Fictional Images
            </p>
            <div className="flex flex-wrap gap-2.5">
              {SAMPLE_OCR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleRunSampleOcr(preset)}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition cursor-pointer disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Step 2: Review & Edit Extracted Text */}
      {reviewReady && (
        <form
          onSubmit={handleAnalyzeSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 mb-1">
                Step 2: Review &amp; Correct Text Before Analysis
              </span>
              <h2 className="text-lg font-bold text-slate-900">Verify Extracted Content</h2>
              <p className="text-xs text-slate-500">
                Method: {extractionMethod} {sourceFileName ? `• File: ${sourceFileName}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={resetUploadState}
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
            >
              Upload Different File
            </button>
          </div>

          {extractionMethod !== 'Manual Text Entry' && !errorMsg && (
            <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs sm:text-sm text-emerald-900">
              <strong>Text extracted successfully</strong> ({extractionMethod}). Please review the lines below and correct any OCR misreads before running analysis.
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs sm:text-sm text-rose-900">
              {errorMsg}
            </div>
          )}

          {warningMsg && (
            <div role="status" className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-900">
              {warningMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="report-title-input" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Report Title
              </label>
              <input
                id="report-title-input"
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="e.g., Annual Blood Work"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <div>
              <label htmlFor="report-date-input" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Report Date <span className="font-normal text-slate-400">(used for history &amp; trends)</span>
              </label>
              <input
                id="report-date-input"
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          </div>

          <div className={`grid grid-cols-1 ${previewUrl ? 'lg:grid-cols-2' : ''} gap-5 items-start`}>
            {previewUrl && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Uploaded Image Preview (for cross-checking numbers)
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 overflow-hidden">
                  <img
                    src={previewUrl}
                    alt="Uploaded report preview for verifying extracted text"
                    className="w-full max-h-96 object-contain rounded-lg"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="extracted-text-editor" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Extracted Report Text (Editable)
                </label>
                {isSpeechRecognitionSupported() && (
                  <button
                    type="button"
                    onClick={handleToggleDictation}
                    aria-pressed={isDictating}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      isDictating
                        ? 'bg-rose-50 border-rose-300 text-rose-800 animate-pulse'
                        : 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <span>{isDictating ? t.upload.stopDictateBtn : t.upload.dictateBtn}</span>
                  </button>
                )}
              </div>
              <textarea
                id="extracted-text-editor"
                rows={13}
                value={editableText}
                onChange={(e) => setEditableText(e.target.value)}
                placeholder="Example format:&#10;Date: 2026-12-01&#10;Hemoglobin: 14.2 g/dL (Ref: 13.5 - 17.5)&#10;Fasting Glucose: 103 mg/dL (Ref: 70 - 99)"
                className="w-full p-3.5 rounded-xl border border-slate-300 font-mono text-xs sm:text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <p className="text-[11px] text-slate-500">
                Tip: Check OCR digits carefully (e.g., 1 vs l, 0 vs O) and ensure each measurement sits on its own line with any reference range printed on your report.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={resetUploadState}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition cursor-pointer"
            >
              {t.upload.analyzeSave}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
