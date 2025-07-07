import { useState, useCallback, useEffect, KeyboardEvent } from "react";
import { X, Loader2, Check, AlertCircle, Calendar, Tag, Globe, ExternalLink, Upload, Search, User, Building2, Image, Plus, Trash2 } from "lucide-react";
import { clientRequest } from "@/lib/clientApi";
import type {
  Category,
  UserResponse,
  Author,
  FormData,
  FormErrors,
  ArticleRegistrationModalProps
} from "@/types/article";

export default function ArticleRegistrationModal({
  open,
  onOpenChange,
  session,
}: ArticleRegistrationModalProps) {
  // State management
  const [form, setForm] = useState<FormData>(() => ({
    title: "",
    link: "",
    image_uuid: "",
    org: {
      name: "",
      site: "",
    },
    categories: [],
    authors: [],
  }));

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | null>(null);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Image upload states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Categories states
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryInput, setCategoryInput] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Author search states
  const [authorSearch, setAuthorSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserResponse[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [twitterSearch, setTwitterSearch] = useState("");

  // Load categories on mount
  useEffect(() => {
    if (open) {
      loadCategories();
    }
  }, [open]);

  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      const response = await clientRequest('/api/category/article/list');
      console.log(response)
      setAvailableCategories(response.result.items || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  // Search users
  const searchUsers = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setSearchingUsers(true);
    try {
      const response = await clientRequest(`/api/user/search?idx=1&size=10&q=${encodeURIComponent(query)}`);
      setSearchResults(response.result || []);
    } catch (error) {
      console.error('Failed to search users:', error);
      setSearchResults([]);
    } finally {
      setSearchingUsers(false);
    }
  }, []);

  // Debounced user search
  useEffect(() => {
    const timer = setTimeout(() => {
      searchUsers(authorSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [authorSearch, searchUsers]);

  // Reset form
  const reset = useCallback(() => {
    setForm({
      title: "",
      link: "",
      image_uuid: "",
      org: {
        name: "",
        site: "",
      },
      categories: [],
      authors: [],
    });
    setErrors({});
    setFeedback(null);
    setFeedbackType(null);
    setShowSuccessOverlay(false);
    setSubmitting(false);
    setIsClosing(false);
    setImageFile(null);
    setImagePreview(null);
    setCategoryInput("");
    setAuthorSearch("");
    setTwitterSearch("");
    setSearchResults([]);
    setShowCategoryDropdown(false);
    setShowAuthorDropdown(false);
  }, []);

  // Close modal with animation
  const close = () => {
    setIsClosing(true);
    setTimeout(() => {
      onOpenChange(false);
      reset();
    }, 300);
  };

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        close();
      }
    };
    window.addEventListener("keydown", handleEsc as any);
    return () => window.removeEventListener("keydown", handleEsc as any);
  }, [open]);

  // Image handling
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null;

    setUploadingImage(true);
    try {
      // Request presigned URL
      const presignedResponse = await clientRequest('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: imageFile.name,
          content_type: imageFile.type,
        }),
      });

      const { url, uuid } = presignedResponse.result;

      // Upload file to presigned URL
      const formData = new FormData();
      formData.append('file', imageFile);

      await fetch(url, {
        method: 'PUT',
        body: imageFile,
        headers: {
          'Content-Type': imageFile.type,
        },
      });

      return uuid;
    } catch (error) {
      console.error('Failed to upload image:', error);
      throw new Error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  // Category management
  const addCategory = (categoryName: string) => {
    if (form.categories.some(cat => cat.category_id === categoryName)) return;
    if (form.categories.length >= 5) return;

    setForm(f => ({
      ...f,
      categories: [...f.categories, { category_id: categoryName }]
    }));
    setCategoryInput("");
    setShowCategoryDropdown(false);
  };

  const removeCategory = (categoryName: string) => {
    setForm(f => ({
      ...f,
      categories: f.categories.filter(cat => cat.category_id !== categoryName)
    }));
  };

  const filteredCategories = availableCategories.filter(cat =>
    cat.category_name.toLowerCase().includes(categoryInput.toLowerCase()) &&
    !form.categories.some(selected => selected.category_id === cat.category_name)
  );

  // Author management
  const addAuthor = (user: UserResponse) => {
    if (form.authors.some(author => author.user_id === user.id)) return;

    setForm(f => ({
      ...f,
      authors: [...f.authors, {
        user_id: user.id,
        username: user.username,
        profile_url: user.profile_url,
      }]
    }));
    setAuthorSearch("");
    setShowAuthorDropdown(false);
  };

  const addTwitterAuthor = () => {
    if (!twitterSearch.trim()) return;
    if (form.authors.some(author => author.twitter_id === twitterSearch)) return;

    setForm(f => ({
      ...f,
      authors: [...f.authors, {
        twitter_id: twitterSearch,
        username: twitterSearch,
      }]
    }));
    setTwitterSearch("");
  };

  const removeAuthor = (index: number) => {
    setForm(f => ({
      ...f,
      authors: f.authors.filter((_, i) => i !== index)
    }));
  };

  // Form validation
  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!form.title.trim()) next.title = "Title is required";
    if (!form.link.trim()) next.link = "Link is required";
    else if (!/^https?:\/\/.+/.test(form.link)) next.link = "Enter a valid URL";

    if (!form.org.name.trim()) {
      next.org = { ...next.org, name: "Organization name is required" };
    }
    if (!form.org.site.trim()) {
      next.org = { ...next.org, site: "Organization website is required" };
    } else if (!/^https?:\/\/.+/.test(form.org.site)) {
      next.org = { ...next.org, site: "Enter a valid URL" };
    }

    if (form.categories.length === 0) {
      next.categories = "At least one category is required";
    }

    if (form.authors.length === 0) {
      next.authors = "At least one author is required";
    }

    return next;
  };

  // Submit handler
  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length) return;

    setSubmitting(true);
    setFeedback(null);
    setFeedbackType(null);

    try {
      // Upload image if provided
      let imageUuid = form.image_uuid;
      if (imageFile && !imageUuid) {
        imageUuid = await uploadImage() || "";
      }

      const payload = {
        ...form,
        image_uuid: imageUuid,
      };

      await clientRequest('/api/article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setFeedback("Thank you! Your article has been submitted successfully.");
      setFeedbackType("success");
      setShowSuccessOverlay(true);
      
      // Auto-close after success
      setTimeout(close, 2500);
    } catch (err: any) {
      console.error(err);
      setFeedback(err.message || "Something went wrong. Please try again later.");
      setFeedbackType("error");
    } finally {
      setSubmitting(false);
    }
  };

  // Don't render if no session or not open
  if (!session?.user || !open) return null;

  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto">
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
        onClick={close}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 transform transition-all duration-300 ${
            isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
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
          <div className="flex items-start justify-between gap-4 p-8 pb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Submit Article
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Share interesting articles with our community.
              </p>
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

          {/* Form */}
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
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.title ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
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
                  <ExternalLink className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="link"
                  type="url"
                  placeholder="https://example.com/article"
                  value={form.link}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, link: e.target.value }));
                    if (errors.link) setErrors((prev) => ({ ...prev, link: undefined }));
                  }}
                  className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    errors.link ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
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
                        setForm(f => ({ ...f, image_uuid: "" }));
                      }}
                      className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1 mx-auto"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Image className="mx-auto h-8 w-8 text-gray-400" />
                    <div>
                      <label htmlFor="image" className="cursor-pointer">
                        <span className="text-sm font-medium text-blue-600 hover:text-blue-700">
                          Upload an image
                        </span>
                        <input
                          id="image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="sr-only"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  </div>
                )}
              </div>
              {errors.image && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.image}
                </p>
              )}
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
                      if (errors.org?.name) setErrors((prev) => ({ 
                        ...prev, 
                        org: { ...prev.org, name: undefined } 
                      }));
                    }}
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                      errors.org?.name ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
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
                      if (errors.org?.site) setErrors((prev) => ({ 
                        ...prev, 
                        org: { ...prev.org, site: undefined } 
                      }));
                    }}
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                      errors.org?.site ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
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
                    {form.categories.map((category, index) => (
                      <span
                        key={category.category_id}
                        className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 animate-scale-in"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <Tag className="h-3 w-3" />
                        {category.category_id}
                        <button
                          type="button"
                          onClick={() => removeCategory(category.category_id)}
                          className="ml-1 rounded-full p-0.5 hover:bg-blue-200 focus:outline-none transition-colors"
                          aria-label={`Remove ${category.category_id}`}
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
                        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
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
                        {filteredCategories.map((category) => (
                          <button
                            key={category.category_name}
                            type="button"
                            onClick={() => addCategory(category.category_name)}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl"
                          >
                            {category.category_name}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 text-sm text-gray-500 text-center">
                        {categoryInput ? "No categories found" : "Start typing to search"}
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
              
              {/* Selected Authors */}
              {form.authors.length > 0 && (
                <div className="space-y-2">
                  {form.authors.map((author, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl animate-scale-in"
                    >
                      {author.profile_url ? (
                        <img
                          src={author.profile_url}
                          alt={author.username}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {author.username}
                        </div>
                        <div className="text-xs text-gray-500">
                          {author.user_id ? `User ID: ${author.user_id}` : `Twitter: @${author.twitter_id}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAuthor(index)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Author Search */}
              <div className="space-y-3">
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
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                  />
                  {showAuthorDropdown && authorSearch && (
                    <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
                      {searchingUsers ? (
                        <div className="p-3 text-center">
                          <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                        </div>
                      ) : searchResults.length > 0 ? (
                        <div className="max-h-48 overflow-y-auto">
                          {searchResults.map((user) => (
                            <button
                              key={user.id}
                              type="button"
                              onClick={() => addAuthor(user)}
                              className="w-full p-3 text-left hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl"
                            >
                              <div className="flex items-center gap-3">
                                {user.profile_url ? (
                                  <img
                                    src={user.profile_url}
                                    alt={user.username}
                                    className="h-8 w-8 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                                    <User className="h-4 w-4 text-gray-600" />
                                  </div>
                                )}
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {user.display_name || user.username}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    @{user.username} • {user.role_name}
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

                {/* Twitter User Add */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Twitter username (without @)"
                    value={twitterSearch}
                    onChange={(e) => setTwitterSearch(e.target.value)}
                    className="flex-1 rounded-xl border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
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
                <p className="text-xs text-gray-500">
                  Can't find the author? Add them by Twitter username.
                </p>
              </div>

              {errors.authors && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.authors}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || uploadingImage}
              className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transform hover:scale-105 active:scale-100"
            >
              {(submitting || uploadingImage) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {uploadingImage ? "Uploading Image..." : submitting ? "Submitting..." : "Submit Article"}
            </button>

            {/* Feedback */}
            {feedback && (
              <div
                className={`rounded-xl border p-4 animate-fade-in ${
                  feedbackType === "success" 
                    ? "border-green-200 bg-green-50" 
                    : "border-red-200 bg-red-50"
                }`}
              >
                <p
                  className={`flex items-center gap-2 text-sm ${
                    feedbackType === "success" ? "text-green-800" : "text-red-800"
                  }`}
                >
                  {feedbackType === "success" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {feedback}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scale-in {
          from {
            transform: scale(0);
          }
          to {
            transform: scale(1);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-delay {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          50% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .animate-fade-in-delay {
          animation: fade-in-delay 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}