'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import AlertModal from '../_components/AlertModal';
import {
  DEFAULT_HERO_CONTENT,
  HERO_ALIGN_OPTIONS,
  heroAlignFlexClass,
  heroAlignTextClass,
  type HeroSlide,
  type HeroSlideContent,
} from '@/lib/hero-shared';
import { friendlyErrorMessage, messageFromApiBody } from '@/lib/friendly-error';

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-neutral-600 dark:bg-neutral-800 dark:text-gray-100';

const headerPattern =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

function contentFromSlide(s: HeroSlide): HeroSlideContent {
  return {
    category: s.category ?? '',
    headline: s.headline,
    body: s.body,
    buttonLabel: s.buttonLabel,
    buttonHref: s.buttonHref,
    buttonEnabled: s.buttonEnabled,
    secondaryLabel: s.secondaryLabel,
    secondaryHref: s.secondaryHref,
    secondaryEnabled: s.secondaryEnabled,
    align: s.align ?? 'CENTER',
  };
}

export default function ManageHeroPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<HeroSlideContent>({ ...DEFAULT_HERO_CONTENT });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [alert, setAlert] = useState<{ title: string; message: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeIndex = slides.findIndex((s) => s.id === activeId);
  const active = activeIndex >= 0 ? slides[activeIndex] : null;

  function showError(title: string, raw: unknown, fallback: string) {
    setAlert({
      title,
      message: typeof raw === 'string' ? friendlyErrorMessage(raw, fallback) : messageFromApiBody(raw, fallback),
    });
  }

  const selectSlide = useCallback((slide: HeroSlide) => {
    setActiveId(slide.id);
    setDraft(contentFromSlide(slide));
  }, []);

  const refresh = useCallback(
    async (preferId?: string | null) => {
      setLoading(true);
      try {
        const res = await fetch('/api/hero', { cache: 'no-store' });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          showError('Couldn’t load slides', data, 'Could not load hero slides.');
          setSlides([]);
          setActiveId(null);
          return;
        }
        const list = Array.isArray(data) ? (data as HeroSlide[]) : [];
        setSlides(list);
        const next =
          list.find((s) => s.id === preferId) ??
          list.find((s) => s.id === activeId) ??
          list[0] ??
          null;
        if (next) selectSlide(next);
        else {
          setActiveId(null);
          setDraft({ ...DEFAULT_HERO_CONTENT });
        }
      } catch (err) {
        showError('Couldn’t load slides', err, 'Network error — could not reach the server.');
      } finally {
        setLoading(false);
      }
    },
    [activeId, selectSlide],
  );

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial load only
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  async function saveContent(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/hero/${active.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showError('Couldn’t save slide', data, 'Could not save this slide’s content.');
        return;
      }
      setNotice(`Slide ${activeIndex + 1} content saved`);
      await refresh(active.id);
    } catch (err) {
      showError('Couldn’t save slide', err, 'Network error — could not reach the server.');
    } finally {
      setSaving(false);
    }
  }

  async function uploadFile(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await fetch('/api/hero', { method: 'POST', body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showError('Upload failed', data, 'Could not upload the image.');
        return;
      }
      setNotice('New slide added');
      const created = data as HeroSlide;
      await refresh(created?.id);
    } catch (err) {
      showError('Upload failed', err, 'Network error — could not reach the server.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f?.type.startsWith('image/')) void uploadFile(f);
  }

  async function onDelete(id: string) {
    if (!confirm('Remove this slide and its content from the hero?')) return;
    try {
      const res = await fetch(`/api/hero/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showError('Couldn’t remove slide', data, 'Could not delete the slide.');
        return;
      }
      setNotice('Slide removed');
      const remaining = slides.filter((s) => s.id !== id);
      await refresh(remaining[0]?.id ?? null);
    } catch (err) {
      showError('Couldn’t remove slide', err, 'Network error — could not reach the server.');
    }
  }

  async function swapOrder(direction: -1 | 1) {
    if (!active || reordering) return;
    const next = activeIndex + direction;
    if (next < 0 || next >= slides.length) return;
    const a = slides[activeIndex];
    const b = slides[next];
    setReordering(true);
    try {
      const results = await Promise.all([
        fetch(`/api/hero/${a.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: b.order }),
        }),
        fetch(`/api/hero/${b.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: a.order }),
        }),
      ]);
      if (results.some((r) => !r.ok)) {
        const data = await results.find((r) => !r.ok)?.json().catch(() => null);
        showError('Couldn’t reorder slides', data, 'Could not reorder slides.');
        return;
      }
      setNotice('Slide order updated');
      await refresh(a.id);
    } catch (err) {
      showError('Couldn’t reorder slides', err, 'Network error — could not reach the server.');
    } finally {
      setReordering(false);
    }
  }

  return (
    <div className="min-h-0 overflow-y-auto px-4 py-6 pb-16 sm:px-8 sm:py-8">
      <div className="relative mb-8 overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-neutral-900 via-neutral-800 to-red-950 text-white shadow-lg">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: headerPattern }} />
        <div className="relative flex flex-col gap-4 px-6 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:py-10">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-red-300/90">Homepage</p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Manage Hero</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-300">
              Each slide has its own headline, text, and buttons. Switch tabs to edit a slide.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Link
              href="/"
              target="_blank"
              className="rounded-full border border-white/20 px-3 py-1.5 text-white hover:bg-white/10"
            >
              View homepage
            </Link>
            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 backdrop-blur-sm">
              {loading ? '…' : `${slides.length} slide${slides.length === 1 ? '' : 's'}`}
            </span>
            {notice ? (
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1.5 text-emerald-100">
                {notice}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <section className="mb-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`rounded-xl border-2 border-dashed transition-colors ${
            dragOver
              ? 'border-red-400 bg-red-50/80'
              : 'border-gray-300 bg-white hover:border-red-300 hover:bg-gray-50/80 dark:border-neutral-600 dark:bg-neutral-900'
          }`}
        >
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Add a slide</p>
              <p className="mt-0.5 text-sm text-gray-500">Drop an image or choose a file — then edit its copy in the tab.</p>
            </div>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadFile(f);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-60"
              >
                {uploading ? 'Uploading…' : 'Choose file'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500 dark:border-neutral-700 dark:bg-neutral-900">
          Loading slides…
        </div>
      ) : slides.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/50 p-12 text-center dark:border-neutral-600">
          <p className="font-medium text-gray-600 dark:text-gray-300">No hero slides yet</p>
          <p className="mt-1 text-sm text-gray-500">Upload an image above to create the first slide.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-stretch gap-1 overflow-x-auto border-b border-gray-200 bg-gray-50 px-2 pt-2 dark:border-neutral-700 dark:bg-neutral-950/60">
            {slides.map((slide, i) => {
              const selected = slide.id === activeId;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => selectSlide(slide)}
                  className={
                    'group relative mb-[-1px] flex min-w-[7.5rem] max-w-[11rem] flex-col gap-1.5 rounded-t-lg border border-b-0 px-3 py-2.5 text-left transition ' +
                    (selected
                      ? 'border-gray-200 bg-white dark:border-neutral-700 dark:bg-neutral-900'
                      : 'border-transparent bg-transparent text-gray-600 hover:bg-white/70 dark:text-gray-400 dark:hover:bg-neutral-900/60')
                  }
                >
                  <div className="relative h-10 w-full overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={slide.url} alt="" className="h-full w-full object-cover" />
                  </div>
                  <span
                    className={
                      'truncate text-xs font-semibold ' +
                      (selected ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300')
                    }
                  >
                    Slide {i + 1}
                  </span>
                  <span className="truncate text-[11px] text-gray-500">{slide.headline || 'Untitled'}</span>
                </button>
              );
            })}
          </div>

          {active ? (
            <form onSubmit={saveContent} className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2 lg:p-6">
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
                  <div className="relative aspect-[16/9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={active.url} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div
                    className={`absolute inset-x-0 bottom-0 p-4 text-white ${heroAlignTextClass(draft.align)}`}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-red-200/90">
                      {draft.category.trim() || 'Preview'}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold leading-snug sm:text-xl">
                      {draft.headline || 'Headline'}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 max-w-md text-xs text-neutral-200">
                      {draft.body || 'Supporting text'}
                    </p>
                    <div className={`mt-3 flex flex-wrap gap-2 ${heroAlignFlexClass(draft.align)}`}>
                      {draft.buttonEnabled && draft.buttonLabel ? (
                        <span className="rounded bg-red-500 px-3 py-1 text-xs font-medium">{draft.buttonLabel}</span>
                      ) : null}
                      {draft.secondaryEnabled && draft.secondaryLabel ? (
                        <span className="rounded border border-white/50 px-3 py-1 text-xs font-medium">
                          {draft.secondaryLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={activeIndex === 0 || reordering}
                      onClick={() => void swapOrder(-1)}
                      className="rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-neutral-600 dark:text-gray-200"
                    >
                      Move earlier
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex === slides.length - 1 || reordering}
                      onClick={() => void swapOrder(1)}
                      className="rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-neutral-600 dark:text-gray-200"
                    >
                      Move later
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDelete(active.id)}
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    Remove slide
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Slide {activeIndex + 1} content
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">Shown when this slide is active on the homepage.</p>
                </div>

                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Category</span>
                  <input
                    maxLength={60}
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                    className={inputClass}
                    placeholder="e.g. Services, Products, News"
                  />
                </label>

                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Content alignment
                  </legend>
                  <div className="inline-flex rounded-lg border border-gray-300 p-1 dark:border-neutral-600">
                    {HERO_ALIGN_OPTIONS.map((opt) => {
                      const selected = draft.align === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setDraft({ ...draft, align: opt.value })}
                          className={
                            'rounded-md px-3 py-1.5 text-sm font-medium transition ' +
                            (selected
                              ? 'bg-red-500 text-white'
                              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-800')
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Headline</span>
                  <input
                    maxLength={120}
                    value={draft.headline}
                    onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                    className={inputClass}
                    placeholder="Optional headline"
                  />
                </label>

                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-gray-700 dark:text-gray-300">Supporting text</span>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={draft.body}
                    onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                    className={inputClass}
                  />
                </label>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-neutral-700">
                  <label className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-gray-100">
                    <input
                      type="checkbox"
                      checked={draft.buttonEnabled}
                      onChange={(e) => setDraft({ ...draft, buttonEnabled: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-red-500 focus:ring-red-500"
                    />
                    Primary button
                  </label>
                  <div className="space-y-3">
                    <label className="block text-sm">
                      <span className="mb-1 block text-gray-600 dark:text-gray-400">Label</span>
                      <input
                        maxLength={40}
                        value={draft.buttonLabel}
                        onChange={(e) => setDraft({ ...draft, buttonLabel: e.target.value })}
                        className={inputClass}
                        disabled={!draft.buttonEnabled}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1 block text-gray-600 dark:text-gray-400">Link</span>
                      <input
                        maxLength={300}
                        value={draft.buttonHref}
                        onChange={(e) => setDraft({ ...draft, buttonHref: e.target.value })}
                        className={inputClass}
                        placeholder="/services or #about"
                        disabled={!draft.buttonEnabled}
                      />
                    </label>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-neutral-700">
                  <label className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-gray-100">
                    <input
                      type="checkbox"
                      checked={draft.secondaryEnabled}
                      onChange={(e) => setDraft({ ...draft, secondaryEnabled: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-red-500 focus:ring-red-500"
                    />
                    Secondary button
                  </label>
                  <div className="space-y-3">
                    <label className="block text-sm">
                      <span className="mb-1 block text-gray-600 dark:text-gray-400">Label</span>
                      <input
                        maxLength={40}
                        value={draft.secondaryLabel}
                        onChange={(e) => setDraft({ ...draft, secondaryLabel: e.target.value })}
                        className={inputClass}
                        placeholder="Contact us"
                        disabled={!draft.secondaryEnabled}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1 block text-gray-600 dark:text-gray-400">Link</span>
                      <input
                        maxLength={300}
                        value={draft.secondaryHref}
                        onChange={(e) => setDraft({ ...draft, secondaryHref: e.target.value })}
                        className={inputClass}
                        placeholder="/contacts"
                        disabled={!draft.secondaryEnabled}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : `Save slide ${activeIndex + 1}`}
                  </button>
                </div>
              </div>
            </form>
          ) : null}
        </div>
      )}

      <AlertModal
        open={alert !== null}
        tone="error"
        title={alert?.title}
        message={alert?.message ?? ''}
        onClose={() => setAlert(null)}
      />
    </div>
  );
}
