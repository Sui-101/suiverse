'use client';

import { Upload, Trash2, Loader2, AlertCircle, CheckCircle2, X } from 'lucide-react';
import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { imagesApi, DtoImageCreateRequestContentTypeEnum } from '@/src/infrastructure/api';
import { toast } from '@/src/presentation/utils/toast';
import Image from 'next/image';

// Types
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
  const uploadXhrRef = useRef<XMLHttpRequest | null>(null);
  const dropzoneRef = useRef<HTMLDivElement>(null);

  // Memoized values
  const acceptedTypesText = useMemo(() => {
    return acceptedTypes
      .map(type => type.split('/')[1].toUpperCase())
      .join(', ');
  }, [acceptedTypes]);

  const isUploaded = useMemo(() => {
    return imagePreview && imageId;
  }, [imagePreview, imageId]);

  // Upload function with progress tracking and retry logic
  const uploadImage = useCallback(async (file: File, retryCount = 0): Promise<string> => {
    const MAX_RETRIES = 3;
    const RETRY_DELAY = 1000; // 1 second
    
    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      // Step 1: Get presigned URL from server
      setUploadProgress(5);
      console.log('Starting image upload...', { 
        fileName: file.name, 
        contentType: file.type, 
        fileSize: file.size 
      });
      
      const response = await imagesApi.v1ImagesUploadPost({
        request: {
          file_name: file.name, 
          content_type: file.type as DtoImageCreateRequestContentTypeEnum,
          file_size: file.size
        }
      });
      const data = response.data?.data;

      if (!data || !data.id || !data.upload_url) {
        throw new Error('Failed to get upload URL from server');
      }

      const { id, upload_url, key } = data;
      setUploadProgress(10);

      // Step 2: Upload file directly to the presigned URL with proper error handling
      try {
        // Use XMLHttpRequest for better progress tracking and control
        const xhr = new XMLHttpRequest();
        uploadXhrRef.current = xhr; // Store reference for potential abort
        let uploadStartTime = Date.now();
        
        // Create promise for upload
        await new Promise<void>((resolve, reject) => {
          // Track upload progress
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const percentComplete = Math.round((event.loaded / event.total) * 100);
              // Scale progress from 10% to 90%
              const scaledProgress = 10 + (percentComplete * 0.8);
              setUploadProgress(Math.round(scaledProgress));
              
              // Calculate upload speed
              const elapsedTime = (Date.now() - uploadStartTime) / 1000; // seconds
              const uploadSpeed = event.loaded / elapsedTime; // bytes per second
              const remainingBytes = event.total - event.loaded;
              const estimatedTimeRemaining = remainingBytes / uploadSpeed;
              
              console.log(`Upload progress: ${percentComplete}%, Speed: ${(uploadSpeed / 1024 / 1024).toFixed(2)} MB/s, ETA: ${estimatedTimeRemaining.toFixed(1)}s`);
            }
          };
          
          // Handle successful upload
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              console.log('Upload successful:', { id, key, status: xhr.status });
              setUploadProgress(95);
              resolve();
            } else if (xhr.status === 403) {
              reject(new Error('Upload forbidden. The presigned URL may have expired.'));
            } else if (xhr.status === 413) {
              reject(new Error('File too large for upload.'));
            } else {
              reject(new Error(`Upload failed with status ${xhr.status}: ${xhr.statusText}`));
            }
          };
          
          // Handle network errors
          xhr.onerror = () => {
            reject(new Error('Network error during upload. Please check your connection.'));
          };
          
          // Handle timeout
          xhr.ontimeout = () => {
            reject(new Error('Upload timed out. Please try again with a smaller file or better connection.'));
          };
          
          // Handle abort
          xhr.onabort = () => {
            reject(new Error('Upload was cancelled.'));
          };
          
          // Configure request
          xhr.open('PUT', upload_url, true);
          
          // Set timeout (5 minutes for large files)
          xhr.timeout = 300000;
          
          // Set headers based on presigned URL requirements
          // The presigned URL expects specific headers as shown in X-Amz-SignedHeaders
          xhr.setRequestHeader('Content-Type', file.type);
          
          // If the presigned URL includes Content-Length in signed headers, set it
          // Note: Some browsers set this automatically
          if (upload_url.includes('content-length')) {
            xhr.setRequestHeader('Content-Length', file.size.toString());
          }
          
          // Send the file
          xhr.send(file);
        });
        
        // Step 3: Confirm the upload with the backend
        setUploadProgress(95);
        
        try {
          await imagesApi.v1ImagesIdConfirmPost({ id: parseInt(id.toString()) });
          console.log('Upload confirmed successfully');
        } catch (confirmError: any) {
          console.error('Failed to confirm upload:', confirmError);
          // Even if confirmation fails, the file was uploaded
          // Let's throw an error so the user knows there's an issue
          throw new Error('Image uploaded but confirmation failed. Please try again.');
        }
        
        setUploadProgress(100);
        console.log('Image upload completed and confirmed successfully:', { id, key });
        
        // Clear the xhr reference
        uploadXhrRef.current = null;
        
        // Return the image ID as string
        return id.toString();
        
      } catch (uploadError: any) {
        console.error(`Upload attempt ${retryCount + 1} failed:`, uploadError);
        
        // Retry logic for transient failures
        if (retryCount < MAX_RETRIES && 
            (uploadError.message.includes('Network error') || 
             uploadError.message.includes('timed out'))) {
          console.log(`Retrying upload in ${RETRY_DELAY}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
          
          // Reset progress for retry
          setUploadProgress(0);
          
          // Recursive retry
          return uploadImage(file, retryCount + 1);
        }
        
        // If all retries failed or it's a non-retryable error, clean up
        try {
          await imagesApi.v1ImagesIdDelete({ id: parseInt(id.toString()) });
          console.log('Cleaned up failed image record');
        } catch (deleteError) {
          console.error('Failed to clean up image record:', deleteError);
        }
        
        throw uploadError;
      }
      
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to upload image. Please try again.';
      setError(errorMessage);
      // Show error toast on the right side of the screen
      toast.error('Image upload failed', {
        position: 'top-right',
        duration: 5000,
        style: {
          background: '#ef4444',
          color: '#fff',
          padding: '16px',
          borderRadius: '8px',
        },
      });
      throw error;
    } finally {
      // Only reset states if this is not a retry
      if (retryCount === 0) {
        setUploading(false);
        setUploadProgress(0);
      }
    }
  }, []);

  // File handling function
  const handleFile = useCallback(
    async (file: File | null) => {
      console.log('handleFile called with:', file ? { name: file.name, type: file.type, size: file.size } : 'null');
      
      if (!file) {
        console.log('No file provided, clearing upload state');
        onFileChange(null, null, null);
        setError(null);
        return;
      }

      // Validate file
      console.log('Validating file...', { maxSize, acceptedTypes });
      const validation = validateFile(file, maxSize, acceptedTypes);
      if (!validation.isValid) {
        console.log('File validation failed:', validation.error);
        setError(validation.error!);
        toast.error(validation.error!, {
          position: 'top-right',
          duration: 5000,
          style: {
            background: '#ef4444',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
        return;
      }

      console.log('File validation passed, creating preview...');
      setError(null);

      // Create preview
      const reader = new FileReader();
      reader.onload = async () => {
        const preview = reader.result as string;
        console.log('File preview created, calling onFileChange...');
        onFileChange(file, preview, null);

        try {
          console.log('Starting upload process...');
          const id = await uploadImage(file);
          console.log('Upload completed with ID:', id);
          onFileChange(file, preview, id);
        } catch (error) {
          console.error('Upload failed:', error);
          // Error already handled in uploadImage
        }
      };

      reader.onerror = (error) => {
        console.error('FileReader error:', error);
        setError('Failed to read file');
        toast.error('Failed to read file', {
          position: 'top-right',
          duration: 5000,
          style: {
            background: '#ef4444',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
      };

      console.log('Starting to read file as data URL...');
      reader.readAsDataURL(file);
    },
    [onFileChange, maxSize, acceptedTypes, uploadImage]
  );

  // Native event handlers for better file handling
  useEffect(() => {
    const dropzone = dropzoneRef.current;
    if (!dropzone) return;

    const handleNativeDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled && e.dataTransfer) {
        // Check if we have files or file-like items
        const hasFiles = e.dataTransfer.types.includes('Files') || 
                        e.dataTransfer.types.includes('application/x-moz-file') ||
                        Array.from(e.dataTransfer.types).some(type => type.startsWith('image/'));
        
        if (hasFiles) {
          e.dataTransfer.dropEffect = 'copy';
        } else {
          e.dataTransfer.dropEffect = 'none';
        }
      }
    };

    const handleNativeDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) {
        dragCounterRef.current++;
        setIsDragging(true);
        console.log('Native drag enter, counter:', dragCounterRef.current);
      }
    };

    const handleNativeDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounterRef.current--;
      console.log('Native drag leave, counter:', dragCounterRef.current);
      if (dragCounterRef.current === 0) {
        setIsDragging(false);
      }
    };

    const handleNativeDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      dragCounterRef.current = 0;

      console.log('Native drop event', {
        disabled,
        filesCount: e.dataTransfer?.files.length || 0,
        itemsCount: e.dataTransfer?.items.length || 0,
        types: Array.from(e.dataTransfer?.types || [])
      });

      if (disabled || !e.dataTransfer) return;

      // Try multiple methods to get files
      let files: File[] = [];
      
      // Method 1: Try dataTransfer.files first
      if (e.dataTransfer.files.length > 0) {
        files = Array.from(e.dataTransfer.files);
        console.log('Files found via dataTransfer.files:', files.map(f => ({ name: f.name, type: f.type, size: f.size })));
      }
      // Method 2: Try dataTransfer.items if files is empty
      else if (e.dataTransfer.items.length > 0) {
        console.log('Trying dataTransfer.items...');
        const items = Array.from(e.dataTransfer.items);
        
        // Process items and convert to files
        const filePromises: Promise<File | null>[] = [];
        
        for (const item of items) {
          if (item.kind === 'file') {
            const file = item.getAsFile();
            if (file) {
              files.push(file);
              console.log('File found via items.getAsFile():', { name: file.name, type: file.type, size: file.size });
            }
          } else if (item.kind === 'string' && item.type.startsWith('text/')) {
            // Handle text drops (like file paths) - try to extract file info
            filePromises.push(new Promise((resolve) => {
              item.getAsString((str: string) => {
                console.log('String item:', str);
                // For now, we can't directly convert strings to files
                resolve(null);
              });
            }));
          }
        }
        
        // Wait for any string processing to complete
        if (filePromises.length > 0) {
          await Promise.all(filePromises);
        }
      }
      
      // Method 3: Check for specific file types in the types array
      if (files.length === 0 && e.dataTransfer.types.includes('Files')) {
        console.log('Files type detected but no files extracted - this might be a browser compatibility issue');
        setError('File drop detected but could not access the file. Please try using the browse button instead.');
        toast.error('File drop detected but could not access the file. Please try using the browse button instead.', {
          position: 'top-right',
          duration: 5000,
        });
        return;
      }
      
      if (files.length === 0) {
        console.log('No files found in drop event after all methods');
        setError('No files detected. Please try dragging an image file directly from your file system.');
        toast.error('No files detected. Please try dragging an image file directly from your file system.', {
          position: 'top-right',
          duration: 5000,
        });
        return;
      }

      if (files.length > 1) {
        setError('Please select only one image');
        toast.error('Please select only one image', {
          position: 'top-right',
          duration: 5000,
        });
        return;
      }

      const file = files[0];
      console.log('Processing dropped file:', { name: file.name, type: file.type, size: file.size });
      
      // Additional validation for image files
      if (!file.type.startsWith('image/')) {
        setError('Please drop an image file');
        toast.error('Please drop an image file', {
          position: 'top-right',
          duration: 5000,
        });
        return;
      }
      
      handleFile(file);
    };

    // Prevent default behavior on window
    const handleWindowDragOver = (e: DragEvent) => e.preventDefault();
    const handleWindowDrop = (e: DragEvent) => e.preventDefault();

    // Add native event listeners to dropzone
    dropzone.addEventListener('dragover', handleNativeDragOver);
    dropzone.addEventListener('dragenter', handleNativeDragEnter);
    dropzone.addEventListener('dragleave', handleNativeDragLeave);
    dropzone.addEventListener('drop', handleNativeDrop);

    // Handle paste events for clipboard images
    const handlePaste = (e: ClipboardEvent) => {
      if (disabled || !e.clipboardData) return;
      
      const items = Array.from(e.clipboardData.items);
      const imageItem = items.find(item => item.type.startsWith('image/'));
      
      if (imageItem) {
        e.preventDefault();
        const file = imageItem.getAsFile();
        if (file) {
          console.log('Pasted image file:', { name: file.name || 'pasted-image', type: file.type, size: file.size });
          handleFile(file);
        }
      }
    };

    // Add paste event listener to dropzone
    dropzone.addEventListener('paste', handlePaste);

    // Prevent default behavior on window
    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('drop', handleWindowDrop);

    return () => {
      // Clean up dropzone listeners
      dropzone.removeEventListener('dragover', handleNativeDragOver);
      dropzone.removeEventListener('dragenter', handleNativeDragEnter);
      dropzone.removeEventListener('dragleave', handleNativeDragLeave);
      dropzone.removeEventListener('drop', handleNativeDrop);
      dropzone.removeEventListener('paste', handlePaste);

      // Clean up window listeners
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, [disabled, handleFile]);


  // Removed old handleFile function - now defined before useEffect

  // Event handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleFile(file);
    // Reset input value to allow re-selecting the same file
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [handleFile]);

  // React event handlers removed - using native events for better file handling

  const handleRemove = useCallback(async () => {
    if (imageId) {
      try {
        await imagesApi.v1ImagesIdDelete({ id: parseInt(imageId) });
      } catch (error: any) {
        console.error('Failed to delete image', error);
        // Show delete error on the right side
        toast.error('Image delete failed', {
          position: 'top-right',
          duration: 5000,
          style: {
            background: '#ef4444',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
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

  const handleCancelUpload = useCallback(() => {
    if (uploadXhrRef.current) {
      uploadXhrRef.current.abort();
      uploadXhrRef.current = null;
      setUploading(false);
      setUploadProgress(0);
    }
  }, []);

  // Render helpers
  const renderUploadState = () => {
    if (uploading) {
      return (
        <div className="flex flex-col items-center space-y-3">
          <div className="relative">
            <Loader2 className="h-10 w-10 animate-spin text-blue-500 dark:text-blue-400" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {uploadProgress}%
              </span>
            </div>
          </div>
          <div className="w-full max-w-xs space-y-3">
            <div>
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 dark:bg-blue-400 h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleCancelUpload}
              className="w-full py-1.5 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium transition-colors"
            >
              Cancel Upload
            </button>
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
            className="inline-flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Remove Image
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Upload className={`mx-auto h-10 w-10 ${disabled ? 'text-gray-300 dark:text-gray-600' : 'text-gray-400 dark:text-gray-500'}`} />
        <div className="space-y-2" id="upload-instructions">
          <p className={`text-sm ${disabled ? 'text-gray-400 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`}>
            Drag & drop an image here, paste from clipboard, or{' '}
            <button
              type="button"
              onClick={handleBrowseClick}
              disabled={disabled}
              className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
            >
              browse
            </button>
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {acceptedTypesText} up to {maxSize}MB
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            💡 Tip: You can also paste images with Ctrl+V (or Cmd+V on Mac)
          </p>
        </div>
      </div>
    );
  };

  // Component classes with dark mode support
  const containerClasses = `
    relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 
    ${disabled 
      ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 cursor-not-allowed' 
      : isDragging 
        ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-[1.02] shadow-lg' 
        : error
          ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20'
          : uploading
            ? 'border-blue-300 dark:border-blue-600 bg-blue-50/50 dark:bg-blue-900/10'
            : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-gray-400 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/70 hover:scale-[1.01]'
    }
    ${className}
  `.trim();

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Thumbnail Image <span className="text-gray-500 dark:text-gray-400">(optional)</span>
      </label>
      
      <div
        ref={dropzoneRef}
        className={containerClasses}
        onClick={!disabled && !imagePreview ? handleBrowseClick : undefined}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload image by dragging and dropping, pasting, or clicking to browse"
        aria-describedby="upload-instructions"
        style={{ 
          pointerEvents: disabled ? 'none' : 'auto',
          cursor: disabled ? 'not-allowed' : (imagePreview ? 'default' : 'pointer')
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled && !imagePreview) {
            e.preventDefault();
            handleBrowseClick();
          }
          // Handle paste with Ctrl+V or Cmd+V
          if ((e.ctrlKey || e.metaKey) && e.key === 'v' && !disabled) {
            // The paste event will be handled by the paste listener
            e.preventDefault();
          }
        }}
        onFocus={() => {
          // Add focus styling if needed
        }}
        onBlur={() => {
          // Remove focus styling if needed
        }}
      >
        {isDragging && !disabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-blue-500/10 dark:bg-blue-400/10 rounded-xl border-2 border-blue-400 dark:border-blue-500 border-dashed z-10">
            <div className="text-blue-600 dark:text-blue-400 font-medium">
              Drop your image here
            </div>
          </div>
        )}
        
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
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
    
  );
}