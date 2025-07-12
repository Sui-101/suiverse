'use client';

import { Upload, Trash2, Loader2, AlertCircle, CheckCircle2, X } from 'lucide-react';
import React, { useState, useCallback, useRef, useMemo } from 'react';
import { clientRequest } from '@/lib/clientApi';
import { toast } from '@/components/toast';
import Image from 'next/image';

// Types
interface UploadResponse {
  key: string;
  url: string;
  uuid: string;
}

interface ImageUploadProps {
  imagePreview: string | null;
  imageId?: string | null;
  onFileChange: (file: File | null, preview: string | null, id?: string | null) => void;
  maxSize?: number; // in MB
  acceptedTypes?: string[];
  className?: string;
  disabled?: boolean;
}

// Constants
const DEFAULT_MAX_SIZE = 10; // MB
const DEFAULT_ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const BYTES_PER_MB = 1024 * 1024;

// Utility functions
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const validateFile = (
  file: File,
  maxSize: number,
  acceptedTypes: string[]
): { isValid: boolean; error?: string } => {
  // Check file type
  if (!acceptedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `File type not supported. Please use: ${acceptedTypes
        .map(type => type.split('/')[1].toUpperCase())
        .join(', ')}`
    };
  }

  // Check file size
  if (file.size > maxSize * BYTES_PER_MB) {
    return {
      isValid: false,
      error: `File size too large. Maximum size: ${maxSize}MB. Your file: ${formatFileSize(file.size)}`
    };
  }

  return { isValid: true };
};

export default function ImageUpload({
  imagePreview,
  imageId,
  onFileChange,
  maxSize = DEFAULT_MAX_SIZE,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  className = '',
  disabled = false
}: ImageUploadProps) {
  // State
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  // Memoized values
  const acceptedTypesText = useMemo(() => {
    return acceptedTypes
      .map(type => type.split('/')[1].toUpperCase())
      .join(', ');
  }, [acceptedTypes]);

  const isUploaded = useMemo(() => {
    return imagePreview && imageId;
  }, [imagePreview, imageId]);

  // Upload function with progress tracking using FormData
  const uploadImage = async (file: File): Promise<string> => {
    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      // Get presigned URL
      const presign = await clientRequest<UploadResponse>(
        '/api/image',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            filename: file.name, 
            content_type: file.type,
            size: file.size
          }),
        }
      );

      const { url, uuid, key } = presign;

      // Create FormData and append file with the key as field name
      const formData = new FormData();
      formData.append(key, file);

      // Upload with progress tracking using FormData
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(progress);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed with status: ${xhr.status}`));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Network error during upload'));
        });

        xhr.addEventListener('abort', () => {
          reject(new Error('Upload was aborted'));
        });

        xhr.open('PUT', url);
        // Don't set Content-Type header - let the browser set it with boundary for FormData
        xhr.send(formData);
      });

      return uuid;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to upload image. Please try again.';
      setError(errorMessage);
      toast.error('Image Upload Failed', errorMessage);
      throw error;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // File handling
  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file) {
        onFileChange(null, null, null);
        setError(null);
        return;
      }

      // Validate file
      const validation = validateFile(file, maxSize, acceptedTypes);
      if (!validation.isValid) {
        setError(validation.error!);
        toast.error('Invalid File', validation.error!);
        return;
      }

      setError(null);

      // Create preview
      const reader = new FileReader();
      reader.onload = async () => {
        const preview = reader.result as string;
        onFileChange(file, preview, null);

        try {
          const id = await uploadImage(file);
          onFileChange(file, preview, id);
        } catch {
          // Error already handled in uploadImage
        }
      };

      reader.onerror = () => {
        setError('Failed to read file');
        toast.error('File Error', 'Failed to read file');
      };

      reader.readAsDataURL(file);
    },
    [onFileChange, maxSize, acceptedTypes]
  );

  // Event handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleFile(file);
    // Reset input value to allow re-selecting the same file
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [handleFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounterRef.current = 0;

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 1) {
      setError('Please select only one image');
      toast.error('Multiple Files', 'Please select only one image');
      return;
    }

    const file = files[0] ?? null;
    handleFile(file);
  }, [handleFile, disabled]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleRemove = useCallback(async () => {
    if (imageId) {
      try {
        await clientRequest(`/api/image?id=${encodeURIComponent(imageId)}`, { 
          method: 'DELETE' 
        });
      } catch (error: any) {
        console.error('Failed to delete image', error);
        toast.error('Image Delete Failed', 'Unable to delete image. Please try again.');
        return;
      }
    }
    onFileChange(null, null, null);
    setError(null);
  }, [imageId, onFileChange]);

  const handleBrowseClick = useCallback(() => {
    if (disabled) return;
    fileInputRef.current?.click();
  }, [disabled]);

  // Render helpers
  const renderUploadState = () => {
    if (uploading) {
      return (
        <div className="flex flex-col items-center space-y-3">
          <div className="relative">
            <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold text-blue-600">
                {uploadProgress}%
              </span>
            </div>
          </div>
          <div className="w-full max-w-xs">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        </div>
      );
    }

    if (imagePreview) {
      return (
        <div className="space-y-4">
          <div className="relative group">
            <Image
              src={imagePreview}
              alt="Upload preview"
              width={200}
              height={128}
              className="mx-auto h-32 w-auto rounded-lg object-cover shadow-sm"
              unoptimized={imagePreview.startsWith('data:')}
            />
            {isUploaded && (
              <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
                <CheckCircle2 className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="inline-flex items-center gap-2 text-sm text-red-600 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Remove Image
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Upload className={`mx-auto h-10 w-10 ${disabled ? 'text-gray-300' : 'text-gray-400'}`} />
        <div className="space-y-2">
          <p className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-600'}`}>
            Drag & drop an image here, or{' '}
            <button
              type="button"
              onClick={handleBrowseClick}
              disabled={disabled}
              className="font-medium text-blue-600 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              browse
            </button>
          </p>
          <p className="text-xs text-gray-500">
            {acceptedTypesText} up to {maxSize}MB
          </p>
        </div>
      </div>
    );
  };

  // Component classes
  const containerClasses = `
    border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 
    ${disabled 
      ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
      : isDragging 
        ? 'border-blue-400 bg-blue-50 scale-[1.02]' 
        : error
          ? 'border-red-300 bg-red-50'
          : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
    }
    ${className}
  `.trim();

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Thumbnail Image <span className="text-gray-500">(optional)</span>
      </label>
      
      <div
        className={containerClasses}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload image"
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            handleBrowseClick();
          }
        }}
      >
        {renderUploadState()}
        
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          className="sr-only"
          onChange={handleInputChange}
          disabled={disabled}
          aria-label="Choose image file"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-500 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
    
  );
}