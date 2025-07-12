'use client';

import { useState, useCallback, useEffect, KeyboardEvent, useRef } from 'react';
import {
  X,
  Loader2,
  Check,
  AlertCircle,
  Tag,
  Search,
  User,
  Plus,
  Trash2,
  Upload,
  Building2,
  Twitter,
  ExternalLink,
  Info
} from 'lucide-react';
import { clientRequest } from '@/lib/clientApi';
import type {
  ArticleRegistrationFormProps,
  FormData,
  FormErrors,
  UserResponse,
  ApiOrganization
} from '@/types/article';
import { PagingResult } from '@/types/response';
import { useCategories } from '@/hooks/useCategories';
import { useUserSearch } from '@/hooks/useUserSearch';
import { toast } from '@/components/toast';

export default function ArticleRegistrationForm({
  open,
  onOpenChange,
  session
}: ArticleRegistrationFormProps) {
  // --- Form state ---
  const [form, setForm] = useState<FormData>({
    title: '',
    link: '',
    image_uuid: '',
    org: { name: '', site: '' },
    categories: [],
    authors: []
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // --- Image upload state ---
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // --- Category hook ---
  const { categories: availableCategories, loading: loadingCategories } =
    useCategories(open);
  const [categoryInput, setCategoryInput] = useState('');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // --- Author search hook ---
  const [authorSearch, setAuthorSearch] = useState('');
  const {
    users: searchResults,
    loading: searchingUsers
  } = useUserSearch(authorSearch);
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [twitterSearch, setTwitterSearch] = useState('');
  const [searchingTwitter, setSearchingTwitter] = useState(false);
  const [twitterUser, setTwitterUser] = useState<any>(null);

  // --- Organization search & create ---
  const [orgSearch, setOrgSearch] = useState('');
  const [orgResults, setOrgResults] = useState<ApiOrganization[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<ApiOrganization | null>(null);
  const [isCreatingOrg, setIsCreatingOrg] = useState(false);
  const [newOrgWebsite, setNewOrgWebsite] = useState('');
  const [newOrgDescription, setNewOrgDescription] = useState('');
  const [creatingOrgLoading, setCreatingOrgLoading] = useState(false);
  const [orgSearchError, setOrgSearchError] = useState<string | null>(null);
  
  // Refs for click outside
  const orgDropdownRef = useRef<HTMLDivElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const authorDropdownRef = useRef<HTMLDivElement>(null);

  // Click outside handlers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (orgDropdownRef.current && !orgDropdownRef.current.contains(e.target as Node)) {
        setShowOrgDropdown(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target as Node)) {
        setShowCategoryDropdown(false);
      }
      if (authorDropdownRef.current && !authorDropdownRef.current.contains(e.target as Node)) {
        setShowAuthorDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Error message helper
  const getErrorMessage = (error: any, defaultMessage: string): string => {
    // First check if error has a message property
    if (error.message) {
      // Parse validation errors from backend
      if (error.message.includes('Field validation')) {
        const fieldMatch = error.message.match(/Key: '.*\.(\w+)'/);
        const tagMatch = error.message.match(/failed on the '(\w+)' tag/);
        if (fieldMatch && tagMatch) {
          const field = fieldMatch[1];
          const validation = tagMatch[1];
          if (field === 'Website' && validation === 'url') {
            return 'Please enter a valid URL starting with http:// or https://';
          }
        }
      }
      // Return the error message if it exists
      return error.message;
    }
    
    if (error.response) {
      // Server responded with error status
      if (error.response.status === 404) {
        return 'Resource not found. Please check the URL.';
      } else if (error.response.status === 401) {
        return 'Authentication failed. Please login again.';
      } else if (error.response.status === 403) {
        return 'You do not have permission to perform this action.';
      } else if (error.response.status === 429) {
        return 'Too many requests. Please try again later.';
      } else if (error.response.status >= 500) {
        return 'Server error. Please try again later.';
      }
    } else if (error.request) {
      // Request made but no response
      return 'Network error. Please check your connection.';
    }
    return defaultMessage;
  };

  // Organization search with debounce
  useEffect(() => {
    if (!orgSearch.trim() || selectedOrg) {
      setOrgResults([]);
      setOrgSearchError(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoadingOrgs(true);
      setOrgSearchError(null);
      try {
        const res = await clientRequest<PagingResult<ApiOrganization>>(
          `/api/organization/search?idx=1&size=10&q=${encodeURIComponent(
            orgSearch
          )}`
        );
        // Sort verified first
        const sorted = [...res.items].sort((a, b) => {
          if (a.org_status === 'verified' && b.org_status !== 'verified') return -1;
          if (b.org_status === 'verified' && a.org_status !== 'verified') return 1;
          return 0;
        });
        setOrgResults(sorted);
      } catch (error: any) {
        setOrgResults([]);
        const errorMsg = getErrorMessage(error, 'Failed to search organizations. Please try again.');
        toast.error('Organization Search Failed', errorMsg);
      } finally {
        setLoadingOrgs(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [orgSearch, selectedOrg]);

  // Twitter user search using API v2
  const searchTwitterUser = async () => {
    const username = twitterSearch.trim().replace('@', '');
    if (!username) return;
    
    setSearchingTwitter(true);
    setTwitterUser(null);
    try {
      // Call your backend endpoint that uses Twitter API v2
      const response = await clientRequest<any>(
        `/api/twitter/user/${encodeURIComponent(username)}`
      );
      
      if (response.data) {
        setTwitterUser(response.data);
      }
    } catch (error: any) {
      console.error('Twitter search error:', error);
      setTwitterUser(null);
      const errorMsg = getErrorMessage(error, `Failed to find Twitter user @${username}. Please check the username and try again.`);
      toast.error('Twitter Search Failed', errorMsg);
    } finally {
      setSearchingTwitter(false);
    }
  };

  // --- Reset form ---
  const reset = useCallback(() => {
    setForm({
      title: '',
      link: '',
      image_uuid: '',
      org: { name: '', site: '' },
      categories: [],
      authors: []
    });
    setErrors({});
    setShowSuccessOverlay(false);
    setSubmitting(false);
    setIsClosing(false);
    setImageFile(null);
    setImagePreview(null);
    setCategoryInput('');
    setAuthorSearch('');
    setTwitterSearch('');
    setShowCategoryDropdown(false);
    setShowAuthorDropdown(false);
    setOrgSearch('');
    setOrgResults([]);
    setShowOrgDropdown(false);
    setSelectedOrg(null);
    setTwitterUser(null);
  }, []);

  // --- Close modal with animation ---
  const close = () => {
    setIsClosing(true);
    setTimeout(() => {
      onOpenChange(false);
      reset();
    }, 300);
  };

  // --- ESC to close ---
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) close();
    };
    window.addEventListener('keydown', handleEsc as any);
    return () => window.removeEventListener('keydown', handleEsc as any);
  }, [open, close]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null;
    setUploadingImage(true);
  
    try {
      const presign = await clientRequest<{ key: string; url: string; uuid: string }>(
        '/api/image',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: imageFile.name,
            content_type: imageFile.type,
          }),
        }
      );
      const { url, uuid } = presign;
  
      const uploadRes = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': imageFile.type },
        body: imageFile,
      });
      if (!uploadRes.ok) {
        throw new Error(`Upload failed: ${uploadRes.status}`);
      }
  
      return uuid;
    } catch (error: any) {
      console.error('uploadImage error:', error);
      const errorMsg = getErrorMessage(error, 'Failed to upload image. Please try again.');
      toast.error('Image Upload Failed', errorMsg);
      throw error;
    } finally {
      setUploadingImage(false);
    }
  };
  
  // --- Categories add/remove & filter ---
  const addCategory = (name: string) => {
    if (
      form.categories.some((c) => c.category_id === name) ||
      form.categories.length >= 5
    )
      return;
    setForm((f) => ({
      ...f,
      categories: [...f.categories, { category_id: name }]
    }));
    setCategoryInput('');
    setShowCategoryDropdown(false);
  };
  const removeCategory = (name: string) => {
    setForm((f) => ({
      ...f,
      categories: f.categories.filter((c) => c.category_id !== name)
    }));
  };
  const filteredCategories = availableCategories.filter(
    (cat) =>
      cat.category_id.toLowerCase().includes(categoryInput.toLowerCase()) &&
      !form.categories.some((sel) => sel.category_id === cat.category_id)
  );

  // --- Authors add/remove ---
  const addAuthor = (user: UserResponse) => {
    if (form.authors.some((a) => a.user_id === user.id)) return;
    setForm((f) => ({
      ...f,
      authors: [
        ...f.authors,
        {
          user_id: user.id,
          username: user.username,
          profile_url: user.profile_url
        }
      ]
    }));
    setAuthorSearch('');
    setShowAuthorDropdown(false);
  };
  
  const addTwitterAuthor = () => {
    if (!twitterUser) return;
    
    const twitterHandle = twitterUser.username;
    if (form.authors.some((a) => a.twitter_id === twitterHandle)) return;
    
    setForm((f) => ({
      ...f,
      authors: [
        ...f.authors, 
        { 
          twitter_id: twitterHandle, 
          username: twitterUser.name || twitterHandle,
          profile_url: twitterUser.profile_image_url
        }
      ]
    }));
    setTwitterSearch('');
    setTwitterUser(null);
  };
  
  const removeAuthor = (idx: number) => {
    setForm((f) => ({
      ...f,
      authors: f.authors.filter((_, i) => i !== idx)
    }));
  };

  const handleSelectOrg = (org: ApiOrganization) => {
    setSelectedOrg(org);
    setForm(f => ({ 
      ...f, 
      org: { 
        name: org.name, 
        site: org.website 
      } 
    }));
    setOrgSearch(org.name);
    setShowOrgDropdown(false);
    setIsCreatingOrg(false);
  };

  const handleCreateOrg = async () => {
    if (!orgSearch.trim() || !newOrgWebsite.trim()) return;
    
    setCreatingOrgLoading(true);
    try {
      const created = await clientRequest<ApiOrganization>('/api/organization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: orgSearch,
          website: newOrgWebsite,
          description: newOrgDescription,
        }),
      });
      handleSelectOrg(created);
      setNewOrgWebsite('');
      setNewOrgDescription('');
      toast.success('Organization Created', 'Your organization has been created successfully.');
    } catch (error: any) {
      console.error(error);
      const errorMsg = getErrorMessage(error, 'Failed to create organization. Please try again.');
      toast.error('Organization Creation Failed', errorMsg);
    } finally {
      setCreatingOrgLoading(false);
    }
  };

  // --- Validation ---
  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.link.trim()) errs.link = 'Link is required';
    else if (!/^https?:\/\/.+/.test(form.link)) errs.link = 'Enter a valid URL';
    if (!form.org.name.trim())
      errs.org = { ...errs.org, name: 'Organization is required' };
    if (!form.org.site.trim())
      errs.org = { ...errs.org, site: 'Website is required' };
    else if (!/^https?:\/\/.+/.test(form.org.site))
      errs.org = { ...errs.org, site: 'Enter a valid URL' };
    if (form.categories.length === 0)
      errs.categories = 'At least one category is required';
    if (form.authors.length === 0)
      errs.authors = 'At least one author is required';
    return errs;
  };

  // --- Submit ---
  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    setSubmitting(true);
    try {
      let imageUuid = form.image_uuid;
      if (imageFile && !imageUuid) {
        try {
          imageUuid = (await uploadImage()) || '';
        } catch (uploadError) {
          // Error already handled in uploadImage function
          setSubmitting(false);
          return;
        }
      }
      const payload = { ...form, image_uuid: imageUuid };
      await clientRequest('/api/article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      toast.success('Article Submitted', 'Your article has been submitted successfully.');
      setShowSuccessOverlay(true);
      setTimeout(close, 2500);
    } catch (err: any) {
      console.error(err);
      const errorMessage = getErrorMessage(err, 'Something went wrong. Please try again.');
      toast.error('Submission Failed', errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (!session?.user || !open) return null;

  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto text-gray-900">
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isClosing ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={close}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 transform transition-all duration-300 ${
            isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Success Overlay */}
          {showSuccessOverlay && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/95 rounded-3xl">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 animate-scale-in">
                <Check className="h-10 w-10 text-green-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900 animate-fade-in">Success!</h3>
              <p className="mt-1 text-sm text-gray-600 text-center px-6 animate-fade-in-delay">Your article has been submitted successfully.</p>
            </div>
          )}

          {/* Header */}
          <div className="flex items-start justify-between p-8 pb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Submit Article</h2>
              <p className="mt-1 text-sm text-gray-600">Share an interesting article with our community.</p>
            </div>
            <button
              type="button"
              onClick={close}
              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-6 px-8 pb-8">
            {/* Title */}
            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Article Title <span className="text-red-500">*</span></label>
              <input
                id="title"
                type="text"
                placeholder="Understanding Move Programming on Sui"
                value={form.title}
                onChange={(e) => {
                  setForm((f) => ({ ...f, title: e.target.value }));
                  if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
                }}
                className={`w-full rounded-xl border px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.title ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
                }`}
              />
              {errors.title && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in"><AlertCircle className="h-3 w-3" />{errors.title}</p>
              )}
            </div>

            {/* Link */}
            <div className="space-y-2">
              <label htmlFor="link" className="block text-sm font-medium text-gray-700">Article URL <span className="text-red-500">*</span></label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><Search className="h-4 w-4 text-gray-400" /></div>
                <input
                  id="link"
                  type="url"
                  placeholder="https://example.com/article"
                  value={form.link}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, link: e.target.value }));
                    if (errors.link) setErrors((p) => ({ ...p, link: undefined }));
                  }}
                  className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    errors.link ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
                  }`}
                />
              </div>
              {errors.link && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in"><AlertCircle className="h-3 w-3" />{errors.link}</p>
              )}
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Thumbnail Image <span className="text-gray-500">(optional)</span></label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-gray-400 transition-colors">
                {imagePreview ? (
                  <div className="space-y-4">
                    <img src={imagePreview} alt="Preview" className="mx-auto h-32 w-auto rounded-lg object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                        setForm((f) => ({ ...f, image_uuid: '' }));
                      }}
                      className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1 mx-auto"
                    >
                      <Trash2 className="h-4 w-4" /> Remove Image
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="mx-auto h-8 w-8 text-gray-400" />
                    <div>
                      <label htmlFor="image" className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-700">Upload an image</label>
                      <input
                        id="image"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={handleImageChange}
                      />
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Organization field - Improved */}
            <div className="space-y-4 p-6 bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-gray-600" />
                  <h3 className="text-sm font-medium text-gray-900">
                    Organization <span className="text-red-500">*</span>
                  </h3>
                </div>
                {selectedOrg && (
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    selectedOrg.org_status === 'verified' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {selectedOrg.org_status === 'verified' ? '✓ Verified' : 'Pending'}
                  </span>
                )}
              </div>

              <div className="relative" ref={orgDropdownRef}>
                {selectedOrg ? (
                  <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{selectedOrg.name}</h4>
                        <a 
                          href={selectedOrg.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-1"
                        >
                          {selectedOrg.website}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        {selectedOrg.description && (
                          <p className="text-xs text-gray-600 mt-2">{selectedOrg.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrg(null);
                          setOrgSearch('');
                          setForm(f => ({ ...f, org: { name: '', site: '' } }));
                        }}
                        className="ml-4 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search or create organization..."
                      value={orgSearch}
                      onChange={e => {
                        setOrgSearch(e.target.value);
                        setShowOrgDropdown(true);
                        setIsCreatingOrg(false);
                      }}
                      onFocus={() => setShowOrgDropdown(true)}
                      className="w-full rounded-xl border px-4 py-3 pl-10 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300 bg-white hover:border-gray-400"
                    />
                  </>
                )}

                {showOrgDropdown && !selectedOrg && (
                  <div className="absolute z-10 mt-2 w-full rounded-xl border border-gray-200 bg-white shadow-xl max-h-96 overflow-hidden">
                    {loadingOrgs ? (
                      <div className="p-4 text-center">
                        <Loader2 className="h-5 w-5 animate-spin mx-auto text-gray-400" />
                        <p className="text-sm text-gray-500 mt-2">Searching organizations...</p>
                      </div>
                    ) : orgSearchError ? (
                      <div className="p-6 text-center">
                        <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />
                        <p className="text-sm text-red-600 mb-3">{orgSearchError}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setOrgSearchError(null);
                            setOrgSearch('');
                          }}
                          className="text-xs text-gray-600 hover:text-gray-800 underline"
                        >
                          Clear search
                        </button>
                      </div>
                    ) : orgResults.length > 0 && !isCreatingOrg ? (
                      <div className="max-h-80 overflow-y-auto">
                        {orgResults.map(org => (
                          <button
                            key={org.org_id}
                            type="button"
                            onClick={() => handleSelectOrg(org)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-gray-900">{org.name}</span>
                                  {org.org_status === 'verified' && (
                                    <Check className="h-3 w-3 text-green-600" />
                                  )}
                                </div>
                                <div className="text-xs text-blue-600 mt-0.5">{org.website}</div>
                                {org.description && (
                                  <div className="text-xs text-gray-500 mt-1 line-clamp-2">{org.description}</div>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (!loadingOrgs && !isCreatingOrg && orgSearch.trim() && !orgSearchError) ? (
                      <div className="p-6 text-center">
                        <Building2 className="h-8 w-8 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm text-gray-600 mb-3">No organizations found</p>
                        <button
                          type="button"
                          onClick={() => setIsCreatingOrg(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                          Create "{orgSearch}"
                        </button>
                      </div>
                    ) : isCreatingOrg ? (
                      <div className="p-6">
                        <h4 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          Create New Organization
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Organization Name</label>
                            <input
                              type="text"
                              value={orgSearch}
                              readOnly
                              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-gray-50"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Website URL <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="url"
                              value={newOrgWebsite}
                              onChange={e => setNewOrgWebsite(e.target.value)}
                              placeholder="https://example.com"
                              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Description <span className="text-gray-500">(optional)</span>
                            </label>
                            <textarea
                              rows={3}
                              value={newOrgDescription}
                              onChange={e => setNewOrgDescription(e.target.value)}
                              placeholder="Brief description of the organization..."
                              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setIsCreatingOrg(false);
                                setNewOrgWebsite('');
                                setNewOrgDescription('');
                              }}
                              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleCreateOrg}
                              disabled={creatingOrgLoading || !newOrgWebsite.trim()}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              {creatingOrgLoading ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Creating...
                                </>
                              ) : (
                                <>
                                  <Check className="h-4 w-4" />
                                  Create Organization
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-sm text-gray-500">
                        Start typing to search organizations
                      </div>
                    )}
                  </div>
                )}
              </div>

              {(errors.org?.name || errors.org?.site) && (
                <div className="space-y-1">
                  {errors.org?.name && (
                    <p className="flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3 w-3" /> {errors.org.name}
                    </p>
                  )}
                  {errors.org?.site && (
                    <p className="flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3 w-3" /> {errors.org.site}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Categories <span className="text-red-500">*</span> 
                <span className="text-gray-500 ml-1">(up to 5)</span>
              </label>
              <div className="relative" ref={categoryDropdownRef}>
                <div className="rounded-xl border border-gray-300 bg-white p-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                  <div className="flex flex-wrap items-center gap-2">
                    {form.categories.map((cat, i) => (
                      <span
                        key={cat.category_id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 animate-scale-in"
                        style={{ animationDelay: `${i * 50}ms` }}
                      >
                        <Tag className="h-3 w-3" /> 
                        {cat.category_id}
                        <button 
                          type="button" 
                          onClick={() => removeCategory(cat.category_id)} 
                          className="ml-1 rounded-full p-0.5 hover:bg-blue-200 focus:outline-none transition-colors" 
                          aria-label={`Remove ${cat.category_id}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {form.categories.length < 5 && (
                      <input
                        value={categoryInput}
                        onChange={(e) => setCategoryInput(e.target.value)}
                        onFocus={() => setShowCategoryDropdown(true)}
                        placeholder={form.categories.length === 0 ? "Add categories..." : "Add more..."}
                        className="min-w-[120px] flex-1 border-0 bg-transparent p-0 text-sm placeholder-gray-400 focus:outline-none"
                      />
                    )}
                  </div>
                </div>
                {showCategoryDropdown && form.categories.length < 5 && (
                  <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
                    {loadingCategories ? (
                      <div className="p-3 text-center"><Loader2 className="h-4 w-4 animate-spin mx-auto" /></div>
                    ) : filteredCategories.length > 0 ? (
                      <div className="max-h-48 overflow-y-auto">
                        {filteredCategories.map((c) => (
                          <button 
                            key={c.category_id} 
                            type="button" 
                            onClick={() => addCategory(c.category_id)} 
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl transition-colors"
                          >
                            {c.category_id}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 text-sm text-gray-500 text-center">
                        {categoryInput ? 'No categories found' : 'Start typing to search'}
                      </div>
                    )}
                  </div>
                )}
              </div>
              {errors.categories && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />{errors.categories}
                </p>
              )}
            </div>

            {/* Authors - Improved */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">
                  Authors <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-gray-500">
                  {form.authors.length} added
                </span>
              </div>

              {form.authors.length > 0 && (
                <div className="space-y-2">
                  {form.authors.map((a, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-xl border border-gray-200 animate-scale-in"
                    >
                      {a.profile_url ? (
                        <img 
                          src={a.profile_url} 
                          alt={a.username} 
                          className="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-sm" 
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center ring-2 ring-white shadow-sm">
                          <User className="h-5 w-5 text-gray-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">{a.username}</div>
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          {a.user_id ? (
                            <>
                              <User className="h-3 w-3" />
                              Platform user
                            </>
                          ) : (
                            <>
                              <Twitter className="h-3 w-3" />
                              @{a.twitter_id}
                            </>
                          )}
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removeAuthor(i)} 
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Platform user search */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <User className="h-3 w-3" />
                  <span>Search platform users</span>
                </div>
                <div className="relative" ref={authorDropdownRef}>
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by username..."
                    value={authorSearch}
                    onChange={(e) => {
                      setAuthorSearch(e.target.value);
                      setShowAuthorDropdown(true);
                    }}
                    onFocus={() => setShowAuthorDropdown(true)}
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                  />
                  {showAuthorDropdown && authorSearch && (
                    <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg max-h-64 overflow-y-auto">
                      {searchingUsers ? (
                        <div className="p-3 text-center">
                          <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                        </div>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((u) => (
                          <button 
                            key={u.id} 
                            type="button" 
                            onClick={() => addAuthor(u)} 
                            className="w-full p-3 text-left hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              {u.profile_url ? (
                                <img 
                                  src={u.profile_url} 
                                  alt={u.username} 
                                  className="h-8 w-8 rounded-full object-cover" 
                                />
                              ) : (
                                <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                                  <User className="h-4 w-4 text-gray-600" />
                                </div>
                              )}
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {u.display_name || u.username}
                                </div>
                                <div className="text-xs text-gray-500">
                                  @{u.username} • {u.role_name}
                                </div>
                              </div>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="p-3 text-sm text-gray-500 text-center">
                          No users found
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Twitter user search - Enhanced */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Twitter className="h-3 w-3" />
                  <span>Add Twitter author</span>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <span className="text-gray-400">@</span>
                    </div>
                    <input
                      type="text"
                      placeholder="twitter_username"
                      value={twitterSearch}
                      onChange={(e) => {
                        setTwitterSearch(e.target.value.replace('@', ''));
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          searchTwitterUser();
                        }
                      }}
                      className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-8 pr-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={searchTwitterUser}
                    disabled={!twitterSearch.trim() || searchingTwitter}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                  >
                    {searchingTwitter ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    Search
                  </button>
                </div>

                {/* Twitter user preview */}
                {twitterUser && (
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {twitterUser.profile_image_url ? (
                          <img 
                            src={twitterUser.profile_image_url} 
                            alt={twitterUser.name} 
                            className="h-12 w-12 rounded-full object-cover ring-2 ring-white shadow-sm" 
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-blue-200 flex items-center justify-center">
                            <Twitter className="h-6 w-6 text-blue-600" />
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{twitterUser.name}</div>
                          <div className="text-xs text-gray-600">@{twitterUser.username}</div>
                          {twitterUser.description && (
                            <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                              {twitterUser.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={addTwitterAuthor}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                  <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-blue-800">
                    Twitter authors will be fetched from Twitter API v2 and displayed with their profile information.
                  </p>
                </div>
              </div>

              {errors.authors && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />{errors.authors}
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="pt-4">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || uploadingImage}
                className="w-full inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-medium text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {(submitting || uploadingImage) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {uploadingImage
                  ? 'Uploading Image...'
                  : submitting
                  ? 'Submitting Article...'
                  : 'Submit Article'}
              </button>
            </div>

            {/* Twitter error message */}
            {/* {feedbackType === 'error' && feedback?.includes('Twitter') && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg animate-fade-in">
                <p className="text-sm text-red-600 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  {feedback}
                </p>
              </div>
            )} */}

            {/* Feedback */}
            {/* {feedback && (
              <div
                className={`rounded-xl border p-4 animate-fade-in ${
                  feedbackType === 'success' 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <p className={`flex items-center gap-2 text-sm ${
                  feedbackType === 'success' ? 'text-green-800' : 'text-red-800'
                }`}>
                  {feedbackType === 'success' ? (
                    <Check className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  )}
                  {feedback}
                </p>
              </div>
            )} */}
          </div>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes scale-in { 
          from { transform: scale(0.9); opacity: 0; } 
          to { transform: scale(1); opacity: 1; } 
        }
        @keyframes fade-in { 
          from { opacity: 0; transform: translateY(-10px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        @keyframes fade-in-delay { 
          0%, 50% { opacity: 0; transform: translateY(-10px); } 
          100% { opacity: 1; transform: translateY(0); } 
        }
        .animate-scale-in { animation: scale-in 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-fade-in-delay { animation: fade-in-delay 0.6s ease-out; }
        .line-clamp-2 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }
      `}</style>
    </div>
  );
}