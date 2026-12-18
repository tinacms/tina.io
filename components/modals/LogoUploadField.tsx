'use client';
import { Upload, X } from 'lucide-react';
import Image from 'next/image';
import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { ICON_BUTTON } from '@/component/styles/buttons';
import { CAPTION, FIELD } from '@/component/styles/typography';
import { StatusMessage } from '@/component/ui/StatusMessage';
import {
  detectLogoType,
  LOGO_ACCEPT,
  LOGO_ERROR_MESSAGES,
  type LogoErrorReason,
  MAX_LOGO_BYTES,
} from '@/utils/logoUpload';

// The server checks again, and is the only check of what's inside an SVG.
// This one just tells people about a wrong file straight away.
const checkLogo = async (file: File): Promise<LogoErrorReason | null> => {
  if (file.size > MAX_LOGO_BYTES) {
    return 'too-large';
  }
  const type = detectLogoType(new Uint8Array(await file.arrayBuffer()));
  return type ? null : 'unsupported-type';
};

interface LogoUploadFieldProps {
  file: File | null;
  error: LogoErrorReason | null;
  disabled?: boolean;
  onFileChange: (file: File | null) => void;
  onError: (reason: LogoErrorReason | null) => void;
}

export const LogoUploadField = ({
  file,
  error,
  disabled,
  onFileChange,
  onError,
}: LogoUploadFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const errorId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Object URLs hold the file in memory until revoked.
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Clear the native input when the form resets or the logo is removed, so
  // picking the same file again still fires a change.
  useEffect(() => {
    if (!file && inputRef.current) {
      inputRef.current.value = '';
    }
  }, [file]);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) {
      return;
    }
    const reason = await checkLogo(selected);
    if (reason) {
      e.target.value = '';
      onFileChange(null);
      onError(reason);
      return;
    }
    onError(null);
    onFileChange(selected);
  };

  const removeLogo = () => {
    onFileChange(null);
    onError(null);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center gap-2">
        {/* The same shell as Input and FormSelect, drawn on the label because
            the native file input can't be styled. */}
        <label
          className={`flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[5px] bg-white px-4 ${FIELD} shadow-input transition-shadow duration-[85ms] ease-out hover:shadow-input-hover has-focus:shadow-input-focus has-disabled:cursor-not-allowed has-disabled:opacity-50`}
          data-empty={file ? undefined : ''}
        >
          <input
            ref={inputRef}
            type="file"
            accept={LOGO_ACCEPT}
            onChange={handleChange}
            disabled={disabled}
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            aria-invalid={error ? true : undefined}
            className="sr-only"
          />
          {previewUrl && (
            <span className="relative h-6 w-12 shrink-0">
              <Image
                src={previewUrl}
                alt=""
                fill
                unoptimized
                className="object-contain object-left"
              />
            </span>
          )}
          <span className="min-w-0 flex-1 truncate">
            {file ? file.name : 'Logo (optional)'}
          </span>
          <Upload aria-hidden="true" className="h-4 w-4 shrink-0 opacity-50" />
        </label>
        {file && (
          <button
            type="button"
            onClick={removeLogo}
            disabled={disabled}
            aria-label="Remove logo"
            className={ICON_BUTTON}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </div>
      <p id={hintId} className={CAPTION}>
        SVG, PNG or WebP, up to 2 MB. SVG is best; a PNG should be at least
        320px wide.
      </p>
      {error && (
        <StatusMessage type="error">
          <span id={errorId}>{LOGO_ERROR_MESSAGES[error]}</span>
        </StatusMessage>
      )}
    </div>
  );
};
