'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  HiArrowTopRightOnSquare,
  HiEye,
  HiEyeSlash,
  HiPencilSquare,
  HiPlus,
  HiTrash,
  HiXMark,
} from 'react-icons/hi2';
import AlertModal from '../_components/AlertModal';
import { friendlyErrorMessage, messageFromApiBody } from '@/lib/friendly-error';
import {
  MAX_BUILT_FOR_TAGS,
  MAX_PRODUCT_FEATURES,
  MAX_PRODUCT_IMAGES,
  productIcon,
  type ProductFeature,
  type ProductRow,
} from '@/lib/products-shared';

const headerPattern =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-neutral-600 dark:bg-neutral-800 dark:text-gray-100';

type NewImage = { key: string; file: File; preview: string };

type FormState = {
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: ProductFeature[];
  builtFor: string[];
  tagDraft: string;
  order: string;
  published: boolean;
  existingImages: string[];
  newImages: NewImage[];
};

function emptyFeature(): ProductFeature {
  return { title: '', description: '' };
}

function toForm(p?: ProductRow, nextOrder = 0): FormState {
  return {
    name: p?.name ?? '',
    category: p?.category ?? '',
    tagline: p?.tagline ?? '',
    description: p?.description ?? '',
    features: p?.features.length ? p.features.map((f) => ({ ...f })) : [emptyFeature()],
    builtFor: p?.builtFor ? [...p.builtFor] : [],
    tagDraft: '',
    order: String(p?.order ?? nextOrder),
    published: p?.published ?? true,
    existingImages: p?.imageUrls ? [...p.imageUrls] : [],
    newImages: [],
  };
}

function revokeNew(images: NewImage[]) {
  images.forEach((img) => URL.revokeObjectURL(img.preview));
}

function sortRows(a: ProductRow, b: ProductRow) {
  return a.order - b.order || a.createdAt.localeCompare(b.createdAt);
}

export default function ProductsAdminClient() {
  const [items, setItems] = useState<ProductRow[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [editing, setEditing] = useState<ProductRow | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(() => toForm());
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ProductRow | null>(null);
  const [alert, setAlert] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const imageCount = form.existingImages.length + form.newImages.length;

  const loadProducts = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(messageFromApiBody(data, 'Could not load products from the database.'));
      const rows = Array.isArray(data) ? (data as ProductRow[]) : [];
      setItems([...rows].sort(sortRows));
    } catch (err) {
      setItems([]);
      setAlert({ tone: 'error', message: friendlyErrorMessage(err, 'Could not load products from the database.') });
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  function openAdd() {
    revokeNew(form.newImages);
    setForm(toForm(undefined, items.length ? Math.max(...items.map((i) => i.order)) + 1 : 0));
    setEditing('new');
  }

  function openEdit(p: ProductRow) {
    revokeNew(form.newImages);
    setForm(toForm(p));
    setEditing(p);
  }

  function closeForm() {
    revokeNew(form.newImages);
    setEditing(null);
  }

  async function requestJson(url: string, method: string, body?: unknown) {
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(messageFromApiBody(data, 'Request failed. Please try again.'));
    return data;
  }

  function addImages(list: FileList | null) {
    const files = [...(list ?? [])].filter((file) => file.type.startsWith('image/'));
    const room = MAX_PRODUCT_IMAGES - imageCount;
    if (room <= 0 || files.length > room) {
      setAlert({ tone: 'error', message: `You can upload up to ${MAX_PRODUCT_IMAGES} images.` });
    }
    const accepted = files.slice(0, Math.max(room, 0)).map((file) => ({
      key: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    if (accepted.length) setForm((prev) => ({ ...prev, newImages: [...prev.newImages, ...accepted] }));
  }

  function removeExisting(url: string) {
    setForm((prev) => ({ ...prev, existingImages: prev.existingImages.filter((item) => item !== url) }));
  }

  function removeNew(key: string) {
    setForm((prev) => {
      const target = prev.newImages.find((img) => img.key === key);
      if (target) URL.revokeObjectURL(target.preview);
      return { ...prev, newImages: prev.newImages.filter((img) => img.key !== key) };
    });
  }

  function updateFeature(index: number, patch: Partial<ProductFeature>) {
    setForm((prev) => ({
      ...prev,
      features: prev.features.map((feature, i) => (i === index ? { ...feature, ...patch } : feature)),
    }));
  }

  function addTag() {
    const tag = form.tagDraft.trim();
    if (!tag) return;
    if (form.builtFor.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      setForm((prev) => ({ ...prev, tagDraft: '' }));
      return;
    }
    if (form.builtFor.length >= MAX_BUILT_FOR_TAGS) {
      setAlert({ tone: 'error', message: `You can add up to ${MAX_BUILT_FOR_TAGS} tags.` });
      return;
    }
    setForm((prev) => ({ ...prev, builtFor: [...prev.builtFor, tag.slice(0, 40)], tagDraft: '' }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const pendingTag = form.tagDraft.trim();
    const builtFor =
      pendingTag && !form.builtFor.some((item) => item.toLowerCase() === pendingTag.toLowerCase())
        ? [...form.builtFor, pendingTag.slice(0, 40)]
        : form.builtFor;

    setSaving(true);
    try {
      const body = new FormData();
      body.set('name', form.name);
      body.set('category', form.category);
      body.set('tagline', form.tagline);
      body.set('description', form.description);
      body.set('features', JSON.stringify(form.features));
      body.set('builtFor', JSON.stringify(builtFor));
      body.set('order', form.order);
      body.set('published', String(form.published));
      body.set('keepImages', JSON.stringify(form.existingImages));
      form.newImages.forEach((img) => body.append('images', img.file));

      const url = editing === 'new' ? '/api/products' : `/api/products/${editing.id}`;
      const res = await fetch(url, { method: editing === 'new' ? 'POST' : 'PATCH', body });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(messageFromApiBody(data, 'Could not save the product.'));

      const row = data as ProductRow;
      closeForm();
      await loadProducts();
      setAlert({ tone: 'success', message: `${row.name} was saved.` });
    } catch (err) {
      setAlert({ tone: 'error', message: friendlyErrorMessage(err, 'Could not save the product.') });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(p: ProductRow) {
    setBusyId(p.id);
    try {
      await requestJson(`/api/products/${p.id}`, 'PATCH', { published: !p.published });
      await loadProducts();
    } catch (err) {
      setAlert({ tone: 'error', message: friendlyErrorMessage(err, 'Could not update visibility.') });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(p: ProductRow) {
    setConfirmDelete(null);
    setBusyId(p.id);
    try {
      await requestJson(`/api/products/${p.id}`, 'DELETE');
      await loadProducts();
    } catch (err) {
      setAlert({ tone: 'error', message: friendlyErrorMessage(err, 'Could not delete the product.') });
    } finally {
      setBusyId(null);
    }
  }

  const publishedCount = items.filter((i) => i.published).length;

  return (
    <div className="min-h-0 overflow-y-auto px-4 py-6 pb-16 sm:px-8 sm:py-8">
      <div className="relative mb-8 overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-neutral-900 via-neutral-800 to-red-950 text-white shadow-lg">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: headerPattern }} />
        <div className="relative flex flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-red-300/90">Products page</p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Manage Products</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-300">
              Edit the product lines shown on the public Products page. Hidden products stay here but are not shown to
              visitors.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm backdrop-blur-sm">
              {publishedCount} of {items.length} live
            </span>
            <Link
              href="/products"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              View page
              <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-2 rounded-full bg-red-500 px-4 py-2 text-sm font-medium text-white shadow-md shadow-red-900/40 transition-colors hover:bg-red-600"
            >
              Add product
              <HiPlus className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {listLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-400">
          Loading products…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/50 p-12 text-center dark:border-neutral-600 dark:bg-neutral-900/40">
          <p className="text-sm text-gray-600 dark:text-gray-400">No products in the database yet. Add one to get started.</p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-5 rounded-full bg-red-500 px-5 py-2 text-sm font-medium text-white hover:bg-red-600"
          >
            Add product
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {items.map((p) => {
            const Icon = productIcon(p.icon);
            const busy = busyId === p.id;
            return (
              <li
                key={p.id}
                className={`flex gap-4 rounded-xl border bg-white p-5 shadow-sm transition dark:bg-neutral-900 ${
                  p.published
                    ? 'border-gray-200 dark:border-neutral-700'
                    : 'border-dashed border-gray-300 opacity-70 dark:border-neutral-600'
                }`}
              >
                {p.imageUrls[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrls[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-neutral-900 to-red-950 text-red-300">
                    <Icon className="h-7 w-7" aria-hidden />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-gray-900 dark:text-white">{p.name}</h2>
                    {p.category ? (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-neutral-800 dark:text-gray-300">
                        {p.category}
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        p.published
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                      }`}
                    >
                      {p.published ? 'Live' : 'Hidden'}
                    </span>
                    <span className="text-[11px] text-gray-400">Order {p.order}</span>
                  </div>
                  {p.tagline ? <p className="mt-1 text-sm text-red-600 dark:text-red-400">{p.tagline}</p> : null}
                  <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{p.description}</p>
                  {p.features.length ? (
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      {p.features.map((f) => f.title).join(' · ')}
                    </p>
                  ) : null}
                  {p.builtFor.length ? (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Built for {p.builtFor.join(', ')}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    disabled={busy}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 dark:hover:bg-neutral-800 dark:hover:text-white"
                    aria-label={`Edit ${p.name}`}
                  >
                    <HiPencilSquare className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublished(p)}
                    disabled={busy}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 dark:hover:bg-neutral-800 dark:hover:text-white"
                    aria-label={p.published ? `Hide ${p.name}` : `Show ${p.name}`}
                    title={p.published ? 'Hide from Products page' : 'Show on Products page'}
                  >
                    {p.published ? <HiEyeSlash className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(p)}
                    disabled={busy}
                    className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-500/10"
                    aria-label={`Delete ${p.name}`}
                  >
                    <HiTrash className="h-5 w-5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-neutral-900"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-neutral-700 dark:bg-neutral-900">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editing === 'new' ? 'Add product' : `Edit ${editing.name}`}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-neutral-800"
                aria-label="Close"
              >
                <HiXMark className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 px-6 py-5">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Product images</span>
                  <span className="text-xs text-gray-400">
                    {imageCount}/{MAX_PRODUCT_IMAGES} · first image is the cover
                  </span>
                </div>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center text-sm text-gray-600 hover:border-red-400 hover:bg-red-50/40 dark:border-neutral-600 dark:bg-neutral-800/40 dark:text-gray-300 dark:hover:border-red-400">
                  <HiPlus className="mb-1 h-5 w-5" aria-hidden />
                  Upload images
                  <span className="mt-1 text-xs text-gray-400">PNG, JPG or WEBP, up to 8 MB each</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      addImages(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {imageCount > 0 ? (
                  <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {form.existingImages.map((url, index) => (
                      <li key={url} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" className="h-24 w-full rounded-lg object-cover" />
                        {index === 0 ? (
                          <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                            Cover
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => removeExisting(url)}
                          className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
                          aria-label="Remove image"
                        >
                          <HiXMark className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                    {form.newImages.map((img, index) => (
                      <li key={img.key} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.preview} alt="" className="h-24 w-full rounded-lg object-cover" />
                        {form.existingImages.length === 0 && index === 0 ? (
                          <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                            Cover
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => removeNew(img.key)}
                          className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
                          aria-label="Remove image"
                        >
                          <HiXMark className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Product name</span>
                  <input
                    required
                    maxLength={80}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={inputClass}
                    placeholder="RobEMS"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Category</span>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                    placeholder="Robotics"
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Tagline</span>
                  <input
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className={inputClass}
                    placeholder="One short sentence"
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Description</span>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className={inputClass}
                  />
                </label>
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-gray-700 dark:text-gray-300">Product features</legend>
                <p className="mb-3 mt-1 text-xs text-gray-400">Each feature has a title and a short description.</p>
                <div className="space-y-3">
                  {form.features.map((feature, index) => (
                    <div key={index} className="flex gap-2 rounded-xl border border-gray-200 p-3 dark:border-neutral-700">
                      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          value={feature.title}
                          onChange={(e) => updateFeature(index, { title: e.target.value })}
                          className={inputClass}
                          placeholder="Feature title"
                          maxLength={80}
                          aria-label={`Feature ${index + 1} title`}
                        />
                        <input
                          value={feature.description}
                          onChange={(e) => updateFeature(index, { description: e.target.value })}
                          className={inputClass}
                          placeholder="Feature description"
                          maxLength={400}
                          aria-label={`Feature ${index + 1} description`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== index) }))
                        }
                        className="self-start rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                        aria-label={`Remove feature ${index + 1}`}
                      >
                        <HiXMark className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={form.features.length >= MAX_PRODUCT_FEATURES}
                  onClick={() => setForm((prev) => ({ ...prev, features: [...prev.features, emptyFeature()] }))}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-neutral-600 dark:text-gray-200 dark:hover:bg-neutral-800"
                >
                  <HiPlus className="h-4 w-4" aria-hidden />
                  Add feature
                </button>
              </fieldset>

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Built for</span>
                <p className="mb-2 text-xs text-gray-400">Who this product is for. Press Enter or Add to include a tag.</p>
                <div className="flex gap-2">
                  <input
                    value={form.tagDraft}
                    onChange={(e) => setForm({ ...form, tagDraft: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    className={inputClass}
                    placeholder="Manufacturers"
                    maxLength={40}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="shrink-0 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-neutral-600 dark:text-gray-200 dark:hover:bg-neutral-800"
                  >
                    Add
                  </button>
                </div>
                {form.builtFor.length ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {form.builtFor.map((tag) => (
                      <li key={tag}>
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, builtFor: prev.builtFor.filter((item) => item !== tag) }))}
                          className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-700 hover:bg-red-50 hover:text-red-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >
                          {tag}
                          <HiXMark className="h-3.5 w-3.5" aria-hidden />
                          <span className="sr-only">Remove {tag}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Display order</span>
                  <input
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className="flex items-center gap-3 pb-2 text-sm text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-red-500 focus:ring-red-500"
                  />
                  Show on the product page
                </label>
              </div>
            </div>

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4 dark:border-neutral-700 dark:bg-neutral-900">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-60"
              >
                {saving ? 'Saving…' : editing === 'new' ? 'Add product' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-neutral-900">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Delete {confirmDelete.name}?</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              It will be removed from the Products page. To keep it but stop showing it, hide it instead.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => remove(confirmDelete)}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <AlertModal
        open={alert !== null}
        tone={alert?.tone ?? 'error'}
        title={alert?.tone === 'success' ? 'Saved' : undefined}
        message={alert?.message ?? ''}
        onClose={() => setAlert(null)}
      />
    </div>
  );
}
