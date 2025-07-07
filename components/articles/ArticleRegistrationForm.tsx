'use client';

import { useState, useCallback, useEffect, KeyboardEvent } from 'react';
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
  Building2
} from 'lucide-react';
import { clientRequest } from '@/lib/clientApi';
import type {
  ArticleRegistrationFormProps,
  FormData,
  FormErrors,
  UserResponse
} from '@/types/article';
import { useCategories } from '@/hooks/useCategories';
import { useUserSearch } from '@/hooks/useUserSearch';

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
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error' | null>(
    null
  );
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
    setFeedback(null);
    setFeedbackType(null);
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
      // 1) Request a presigned key/url/uuid
      //   clientRequest returns the `result` object directly here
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
      // destructure right off `presign`, not `presign.result`
      const { key, url, uuid } = presign;
  
      // 2) Perform the PUT as a multipart/form-data upload
      const formData = new FormData();
      formData.append(key, imageFile);
  
      const uploadRes = await fetch(url, {
        method: 'PUT',
        body: formData,
      });
      if (!uploadRes.ok) {
        throw new Error(`Upload failed: ${uploadRes.status}`);
      }
  
      // 3) Return the UUID so the backend knows which image was stored
      return uuid;
    } catch (e) {
      console.error('uploadImage error:', e);
      throw e;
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
    const tw = twitterSearch.trim();
    if (!tw || form.authors.some((a) => a.twitter_id === tw)) return;
    setForm((f) => ({
      ...f,
      authors: [...f.authors, { twitter_id: tw, username: tw }]
    }));
    setTwitterSearch('');
  };
  const removeAuthor = (idx: number) => {
    setForm((f) => ({
      ...f,
      authors: f.authors.filter((_, i) => i !== idx)
    }));
  };

  // --- Validation ---
  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.link.trim()) errs.link = 'Link is required';
    else if (!/^https?:\/\/.+/.test(form.link)) errs.link = 'Enter a valid URL';
    if (!form.org.name.trim())
      errs.org = { ...errs.org, name: 'Organization name is required' };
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
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    setFeedback(null);
    setFeedbackType(null);
    try {
      let imageUuid = form.image_uuid;
      if (imageFile && !imageUuid) {
        imageUuid = (await uploadImage()) || '';
      }
      const payload = { ...form, image_uuid: imageUuid };
      await clientRequest('/api/article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setFeedback('Your article has been submitted successfully.');
      setFeedbackType('success');
      setShowSuccessOverlay(true);
      setTimeout(close, 2500);
    } catch (err: any) {
      console.error(err);
      setFeedback(err.message || 'Something went wrong.');
      setFeedbackType('error');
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
              <h3 className="mt-4 text-lg font-semibold text-gray-900 animate-fade-in">
                Success!
              </h3>
              <p className="mt-1 text-sm text-gray-600 text-center px-6 animate-fade-in-delay">
                Your article has been submitted successfully.
              </p>
            </div>
          )}

          {/* Header */}
          <div className="flex items-start justify-between p-8 pb-6">            <div>              <h2 className="text-2xl font-bold text-gray-900">                Submit Article              </h2>              <p className="mt-1 text-sm text-gray-600">                Share an interesting article with our community.              </p>            </div>            <button              type="button"              onClick={close}              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"              aria-label="Close dialog"            >              <X className="h-5 w-5" />            </button>          </div>

          {/* Body */}
          <div className="space-y-6 px-8 pb-8">
            {/* Title */}
            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Article Title <span className="text-red-500">*</span>
              </label>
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
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.title}
                </p>
              )}
            </div>

            {/* Link */}
            <div className="space-y-2">
              <label htmlFor="link" className="block text-sm font-medium text-gray-700">
                Article URL <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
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
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.link}
                </p>
              )}
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Thumbnail Image <span className="text-gray-500">(optional)</span>
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-gray-400 transition-colors">
                {imagePreview ? (
                  <div className="space-y-4">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="mx-auto h-32 w-auto rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                        setForm((f) => ({ ...f, image_uuid: '' }));
                      }}
                      className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1 mx-auto"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="mx-auto h-8 w-8 text-gray-400" />
                    <div>
                      <label htmlFor="image" className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-700">
                        Upload an image
                      </label>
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

            {/* Organization */}
            <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-gray-600" />
                <h3 className="text-sm font-medium text-gray-900">Organization</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="org-name" className="block text-sm font-medium text-gray-700">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="org-name"
                    type="text"
                    placeholder="Four Pillars"
                    value={form.org.name}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, org: { ...f.org, name: e.target.value } }));
                      if (errors.org?.name) setErrors((p) => ({ ...p, org: { ...p.org, name: undefined } }));
                    }}
                    className={`w-full rounded-xl border px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                      errors.org?.name ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
                    }`}
                  />
                  {errors.org?.name && (
                    <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                      <AlertCircle className="h-3 w-3" />
                      {errors.org.name}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label htmlFor="org-site" className="block text-sm font-medium text-gray-700">
                    Website <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="org-site"
                    type="url"
                    placeholder="https://4pillars.io/"
                    value={form.org.site}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, org: { ...f.org, site: e.target.value } }));
                      if (errors.org?.site) setErrors((p) => ({ ...p, org: { ...p.org, site: undefined } }));
                    }}
                    className={`w-full rounded-xl border px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                      errors.org?.site ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white hover:border-gray-400'
                    }`}
                  />
                  {errors.org?.site && (
                    <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                      <AlertCircle className="h-3 w-3" />
                      {errors.org.site}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Categories <span className="text-red-500">*</span> <span className="text-gray-500">(up to 5)</span>
              </label>
              <div className="relative">
                <div className="rounded-xl border border-gray-300 bg-white p-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                  <div className="flex flex-wrap items-center gap-2">
                    {form.categories.map((cat, i) => (
                      <span
                        key={cat.category_id}
                        className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 animate-scale-in"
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
                        placeholder="Search categories..."
                        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm placeholder-gray-400 focus:outline-none"
                      />
                    )}
                  </div>
                </div>
                {showCategoryDropdown && (
                  <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
                    {loadingCategories ? (
                      <div className="p-3 text-center">
                        <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                      </div>
                    ) : filteredCategories.length > 0 ? (
                      <div className="max-h-48 overflow-y-auto">
                        {filteredCategories.map((c) => (
                          <button
                            key={c.category_id}
                            type="button"
                            onClick={() => addCategory(c.category_id)}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl"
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
                  <AlertCircle className="h-3 w-3" />
                  {errors.categories}
                </p>
              )}
            </div>

            {/* Authors */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Authors <span className="text-red-500">*</span>
              </label>

              {form.authors.length > 0 && (
                <div className="space-y-2">
                  {form.authors.map((a, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl animate-scale-in"
                    >
                      {a.profile_url ? (
                        <img
                          src={a.profile_url}
                          alt={a.username}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {a.username}
                        </div>
                        <div className="text-xs text-gray-500">
                          {a.user_id
                            ? `User ID: ${a.user_id}`
                            : `Twitter: @${a.twitter_id}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAuthor(i)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Search existing */}
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search existing users..."
                  value={authorSearch}
                  onChange={(e) => {
                    setAuthorSearch(e.target.value);
                    setShowAuthorDropdown(true);
                  }}
                  onFocus={() => setShowAuthorDropdown(true)}
                  className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                />
                {showAuthorDropdown && authorSearch && (
                  <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
                    {searchingUsers ? (
                      <div className="p-3 text-center">
                        <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="max-h-48 overflow-y-auto">
                        {searchResults.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => addAuthor(u)}
                            className="w-full p-3 text-left hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl"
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
                                  <User className="h-4 w-4 text.Gray-600" />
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
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 text-sm text-gray-500 text-center">
                        No users found
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Add by Twitter */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Twitter username (without @)"
                  value={twitterSearch}
                  onChange={(e) => setTwitterSearch(e.target.value)}
                  className="flex-1 rounded-xl border border-gray-300 bg-white py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={addTwitterAuthor}
                  disabled={!twitterSearch.trim()}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {errors.authors && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.authors}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || uploadingImage}
              className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-100"
            >
              {(submitting || uploadingImage) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {uploadingImage
                ? 'Uploading Image...'
                : submitting
                ? 'Submitting...'
                : 'Submit Article'}
            </button>

            {/* Feedback */}
            {feedback && (
              <div
                className={`rounded-xl border p-4 animate-fade-in ${
                  feedbackType === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                }`}
              >
                <p className={`flex items-center gap-2 text-sm ${feedbackType === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                  {feedbackType === 'success' ? <Check className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  {feedback}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes scale-in { from { transform: scale(0); } to { transform: scale(1); } }
        @keyframes fade-in { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fade-in-delay { 0%,50% { opacity: 0; transform: translateY(-10px); } 100% { opacity: 1; transform: translateY(0); } }
        .animate-scale-in { animation: scale-in 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-fade-in-delay { animation: fade-in-delay 0.6s ease-out; }
      `}</style>
    </div>
  );
}





