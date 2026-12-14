import { useMemo, useState } from 'react';
import { BookOpen, Check, Play, Search } from 'lucide-react';
import { ALL_CHAPTERS } from '../../data/chapters';
import { ChapterData, GuestAccountState } from '../../types/curriculum';
import { navigate } from '../../lib/router';

interface PathPageProps {
  account: GuestAccountState;
}

type StageFilter = 'all' | 'kana' | 'N5' | 'N4';

const UNIT_THEMES = [
  {
    banner: 'border-emerald-700 bg-emerald-500 text-white',
    nodeDefault: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    btnPrimary: 'border-emerald-700 bg-emerald-500 hover:bg-emerald-400 text-white',
    subtitle: 'text-emerald-700',
    cardHover: 'hover:border-emerald-300',
  },
  {
    banner: 'border-teal-700 bg-teal-500 text-white',
    nodeDefault: 'border-teal-300 bg-teal-50 text-teal-900',
    btnPrimary: 'border-teal-700 bg-teal-500 hover:bg-teal-400 text-white',
    subtitle: 'text-teal-700',
    cardHover: 'hover:border-teal-300',
  },
  {
    banner: 'border-sky-700 bg-sky-500 text-white',
    nodeDefault: 'border-sky-300 bg-sky-50 text-sky-900',
    btnPrimary: 'border-sky-700 bg-sky-500 hover:bg-sky-400 text-white',
    subtitle: 'text-sky-700',
    cardHover: 'hover:border-sky-300',
  },
  {
    banner: 'border-indigo-800 bg-indigo-600 text-white',
    nodeDefault: 'border-indigo-300 bg-indigo-50 text-indigo-900',
    btnPrimary: 'border-indigo-800 bg-indigo-600 hover:bg-indigo-500 text-white',
    subtitle: 'text-indigo-700',
    cardHover: 'hover:border-indigo-300',
  },
  {
    banner: 'border-orange-700 bg-orange-500 text-white',
    nodeDefault: 'border-orange-300 bg-orange-50 text-orange-900',
    btnPrimary: 'border-orange-700 bg-orange-500 hover:bg-orange-400 text-white',
    subtitle: 'text-orange-700',
    cardHover: 'hover:border-orange-300',
  },
  {
    banner: 'border-rose-700 bg-rose-500 text-white',
    nodeDefault: 'border-rose-300 bg-rose-50 text-rose-900',
    btnPrimary: 'border-rose-700 bg-rose-500 hover:bg-rose-400 text-white',
    subtitle: 'text-rose-700',
    cardHover: 'hover:border-rose-300',
  },
  {
    banner: 'border-violet-800 bg-violet-600 text-white',
    nodeDefault: 'border-violet-300 bg-violet-50 text-violet-900',
    btnPrimary: 'border-violet-800 bg-violet-600 hover:bg-violet-500 text-white',
    subtitle: 'text-violet-700',
    cardHover: 'hover:border-violet-300',
  },
];

export function PathPage({ account }: PathPageProps) {
  const [filter, setFilter] = useState<StageFilter>(() => {
    if (account.pathConfig.targetFocus === 'n4') return 'N4';
    return 'all';
  });
  const [query, setQuery] = useState('');

  const recommended = account.pathConfig.recommendedSlug;
  const studiedSet = useMemo(() => new Set(account.progress.studiedSlugs), [account.progress.studiedSlugs]);
  const drilledMap = account.progress.drilledSlugs;

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CHAPTERS.filter((ch) => {
      if (filter === 'N5' && ch.level !== 'N5') return false;
      if (filter === 'N4' && ch.level !== 'N4') return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q) ||
        `bab ${ch.number}`.includes(q)
      );
    });
  }, [filter, query]);

  const groupedUnits = useMemo(() => {
    const groups: { unitTitle: string; level: 'N5' | 'N4'; chapters: ChapterData[] }[] = [];
    for (const ch of filteredChapters) {
      const last = groups[groups.length - 1];
      if (!last || last.unitTitle !== ch.unitTitle) {
        groups.push({ unitTitle: ch.unitTitle, level: ch.level, chapters: [ch] });
      } else {
        last.chapters.push(ch);
      }
    }
    return groups;
  }, [filteredChapters]);

  const totalCompletedNodes = useMemo(() => {
    const allSlugs = ['hiragana', 'katakana', ...ALL_CHAPTERS.map((c) => c.slug)];
    return allSlugs.filter((s) => studiedSet.has(s) || Boolean(drilledMap[s])).length;
  }, [studiedSet, drilledMap]);

  const progressPercent = Math.round((totalCompletedNodes / 52) * 100);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Header & Overall Mastery Bar */}
      <section className="flex flex-col justify-between gap-6 border-b-2 border-indigo-100 pb-8 lg:flex-row lg:items-end">
        <div className="flex-1">
          <p className="text-xs font-bold text-indigo-700">
            Kurikulum Lengkap · Zero to JLPT N4
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-slate-900">
            Learning Path KotobaPath
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Pilih unit atau bab mana saja secara bebas, atau ikuti alur berurutan dari Hiragana hingga Minna no Nihongo Bab 50.
          </p>

          <div className="mt-4 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
              <span>Progres Keseluruhan</span>
              <span className="text-emerald-700">{totalCompletedNodes} / 52 Tahap ({progressPercent}%)</span>
            </div>
            <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full bg-indigo-100 p-0.5">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(progressPercent, totalCompletedNodes > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/study/${recommended}`)}
          className="btn-tactile rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0"
        >
          Lanjut ke Rekomendasi
        </button>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border-2 border-indigo-100 bg-white p-1 self-start">
          {[
            { id: 'all' as StageFilter, label: 'Semua Tahap', active: 'bg-indigo-600 text-white' },
            { id: 'kana' as StageFilter, label: 'Hiragana & Katakana', active: 'bg-sky-500 text-white' },
            { id: 'N5' as StageFilter, label: 'Minna I (N5)', active: 'bg-emerald-500 text-white' },
            { id: 'N4' as StageFilter, label: 'Minna II (N4)', active: 'bg-orange-500 text-white' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? `${tab.active} shadow-xs`
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filter !== 'kana' && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari bab, pola kalimat, atau topik..."
              aria-label="Cari bab"
              className="w-full rounded-xl border-2 border-indigo-100 bg-white py-2 pl-9 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}
      </section>

      {/* Tahap 1 & 2: Hiragana & Katakana Unit */}
      {(filter === 'all' || filter === 'kana') && !query.trim() && (
        <section className="mt-8">
          <div className="rounded-2xl border-2 border-b-4 border-indigo-800 bg-indigo-600 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-indigo-100">Tahap 1 &amp; 2 · Fondasi Aksara</p>
              <h2 className="font-display text-xl font-bold">Hiragana &amp; Katakana</h2>
            </div>
            <span className="text-xs font-semibold text-indigo-100">
              Mulai baca &amp; tulis sebelum masuk tata bahasa
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                slug: 'hiragana',
                glyph: 'あ',
                stage: 'Tahap 1 · Aksara Asli Jepang',
                title: 'Hiragana Lengkap',
                desc: '46 huruf dasar (あ–ん), Dakuon, Handakuon, Yoon, Sokuon, vokal panjang, urutan goresan SVG, dan huruf mirip.',
                cardTint: 'border-indigo-200 bg-indigo-50/40',
                glyphDefault: 'border-indigo-700 bg-indigo-600 text-white',
                btnPrimary: 'border-indigo-800 bg-indigo-600 hover:bg-indigo-500 text-white',
              },
              {
                slug: 'katakana',
                glyph: 'ア',
                stage: 'Tahap 2 · Aksara Kata Serapan',
                title: 'Katakana & Kata Serapan',
                desc: '46 huruf dasar (ア–ン), bunyi serapan (ティ・ファ・ヴァ), preset huruf mirip (シ/ツ, ソ/ン), dan kosakata serapan.',
                cardTint: 'border-sky-200 bg-sky-50/50',
                glyphDefault: 'border-sky-700 bg-sky-500 text-white',
                btnPrimary: 'border-sky-700 bg-sky-500 hover:bg-sky-400 text-white',
              },
            ].map((kana) => {
              const isRec = recommended === kana.slug;
              const isDone = studiedSet.has(kana.slug) || Boolean(drilledMap[kana.slug]);
              const drillStat = drilledMap[kana.slug];

              return (
                <div
                  key={kana.slug}
                  className={`flex flex-col justify-between rounded-2xl border-2 border-b-4 p-6 ${
                    isRec
                      ? 'border-indigo-600 bg-white ring-2 ring-indigo-500/20'
                      : isDone
                      ? 'border-emerald-300 bg-emerald-50/30'
                      : kana.cardTint
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 font-jp text-2xl font-bold ${
                            isDone
                              ? 'border-emerald-700 bg-emerald-500 text-white'
                              : kana.glyphDefault
                          }`}
                        >
                          {kana.glyph}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-600">{kana.stage}</p>
                          <h3 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                            {kana.title}
                          </h3>
                        </div>
                      </div>

                      {isRec ? (
                        <span className="text-xs font-bold text-orange-600">Mulai Di Sini</span>
                      ) : isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <Check className="h-4 w-4" />
                          <span>Aktif</span>
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">{kana.desc}</p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4">
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {drillStat
                        ? `${drillStat.attempts} soal dilatih (${Math.round(
                            (drillStat.correct / Math.max(1, drillStat.attempts)) * 100
                          )}% benar)`
                        : 'Siap dipelajari'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/study/${kana.slug}`)}
                        className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Materi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/drill/${kana.slug}`)}
                        className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-4 py-2 text-xs font-bold active:border-b-2 whitespace-nowrap ${kana.btnPrimary}`}
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Latihan</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tahap 3 & 4: Minna no Nihongo I & II Units (Bab 1-50) */}
      {filter !== 'kana' && (
        <section className="mt-10 space-y-10">
          {groupedUnits.length === 0 ? (
            <div className="rounded-2xl border-2 border-indigo-100 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Tidak ada bab yang cocok dengan pencarian "{query}".
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-xs font-bold text-indigo-700 hover:underline"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            groupedUnits.map((unit, unitIdx) => {
              const unitDoneCount = unit.chapters.filter(
                (c) => studiedSet.has(c.slug) || Boolean(drilledMap[c.slug])
              ).length;
              const isN5 = unit.level === 'N5';
              const theme = UNIT_THEMES[unitIdx % UNIT_THEMES.length];

              return (
                <div key={unit.unitTitle}>
                  {/* Duolingo-style Colorful Unit Header Banner */}
                  <div
                    className={`rounded-2xl border-2 border-b-4 px-5 py-4 flex flex-wrap items-center justify-between gap-3 ${theme.banner}`}
                  >
                    <div>
                      <p className="text-xs font-bold opacity-95">
                        {isN5
                          ? 'Tahap 3 · Minna no Nihongo I (JLPT N5)'
                          : 'Tahap 4 · Minna no Nihongo II (JLPT N4)'}
                      </p>
                      <h2 className="font-display text-lg font-bold sm:text-xl">
                        {unit.unitTitle}
                      </h2>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold opacity-95">
                      {unitDoneCount} / {unit.chapters.length} Bab
                    </span>
                  </div>

                  {/* Stepped Chapter Node Grid */}
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {unit.chapters.map((ch) => {
                      const isRec = recommended === ch.slug;
                      const isDone = studiedSet.has(ch.slug) || Boolean(drilledMap[ch.slug]);
                      const drillStat = drilledMap[ch.slug];

                      return (
                        <div
                          key={ch.slug}
                          className={`flex flex-col justify-between rounded-2xl border-2 border-b-4 bg-white p-5 transition-colors ${
                            isRec
                              ? 'border-orange-500 ring-2 ring-orange-400/25'
                              : isDone
                              ? 'border-emerald-300'
                              : `border-slate-200 ${theme.cardHover}`
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-b-4 font-mono-tabular text-sm font-bold ${
                                    isDone
                                      ? 'border-emerald-700 bg-emerald-500 text-white'
                                      : isRec
                                      ? 'border-orange-700 bg-orange-500 text-white'
                                      : theme.nodeDefault
                                  }`}
                                >
                                  {isDone ? <Check className="h-5 w-5" /> : ch.number}
                                </span>
                                <div>
                                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                                    JLPT {ch.level} · {ch.vocab.length} Kata · {ch.grammar.length} Pola
                                  </p>
                                  <h3 className="font-display text-base font-bold text-slate-900">
                                    {ch.title}
                                  </h3>
                                </div>
                              </div>

                              {isRec && (
                                <span className="text-xs font-bold text-orange-600 shrink-0">
                                  Mulai
                                </span>
                              )}
                            </div>

                            <p className={`mt-3 font-jp text-xs font-bold ${theme.subtitle}`}>
                              {ch.subtitle}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                              {ch.summary}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                            <span className="text-xs font-medium text-slate-500 tabular-nums">
                              {drillStat
                                ? `${drillStat.correct}/${drillStat.attempts} benar`
                                : 'Belum dilatih'}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => navigate(`/study/${ch.slug}`)}
                                className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
                              >
                                Materi
                              </button>
                              <button
                                type="button"
                                onClick={() => navigate(`/drill/${ch.slug}`)}
                                className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${theme.btnPrimary}`}
                              >
                                Latihan
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}
    </main>
  );
}
