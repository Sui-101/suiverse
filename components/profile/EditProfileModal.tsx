'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Camera, Upload, Trash2, User, Globe, AtSign, MapPin, Link as LinkIcon, Calendar, Check, AlertCircle, ImageIcon, Image as ImageIconLarge } from 'lucide-react';
import { useCleanAuth, UserInfo } from '@/src/presentation/hooks/useCleanAuth';
import { usersApi, imagesApi } from '@/src/infrastructure/api';
import { DtoUpdateProfileRequest, DtoImageCreateRequestContentTypeEnum } from '@/src/infrastructure/api/generated';
import { toast } from '@/src/presentation/utils/toast';
import { showErrorToast } from '@/src/presentation/utils/errorHandler';
import Image from 'next/image';
import { DtoUserProfileResponse } from '@/src/infrastructure/api/generated/models/dto-user-profile-response';

interface EditProfileModalProps {
  user: UserInfo;
  onClose: () => void;
  onSuccess: (updatedUser: UserInfo) => void;
}

export default function EditProfileModal({ user, onClose, onSuccess }: EditProfileModalProps) {
  const [formData, setFormData] = useState<DtoUpdateProfileRequest>({
    display_name: '',
    bio: '',
    first_name: '',
    last_name: '',
    location: '',
    twitter_username: '',
    website: '',
    profile_image_id: undefined,
    background_picture_id: undefined
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);
  const [uploadingBackgroundImage, setUploadingBackgroundImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [backgroundImagePreview, setBackgroundImagePreview] = useState<string | null>(null);
  const [profileImageId, setProfileImageId] = useState<string | null>(null);
  const [backgroundImageId, setBackgroundImageId] = useState<string | null>(null);
  const [currentUserData, setCurrentUserData] = useState<DtoUserProfileResponse | null>(null);
  const [isHoveringProfileImage, setIsHoveringProfileImage] = useState(false);
  const [isHoveringBackgroundImage, setIsHoveringBackgroundImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDraggingProfile, setIsDraggingProfile] = useState(false);
  const [isDraggingBackground, setIsDraggingBackground] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  const profileFileInputRef = useRef<HTMLInputElement>(null);
  const backgroundFileInputRef = useRef<HTMLInputElement>(null);
  const profileDropZoneRef = useRef<HTMLDivElement>(null);
  const backgroundDropZoneRef = useRef<HTMLDivElement>(null);

  // Character limits
  const MAX_DISPLAY_NAME = 50;
  const MAX_BIO = 160;
  const MAX_LOCATION = 30;

  // Fetch current user data when modal opens
  useEffect(() => {
    const fetchCurrentUserData = async () => {
      setInitialLoading(true);
      try {
        const response = await usersApi.v1UsersMeGet();
        console.log('Fetched user data:', response.data);
        
        if (response.data?.data) {
          const userData = response.data.data;
          setCurrentUserData(userData);
          
          // Populate form with current user data
          setFormData({
            display_name: userData.display_name || '',
            bio: userData.bio || '',
            first_name: userData.first_name || '',
            last_name: userData.last_name || '',
            location: userData.location || '',
            twitter_username: userData.twitter_username || '',
            website: userData.website || '',
            profile_image_id: userData.image?.id,
            background_picture_id: userData.background_picture?.id
          });
          
          // Set current profile image if available
          if ((userData as any).profile_image?.url) {
            setProfileImagePreview((userData as any).profile_image.url);
            if ((userData as any).profile_image.id) {
              setProfileImageId((userData as any).profile_image.id.toString());
              setFormData(prev => ({ ...prev, profile_image_id: (userData as any).profile_image.id }));
            }
          } else if ((userData as any).image?.url) {
            setProfileImagePreview((userData as any).image.url);
            if ((userData as any).image.id) {
              setProfileImageId((userData as any).image.id.toString());
              setFormData(prev => ({ ...prev, profile_image_id: (userData as any).image.id }));
            }
          }
          
          // Set current background image if available
          if ((userData as any).background_picture?.url) {
            setBackgroundImagePreview((userData as any).background_picture.url);
            if ((userData as any).background_picture.id) {
              setBackgroundImageId((userData as any).background_picture.id.toString());
              setFormData(prev => ({ ...prev, background_picture_id: (userData as any).background_picture.id }));
            }
          }
        }
      } catch (err: any) {
        console.error('Failed to fetch current user data:', err);
        // Fallback to using the passed user prop
        setFormData({
          display_name: (user as any).display_name || '',
          bio: user.bio || '',
          first_name: (user as any).first_name || '',
          last_name: (user as any).last_name || '',
          location: (user as any).location || '',
          twitter_username: user.twitter_username || '',
          website: (user as any).website || '',
          profile_image_id: (user as any).profile_image_id,
          background_picture_id: (user as any).background_picture_id
        });
        setProfileImagePreview(user.profile?.url || null);
        setBackgroundImagePreview((user as any).background_picture?.url || null);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchCurrentUserData();
  }, [user]);

  const handleImageUpload = async (file: File, type: 'profile' | 'background') => {
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const maxSize = type === 'background' ? 10 * 1024 * 1024 : 5 * 1024 * 1024; // 10MB for background, 5MB for profile
    if (file.size > maxSize) {
      toast.error(`Image size must be less than ${type === 'background' ? '10MB' : '5MB'}`);
      return;
    }

    // Check for specific image formats
    const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validFormats.includes(file.type)) {
      toast.error('Please upload a JPEG, PNG, GIF, or WebP image');
      return;
    }

    if (type === 'profile') {
      setUploadingProfileImage(true);
    } else {
      setUploadingBackgroundImage(true);
    }
    setUploadProgress(0);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        if (type === 'profile') {
          setProfileImagePreview(e.target?.result as string);
        } else {
          setBackgroundImagePreview(e.target?.result as string);
        }
      };
      reader.readAsDataURL(file);

      // Upload image
      const uploadResponse = await imagesApi.v1ImagesUploadPost({
        request: {
          file_name: file.name,
          content_type: file.type as DtoImageCreateRequestContentTypeEnum,
          file_size: file.size
        }
      });

      const data = uploadResponse.data?.data;
      if (!data || !data.id || !data.upload_url) {
        throw new Error('Failed to get upload URL');
      }

      console.log(`Got upload URL for ${type} image:`, data);

      // Upload to presigned URL
      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(percentComplete);
        }
      };

      await new Promise<void>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error('Upload failed'));
        xhr.open('PUT', data.upload_url? data.upload_url:"", true);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });

      // Confirm upload
      await imagesApi.v1ImagesIdConfirmPost({ id: parseInt(data.id.toString()) });

      const imageIdNum = typeof data.id === 'number' ? data.id : parseInt(data.id.toString());
      
      if (type === 'profile') {
        setProfileImageId(imageIdNum.toString());
        setFormData(prev => ({ ...prev, profile_image_id: imageIdNum }));
      } else {
        setBackgroundImageId(imageIdNum.toString());
        setFormData(prev => ({ ...prev, background_picture_id: imageIdNum }));
      }
      
      setHasChanges(true);
      
      toast.success(`${type === 'profile' ? 'Profile' : 'Background'} image uploaded successfully`);
      console.log(`${type} image uploaded with ID:`, imageIdNum);
    } catch (error) {
      console.error(`Failed to upload ${type} image:`, error);
      showErrorToast(error, `Failed to upload ${type} image`);
      if (type === 'profile') {
        setProfileImagePreview((currentUserData as any)?.profile_image?.url || (currentUserData as any)?.image?.url || null);
      } else {
        setBackgroundImagePreview((currentUserData as any)?.background_picture?.url || null);
      }
    } finally {
      if (type === 'profile') {
        setUploadingProfileImage(false);
      } else {
        setUploadingBackgroundImage(false);
      }
      setUploadProgress(0);
    }
  };

  const handleRemoveImage = (type: 'profile' | 'background') => {
    if (type === 'profile') {
      setProfileImagePreview(null);
      setProfileImageId(null);
      setFormData(prev => ({ ...prev, profile_image_id: undefined }));
      if (profileFileInputRef.current) {
        profileFileInputRef.current.value = '';
      }
    } else {
      setBackgroundImagePreview(null);
      setBackgroundImageId(null);
      setFormData(prev => ({ ...prev, background_picture_id: undefined }));
      if (backgroundFileInputRef.current) {
        backgroundFileInputRef.current.value = '';
      }
    }
    setHasChanges(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'background') => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file, type);
    }
  };

  // Track form changes
  const handleFormChange = (field: keyof DtoUpdateProfileRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  // Drag and drop handlers for profile image
  const handleProfileDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingProfile(true);
  };

  const handleProfileDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (profileDropZoneRef.current && !profileDropZoneRef.current.contains(e.relatedTarget as Node)) {
      setIsDraggingProfile(false);
    }
  };

  const handleProfileDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleProfileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingProfile(false);

    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleImageUpload(imageFile, 'profile');
    } else if (files.length > 0) {
      toast.error('Please drop an image file');
    }
  };

  // Drag and drop handlers for background image
  const handleBackgroundDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingBackground(true);
  };

  const handleBackgroundDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (backgroundDropZoneRef.current && !backgroundDropZoneRef.current.contains(e.relatedTarget as Node)) {
      setIsDraggingBackground(false);
    }
  };

  const handleBackgroundDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleBackgroundDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingBackground(false);

    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleImageUpload(imageFile, 'background');
    } else if (files.length > 0) {
      toast.error('Please drop an image file');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Clean up empty strings to undefined for optional fields
      const cleanValue = (val: string | undefined) => {
        if (!val || val.trim() === '') return undefined;
        return val.trim();
      };

      // Prepare the update request with all form values
      const updateRequest: DtoUpdateProfileRequest = {
        display_name: cleanValue(formData.display_name),
        bio: cleanValue(formData.bio),
        first_name: cleanValue(formData.first_name),
        last_name: cleanValue(formData.last_name),
        location: cleanValue(formData.location),
        twitter_username: cleanValue(formData.twitter_username),
        website: cleanValue(formData.website),
        profile_image_id: formData.profile_image_id,
        background_picture_id: formData.background_picture_id
      };

      console.log('Updating profile with:', updateRequest);

      // Update user profile
      const updateResponse = await usersApi.v1UsersMeProfilePatch({
        request: updateRequest
      });

      console.log('Profile update response:', updateResponse.data);

      if (updateResponse.data?.data) {
        // Fetch updated user data to get complete profile
        try {
          const refreshedUserResponse = await usersApi.v1UsersMeGet();
          console.log('Refreshed user data:', refreshedUserResponse.data);
          
          if (refreshedUserResponse.data?.data) {
            const updatedProfile = refreshedUserResponse.data.data;
            
            // Create updated user info with all the new data
            const updatedUserInfo: UserInfo = {
              ...user,
              id: updatedProfile.id || user.id,
              username: updatedProfile.username || user.username,
              email: (updatedProfile as any).email || user.email,
              bio: updatedProfile.bio,
              twitter_username: updatedProfile.twitter_username,
              wallet_address: (updatedProfile as any).wallet_address || user.wallet_address,
              role: (updatedProfile as any).role || user.role,
              provider: (updatedProfile as any).provider || user.provider,
              created_at: updatedProfile.created_at || user.created_at,
              // Store additional fields in the user object
              display_name: updatedProfile.display_name,
              first_name: updatedProfile.first_name,
              last_name: updatedProfile.last_name,
              location: updatedProfile.location,
              website: updatedProfile.website,
              profile_image_id: updatedProfile.image?.id,
              background_picture_id: updatedProfile.background_picture?.id
            } as UserInfo & {
              display_name?: string;
              first_name?: string;
              last_name?: string;
              location?: string;
              website?: string;
              profile_image_id?: number;
              background_picture_id?: number;
            };
            
            // Handle profile image
            if ((updatedProfile as any).profile_image?.url) {
              updatedUserInfo.profile = { url: (updatedProfile as any).profile_image.url };
            } else if ((updatedProfile as any).image?.url) {
              updatedUserInfo.profile = { url: (updatedProfile as any).image.url };
            } else if (profileImagePreview && profileImagePreview.startsWith('http')) {
              updatedUserInfo.profile = { url: profileImagePreview };
            }
            
            // Handle background image
            if ((updatedProfile as any).background_picture?.url) {
              (updatedUserInfo as any).background_picture = { url: (updatedProfile as any).background_picture.url };
            } else if (backgroundImagePreview && backgroundImagePreview.startsWith('http')) {
              (updatedUserInfo as any).background_picture = { url: backgroundImagePreview };
            }
            
            toast.success('Profile updated successfully!');
            onSuccess(updatedUserInfo);
            setHasChanges(false);
            onClose();
          } else {
            throw new Error('Failed to fetch updated profile');
          }
        } catch (fetchError: any) {
          console.error('Failed to fetch updated profile:', fetchError);
          
          // Still consider it successful if update worked but fetch failed
          const updatedUserInfo = {
            ...user,
            display_name: formData.display_name,
            bio: formData.bio,
            first_name: formData.first_name,
            last_name: formData.last_name,
            location: formData.location,
            twitter_username: formData.twitter_username,
            website: formData.website,
            profile_image_id: formData.profile_image_id,
            background_picture_id: formData.background_picture_id,
            profile: profileImagePreview ? { url: profileImagePreview } : user.profile,
            background_picture: backgroundImagePreview ? { url: backgroundImagePreview } : (user as any).background_picture
          } as UserInfo & {
            display_name?: string;
            first_name?: string;
            last_name?: string;
            location?: string;
            website?: string;
            profile_image_id?: number;
            background_picture_id?: number;
            background_picture?: { url: string };
          };
          
          toast.success('Profile updated successfully!');
          onSuccess(updatedUserInfo);
          setHasChanges(false);
          onClose();
        }
      } else {
        throw new Error('No data returned from update');
      }
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      console.error('Error details:', err.response?.data);
      
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Failed to update profile. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
            <div className="flex items-center gap-4">
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-800 transition-colors"
                disabled={loading || uploadingProfileImage || uploadingBackgroundImage}
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
              <h2 className="text-xl font-bold text-white">Edit profile</h2>
            </div>
            <motion.button
              onClick={handleSubmit}
              disabled={loading || initialLoading || uploadingProfileImage || uploadingBackgroundImage || !hasChanges}
              className={`px-6 py-1.5 font-bold rounded-full transition-all disabled:cursor-not-allowed ${
                hasChanges 
                  ? 'bg-white text-black hover:bg-gray-200' 
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
              whileHover={hasChanges ? { scale: 1.02 } : {}}
              whileTap={hasChanges ? { scale: 0.98 } : {}}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving</span>
                </div>
              ) : (
                'Save'
              )}
            </motion.button>
          </div>

          {/* Content */}
          <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
            {initialLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                <p className="text-gray-400">Loading your profile...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-8">
                {/* Background Image Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-gray-400">
                      Background picture
                    </label>
                    <span className="text-xs text-gray-500">
                      JPG, PNG, GIF or WebP. Max 10MB. Recommended: 1500x500px
                    </span>
                  </div>
                  <div 
                    ref={backgroundDropZoneRef}
                    className={`relative rounded-xl border-2 border-dashed transition-all duration-200 ${
                      isDraggingBackground 
                        ? 'border-blue-500 bg-blue-500/10' 
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                    onDragEnter={handleBackgroundDragEnter}
                    onDragLeave={handleBackgroundDragLeave}
                    onDragOver={handleBackgroundDragOver}
                    onDrop={handleBackgroundDrop}
                  >
                    <div 
                      className="relative h-40 rounded-xl overflow-hidden bg-gray-800"
                      onMouseEnter={() => setIsHoveringBackgroundImage(true)}
                      onMouseLeave={() => setIsHoveringBackgroundImage(false)}
                    >
                      {backgroundImagePreview ? (
                        <Image
                          src={backgroundImagePreview}
                          alt="Background"
                          fill
                          className="object-cover"
                          unoptimized={backgroundImagePreview.startsWith('data:')}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-700 to-gray-800">
                          <ImageIconLarge className="w-12 h-12 text-gray-500 mb-2" />
                          <p className="text-sm text-gray-400">No background image</p>
                        </div>
                      )}
                      
                      {/* Overlay on hover */}
                      <AnimatePresence>
                        {(isHoveringBackgroundImage || uploadingBackgroundImage) && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center"
                          >
                            {uploadingBackgroundImage ? (
                              <div className="text-center">
                                <Loader2 className="w-8 h-8 text-white animate-spin mx-auto mb-2" />
                                <span className="text-sm text-white">{uploadProgress}%</span>
                              </div>
                            ) : (
                              <div className="flex gap-3">
                                <motion.button
                                  type="button"
                                  onClick={() => backgroundFileInputRef.current?.click()}
                                  className="px-4 py-2 bg-white text-black font-medium rounded-full hover:bg-gray-100 transition-colors flex items-center gap-2"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <Upload className="w-4 h-4" />
                                  Upload
                                </motion.button>
                                {backgroundImagePreview && (
                                  <motion.button
                                    type="button"
                                    onClick={() => handleRemoveImage('background')}
                                    className="px-4 py-2 bg-red-600 text-white font-medium rounded-full hover:bg-red-700 transition-colors flex items-center gap-2"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Remove
                                  </motion.button>
                                )}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                      <input
                        ref={backgroundFileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileSelect(e, 'background')}
                        className="hidden"
                        disabled={uploadingBackgroundImage}
                      />
                    </div>
                    
                    {isDraggingBackground && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-blue-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
                      >
                        <div className="text-center">
                          <Upload className="w-12 h-12 text-blue-400 mx-auto mb-2" />
                          <p className="text-blue-400 font-medium">Drop your background image here</p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Profile Image Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-gray-400">
                      Profile photo
                    </label>
                    <span className="text-xs text-gray-500">
                      JPG, PNG, GIF or WebP. Max 5MB.
                    </span>
                  </div>
                  <div 
                    ref={profileDropZoneRef}
                    className={`relative rounded-xl border-2 border-dashed transition-all duration-200 p-6 ${
                      isDraggingProfile 
                        ? 'border-blue-500 bg-blue-500/10' 
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                    onDragEnter={handleProfileDragEnter}
                    onDragLeave={handleProfileDragLeave}
                    onDragOver={handleProfileDragOver}
                    onDrop={handleProfileDrop}
                  >
                    <div className="flex items-center gap-6">
                      <div 
                        className="relative group"
                        onMouseEnter={() => setIsHoveringProfileImage(true)}
                        onMouseLeave={() => setIsHoveringProfileImage(false)}
                      >
                        <motion.div 
                          className="w-24 h-24 rounded-full overflow-hidden bg-gray-800 ring-4 ring-gray-800/50"
                          whileHover={{ scale: 1.05 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          {profileImagePreview ? (
                            <Image
                              src={profileImagePreview}
                              alt="Profile"
                              width={96}
                              height={96}
                              className="w-full h-full object-cover"
                              unoptimized={profileImagePreview.startsWith('data:')}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-gray-800">
                              <User className="w-12 h-12 text-gray-500" />
                            </div>
                          )}
                        </motion.div>
                        
                        {/* Overlay on hover */}
                        <AnimatePresence>
                          {(isHoveringProfileImage || uploadingProfileImage) && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center cursor-pointer"
                              onClick={() => !uploadingProfileImage && profileFileInputRef.current?.click()}
                            >
                              {uploadingProfileImage ? (
                                <div className="text-center">
                                  <Loader2 className="w-6 h-6 text-white animate-spin mx-auto mb-1" />
                                  <span className="text-xs text-white">{uploadProgress}%</span>
                                </div>
                              ) : (
                                <motion.div
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <Camera className="w-6 h-6 text-white" />
                                </motion.div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                        
                        <input
                          ref={profileFileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileSelect(e, 'profile')}
                          className="hidden"
                          disabled={uploadingProfileImage}
                        />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex flex-col gap-3">
                          <div className="flex gap-2">
                            <motion.button
                              type="button"
                              onClick={() => profileFileInputRef.current?.click()}
                              disabled={uploadingProfileImage}
                              className="px-4 py-2 bg-white text-black font-medium rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 flex items-center gap-2"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Upload className="w-4 h-4" />
                              Choose photo
                            </motion.button>
                            {profileImagePreview && (
                              <motion.button
                                type="button"
                                onClick={() => handleRemoveImage('profile')}
                                disabled={uploadingProfileImage}
                                className="px-4 py-2 border border-gray-700 text-gray-300 rounded-full hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <Trash2 className="w-4 h-4" />
                                Remove
                              </motion.button>
                            )}
                          </div>
                          
                          {!profileImagePreview && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <ImageIcon className="w-4 h-4" />
                              <span>Or drag and drop an image here</span>
                            </div>
                          )}
                          
                          {profileImagePreview && hasChanges && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex items-center gap-2 text-sm text-green-400"
                            >
                              <Check className="w-4 h-4" />
                              <span>Photo updated (save to apply)</span>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {isDraggingProfile && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-blue-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
                      >
                        <div className="text-center">
                          <Upload className="w-12 h-12 text-blue-400 mx-auto mb-2" />
                          <p className="text-blue-400 font-medium">Drop your profile image here</p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-5">
                  {/* Display Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.display_name}
                        onChange={(e) => handleFormChange('display_name', e.target.value.slice(0, MAX_DISPLAY_NAME))}
                        placeholder="Add your name"
                        className="w-full px-3 py-2 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-gray-500">
                        {formData.display_name?.length || 0}/{MAX_DISPLAY_NAME}
                      </span>
                    </div>
                  </div>

                  {/* Name Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        First name
                      </label>
                      <input
                        type="text"
                        value={formData.first_name}
                        onChange={(e) => handleFormChange('first_name', e.target.value)}
                        placeholder="First name"
                        className="w-full px-3 py-2 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Last name
                      </label>
                      <input
                        type="text"
                        value={formData.last_name}
                        onChange={(e) => handleFormChange('last_name', e.target.value)}
                        placeholder="Last name"
                        className="w-full px-3 py-2 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Bio
                    </label>
                    <div className="relative">
                      <textarea
                        value={formData.bio}
                        onChange={(e) => handleFormChange('bio', e.target.value.slice(0, MAX_BIO))}
                        rows={3}
                        placeholder="Tell us about yourself"
                        className="w-full px-3 py-2 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors resize-none"
                      />
                      <span className="absolute right-3 bottom-2 text-xs text-gray-500">
                        {formData.bio?.length || 0}/{MAX_BIO}
                      </span>
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      <MapPin className="inline w-4 h-4 mr-1" />
                      Location
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => handleFormChange('location', e.target.value.slice(0, MAX_LOCATION))}
                        placeholder="City, Country"
                        className="w-full px-3 py-2 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-gray-500">
                        {formData.location?.length || 0}/{MAX_LOCATION}
                      </span>
                    </div>
                  </div>

                  {/* Twitter Username */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      <AtSign className="inline w-4 h-4 mr-1" />
                      Twitter username
                    </label>
                    <div className="flex items-center">
                      <span className="px-3 py-2 bg-gray-800 border border-gray-700 border-r-0 rounded-l-lg text-gray-500">
                        twitter.com/
                      </span>
                      <input
                        type="text"
                        value={formData.twitter_username}
                        onChange={(e) => handleFormChange('twitter_username', e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                        placeholder="username"
                        className="flex-1 px-3 py-2 bg-transparent border border-gray-700 rounded-r-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Website */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      <LinkIcon className="inline w-4 h-4 mr-1" />
                      Website
                    </label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => handleFormChange('website', e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="w-full px-3 py-2 bg-transparent border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 bg-red-900/20 border border-red-900/50 rounded-lg"
                  >
                    <p className="text-sm text-red-400">{error}</p>
                  </motion.div>
                )}

                {/* Member Since */}
                {currentUserData?.created_at && (
                  <div className="mt-6 pt-6 border-t border-gray-800">
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Member since {new Date(currentUserData.created_at).toLocaleDateString('en-US', { 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                )}
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}