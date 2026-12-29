import { useMemo, useState } from 'react';
import { BookOpen, Check, Layers, PenTool, Play, Search } from 'lucide-react';
import { ALL_CHAPTERS } from '../../data/chapters';
import { ChapterData, GuestAccountState } from '../../types/curriculum';
import { navigate } from '../../lib/router';

interface PathPageProps {
  account: GuestAccountState;
}

type StageFilter = 'all' | 'kana' | 'N5' | 'N4';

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
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
      <section className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
        <div className="flex-1">
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-slate-500">
            Kurikulum Lengkap · Zero to JLPT N4
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
            Learning Path KotobaPath
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Pilih unit atau bab mana saja secara bebas, atau ikuti alur berurutan dari Hiragana hingga Minna no Nihongo Bab 50.
          </p>

          <div className="mt-5 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
              <span>Progres Keseluruhan</span>
              <span className="text-orange-600">{totalCompletedNodes} / 52 Tahap ({progressPercent}%)</span>
            </div>
            <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
              <div
                className="h-full rounded-full bg-orange-500 transition-all duration-300"
                style={{ width: `${Math.max(progressPercent, totalCompletedNodes > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/study/${recommended}`)}
          className="btn-tactile rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap shrink-0"
        >
          Lanjut ke Rekomendasi
        </button>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-b-4 border-orange-200 bg-orange-50/70 p-4 sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 text-white">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Mode Flashcard (Tebak Kartu)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Uji hafalan Kana, kosakata, dan kalimat dengan kartu bolak-balik.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/flashcards')}
            className="btn-tactile rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0"
          >
            Buka
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-b-4 border-[#6B1AF6]/25 bg-[#6B1AF6]/6 p-4 sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] text-white">
              <PenTool className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Belajar Nulis Kalimat
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Latihan ketik Hiragana otomatis &amp; kanvas tulis tangan per bab.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/write')}
            className="btn-tactile rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap shrink-0"
          >
            Mulai
          </button>
        </div>
      </section>

      <section className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 self-start">
          {[
            { id: 'all' as StageFilter, label: 'Semua Tahap' },
            { id: 'kana' as StageFilter, label: 'Hiragana & Katakana' },
            { id: 'N5' as StageFilter, label: 'Minna I (N5)' },
            { id: 'N4' as StageFilter, label: 'Minna II (N4)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filter !== 'kana' && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari bab, pola kalimat, atau topik..."
              aria-label="Cari bab"
              className="w-full rounded-xl border-2 border-slate-200 bg-white py-2 pl-9 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6B1AF6] focus:outline-none"
            />
          </div>
        )}
      </section>

      {(filter === 'all' || filter === 'kana') && !query.trim() && (
        <section className="mt-8">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-slate-500">
                Tahap 1 &amp; 2 · Fondasi Aksara
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900">Hiragana &amp; Katakana</h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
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
                nodeColor: 'border-orange-700 bg-orange-500 text-white',
                btnPrimary: 'border-orange-700 bg-orange-500 hover:bg-orange-400 text-white',
              },
              {
                slug: 'katakana',
                glyph: 'ア',
                stage: 'Tahap 2 · Aksara Kata Serapan',
                title: 'Katakana & Kata Serapan',
                desc: '46 huruf dasar (ア–ン), bunyi serapan (ティ・ファ・ヴァ), preset huruf mirip (シ/ツ, ソ/ン), dan kosakata serapan.',
                nodeColor: 'border-[#5212C2] bg-[#6B1AF6] text-white',
                btnPrimary: 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8] text-white',
              },
            ].map((kana) => {
              const isRec = recommended === kana.slug;
              const isDone = studiedSet.has(kana.slug) || Boolean(drilledMap[kana.slug]);
              const drillStat = drilledMap[kana.slug];

              return (
                <div
                  key={kana.slug}
                  className={`flex flex-col justify-between rounded-2xl border-2 border-b-4 bg-white p-6 text-slate-900 ${
                    isRec ? 'border-orange-500' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 font-jp text-2xl font-bold ${kana.nodeColor}`}
                        >
                          {kana.glyph}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-500">{kana.stage}</p>
                          <h3 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                            {kana.title}
                          </h3>
                        </div>
                      </div>

                      {isRec ? (
                        <span className="text-xs font-bold text-orange-600">Mulai Di Sini</span>
                      ) : isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6B1AF6]">
                          <Check className="h-4 w-4" />
                          <span>Aktif</span>
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{kana.desc}</p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {drillStat
                        ? `${drillStat.attempts} soal dilatih (${Math.round(
                            (drillStat.correct / Math.max(1, drillStat.attempts)) * 100
                          )}% benar)`
                        : 'Siap dipelajari'}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/study/${kana.slug}`)}
                        className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Materi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/flashcards/${kana.slug}`)}
                        className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Flashcard</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/drill/${kana.slug}`)}
                        className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3.5 py-2 text-xs font-bold active:border-b-2 whitespace-nowrap ${kana.btnPrimary}`}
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

      {filter !== 'kana' && (
        <section className="mt-10 space-y-10">
          {groupedUnits.length === 0 ? (
            <div className="rounded-2xl border-2 border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-600">
                Tidak ada bab yang cocok dengan pencarian "{query}".
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-xs font-bold text-[#6B1AF6] hover:underline"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            groupedUnits.map((unit) => {
              const unitDoneCount = unit.chapters.filter(
                (c) => studiedSet.has(c.slug) || Boolean(drilledMap[c.slug])
              ).length;
              const isN5 = unit.level === 'N5';

              return (
                <div key={unit.unitTitle}>
                  <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono-tabular text-xs font-semibold text-slate-500">
                        {isN5
                          ? 'Tahap 3 · Minna no Nihongo I (JLPT N5)'
                          : 'Tahap 4 · Minna no Nihongo II (JLPT N4)'}
                      </p>
                      <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                        {unit.unitTitle}
                      </h2>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-slate-500">
                      {unitDoneCount} / {unit.chapters.length} Bab
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {unit.chapters.map((ch) => {
                      const isRec = recommended === ch.slug;
                      const isDone = studiedSet.has(ch.slug) || Boolean(drilledMap[ch.slug]);
                      const drillStat = drilledMap[ch.slug];

                      return (
                        <div
                          key={ch.slug}
                          className={`flex flex-col justify-between rounded-2xl border-2 border-b-4 bg-white p-5 text-slate-900 transition-colors ${
                            isRec
                              ? 'border-orange-500'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-b-4 font-mono-tabular text-sm font-bold ${
                                    isDone
                                      ? 'border-[#5212C2] bg-[#6B1AF6] text-white'
                                      : isRec
                                      ? 'border-orange-700 bg-orange-500 text-white'
                                      : 'border-slate-300 bg-slate-100 text-slate-800'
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

                            <p className="mt-3 font-jp text-xs font-semibold text-slate-700">
                              {ch.subtitle}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                              {ch.summary}
                            </p>
                          </div>

                          <div className="mt-5 border-t border-slate-100 pt-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-slate-500 tabular-nums">
                                {drillStat
                                  ? `${drillStat.correct}/${drillStat.attempts} benar`
                                  : 'Belum dilatih'}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => navigate(`/flashcards/${ch.slug}`)}
                                  title="Latihan Flashcard"
                                  className="btn-tactile inline-flex items-center gap-1 rounded-lg border-2 border-b-4 border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-orange-400 hover:bg-white hover:text-orange-600 active:border-b-2 whitespace-nowrap"
                                >
                                  <Layers className="h-3 w-3" />
                                  <span>Flashcard</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => navigate(`/write/${ch.slug}`)}
                                  title="Belajar Nulis Kalimat"
                                  className="btn-tactile inline-flex items-center gap-1 rounded-lg border-2 border-b-4 border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#6B1AF6] hover:bg-white hover:text-[#6B1AF6] active:border-b-2 whitespace-nowrap"
                                >
                                  <PenTool className="h-3 w-3" />
                                  <span>Tulis</span>
                                </button>
                              </div>
                            </div>

                            <div className="mt-2.5 grid grid-cols-2 gap-2">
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
                                className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold text-white active:border-b-2 whitespace-nowrap ${
                                  isN5
                                    ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
                                    : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
                                }`}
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
