"use client";

import { RichEditor } from "./rich-editor";
import { startTransition, useEffect, useMemo, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ClockIcon,
  ExpandIcon,
  GripIcon,
  HomeIcon,
  ImageIcon,
  ListIcon,
  MailIcon,
  PenIcon,
  PlusIcon,
  RefreshIcon,
  SendIcon,
  SlidersIcon,
  Sparkle,
  GiftIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { InvitationView } from "@/components/invitation/invitation-view";
import { ThemeThumb } from "@/components/invitation/theme-thumb";
import type {
  Block,
  BlockType,
  InvitationAnimation,
  InvitationConfig,
  InvitationTheme,
  ProgramItem,
} from "@/lib/invitation/types";
import { MAX_IMAGE_BLOCKS, MAX_TEXT_BLOCKS, newGiftBlock, newImageBlock, newTextBlock, PHOTO_BUCKET } from "@/lib/invitation/defaults";
import { HERO_PLACEHOLDER, LOCATION_PLACEHOLDER, resolvePhoto, STORY_PLACEHOLDER, storePhoto } from "@/lib/invitation/placeholders";
import { blockKey, DEFAULT_CTA_LABEL, normalizeLinkUrl, normalizeMapsUrl, photoIsBw } from "@/lib/invitation/format";
import { applyPalette, validPalette } from "@/lib/invitation/palettes";
import { DEFAULT_OPEN_CATEGORY, groupThemes, homeCategoryId } from "@/lib/invitation/theme-categories";
import { createClient } from "@/lib/supabase/client";
import { createInvitation, getVariantBlocks, saveExtraInvitation, saveInvitation } from "./actions";
import { CopyFromGroupDialog } from "./copy-from-group-dialog";
import { EXTRA_PAGES } from "@/lib/invitation/extras";
import { RsvpSheet } from "@/app/u/[token]/rsvp-sheet";
import { preparePhoto } from "@/lib/prepare-photo";
import { buildPhoto, CROP_RATIOS, isDefaultCrop, parsePhoto, type PhotoCrop } from "@/lib/invitation/photo-crop";
import { PhoneFrame } from "./phone-frame";
import { RsvpEditor } from "./rsvp-editor";
import { VariantSwitcher, type VariantItem } from "./variant-switcher";
import { Logo } from "@/components/logo";

type Tab = "thema" | "animatie" | "details" | "blokken" | "rsvp";

const BLOCK_META: Record<BlockType, { label: string; hint: string; icon: (p: { width?: number; height?: number }) => ReactNode }> = {
  hero: { label: "Welkom", hint: "Namen, datum en plaats", icon: (p) => <Sparkle {...p} /> },
  countdown: { label: "Aftellen", hint: "Teller tot de grote dag", icon: (p) => <ClockIcon {...p} /> },
  story: { label: "Ons verhaal", hint: "Jullie verhaal in een paar zinnen", icon: (p) => <PenIcon {...p} /> },
  program: { label: "Programma", hint: "Tijden en onderdelen van de dag", icon: (p) => <ListIcon {...p} /> },
  location: { label: "Locatie", hint: "Waar en hoe kom je er", icon: (p) => <HomeIcon {...p} /> },
  dresscode: { label: "Dresscode", hint: "Kledingwens met kleurenpalet", icon: (p) => <SlidersIcon {...p} /> },
  rsvp: { label: "RSVP", hint: "Oproep om te reageren", icon: (p) => <SendIcon {...p} /> },
  text: { label: "Tekstblok", hint: "Een eigen titel met beschrijving", icon: (p) => <PenIcon {...p} /> },
  image: { label: "Afbeelding", hint: "Een eigen foto, met een bijschrift als je wilt", icon: (p) => <ImageIcon {...p} /> },
  footer: { label: "Afsluiting", hint: "Groet en contactgegevens", icon: (p) => <MailIcon {...p} /> },
};

/** Het blok Cadeauwensen is een tekstblok met een eigen naam en icoon. */
const GIFT_META = { label: "Cadeauwensen", hint: "Knop naar jullie wensenlijst", icon: (p: { width?: number; height?: number }) => <GiftIcon {...p} /> };

const noop = () => {};

const FIXED: string[] = ["hero", "footer"];

export function Configurator({
  invitationId,
  initialTab = "thema",
  variants,
  themes,
  initialThemeSlug,
  initialConfig,
  isNew = false,
}: {
  invitationId: string;
  initialTab?: Tab;
  variants: VariantItem[];
  themes: InvitationTheme[];
  initialThemeSlug: string;
  initialConfig: InvitationConfig;
  /** Uitnodiging, Save the Date of After Wedding die nog niet eerder is opgeslagen. */
  isNew?: boolean;
}) {
  const router = useRouter();
  // Save the Date en After Wedding: alleen blokken. Thema, gegevens en animatie liggen vast.
  const kind = initialConfig.kind;
  const pageTitle = kind ? EXTRA_PAGES[kind].title : "Trouwuitnodiging";
  const [unsaved, setUnsaved] = useState(isNew);
  const [themeSlug, setThemeSlug] = useState(initialThemeSlug);
  const [config, setConfig] = useState(initialConfig);
  // De link naar de wensenlijst (voor het blok Cadeauwensen); null = geen wensenlijst, undefined = nog aan het laden.
  const [wishUrl, setWishUrl] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    createClient()
      .from("wishlists")
      .select("token")
      .maybeSingle()
      .then(({ data }) => {
        if (alive) setWishUrl(data?.token ? `${window.location.origin}/w/${data.token}` : null);
      });
    return () => {
      alive = false;
    };
  }, []);
  const [tab, setTab] = useState<Tab>(kind ? "blokken" : initialTab);
  const [openBlock, setOpenBlock] = useState<string | null>(null);
  const themeGroups = useMemo(() => groupThemes(themes), [themes]);
  // De tag "Jouw keuze" staat alleen bij de categorie waar het gekozen thema echt thuishoort.
  const chosenCategory = homeCategoryId(themeGroups, themeSlug);
  // Accordeon: er staat maximaal één themacategorie tegelijk open.
  const [openCategory, setOpenCategory] = useState<string | null>(() => {
    const groups = groupThemes(themes);
    return (groups.find((g) => g.id === DEFAULT_OPEN_CATEGORY) ?? groups[0])?.id ?? null;
  });
  const categoryRefs = useRef<Record<string, HTMLElement | null>>({});
  const scrollToCategory = useRef<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [replayKey, setReplayKey] = useState(0);
  const [playKey, setPlayKey] = useState(0);
  const [openKey, setOpenKey] = useState(0);
  const [viewStage, setViewStage] = useState<"closed" | "opening" | "open">("open");
  const [fullPreview, setFullPreview] = useState(false);
  // Alleen om in het voorbeeld de persoonlijke variant te zien; wordt niet opgeslagen.
  const [example, setExample] = useState({ first: "", second: "" });
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ kind: "idle" | "saved" | "error"; message?: string }>({ kind: "idle" });
  // Welke groepsuitnodigingen zijn in deze sessie geopend? Bij Volgende op de stap Blokken wijzen we op de rest.
  const [visited, setVisited] = useState<string[] | null>(null);
  const [showOthers, setShowOthers] = useState(false);

  const snapshot = (slug: string, c: InvitationConfig) => JSON.stringify([slug, c]);
  const savedSnapshot = useRef(snapshot(initialThemeSlug, initialConfig));
  const changed = snapshot(themeSlug, config) !== savedSnapshot.current;
  // Een nieuwe pagina kun je ook zonder wijzigingen opslaan; de waarschuwing bij weggaan hoort alleen bij wijzigingen.
  const dirty = unsaved || changed;

  const baseTheme = useMemo(() => themes.find((t) => t.slug === themeSlug) ?? themes[0], [themes, themeSlug]);
  const theme = useMemo(() => applyPalette(baseTheme, config.palette), [baseTheme, config.palette]);

  /** Kiest een thema met een kleuroptie; een eerder gekozen kleur blijft alleen als het thema die heeft. */
  function chooseTheme(t: InvitationTheme, paletteSlug?: string) {
    setThemeSlug(t.slug);
    setConfig((c) => ({ ...c, palette: validPalette(t, paletteSlug ?? c.palette) }));
    setStatus({ kind: "idle" });
  }
  function toggleCategory(id: string) {
    const opening = openCategory !== id;
    scrollToCategory.current = opening ? id : null;
    setOpenCategory(opening ? id : null);
  }

  // Na het openen: scrol naar de geopende categorie. Doe dit pas na de render, want door het dichtklappen
  // van de vorige categorie schuift de rest van de pagina op en zou je anders bovenaan terechtkomen.
  useEffect(() => {
    const id = scrollToCategory.current;
    if (!id) return;
    scrollToCategory.current = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    categoryRefs.current[id]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [openCategory]);

  function renderThemeCard(t: InvitationTheme) {
    const selected = t.slug === themeSlug;
    const activePalette = selected ? validPalette(t, config.palette) : "standaard";
    return (
      <div
        key={t.slug}
        className={`relative rounded-[1.4rem] border bg-paper p-3 text-left transition ${
          selected ? "border-forest ring-2 ring-forest" : "border-line hover:border-clay/50"
        }`}
      >
        {selected && (
          <span className="absolute top-5 right-5 z-10 grid size-6 place-items-center rounded-full bg-forest text-paper">
            <CheckIcon width={14} height={14} />
          </span>
        )}
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => chooseTheme(t)}
          className="block w-full text-left"
        >
          <ThemeThumb theme={applyPalette(t, activePalette)} />
          <span className="mt-3 block px-1 font-serif text-xl font-medium">{t.title}</span>
          {t.description && <span className="block px-1 pb-1 text-sm text-muted">{t.description}</span>}
        </button>
        <div className="mt-2 flex items-center gap-2 px-1 pb-1" role="group" aria-label={`Kleuren voor ${t.title}`}>
          <span className="mr-1 text-xs text-muted">Kleur</span>
          {t.palettes.map((p) => {
            const active = selected && activePalette === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                aria-pressed={active}
                aria-label={`${p.title} (${t.title})`}
                title={p.title}
                onClick={() => chooseTheme(t, p.slug)}
                className={`grid size-8 place-items-center rounded-full border transition ${
                  active ? "border-forest ring-2 ring-forest ring-offset-2 ring-offset-paper" : "border-line hover:border-clay/60"
                }`}
              >
                <span className="relative block size-5 overflow-hidden rounded-full" style={{ background: p.colors.background }}>
                  <span className="absolute inset-y-0 left-0 w-1/2" style={{ background: p.colors.accent }} />
                  <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: p.colors.buttonBackground }} />
                </span>
              </button>
            );
          })}
          {selected && (
            <span className="ml-auto text-xs text-muted">
              {t.palettes.find((p) => p.slug === activePalette)?.title}
            </span>
          )}
        </div>
      </div>
    );
  }

  const blockMeta = (type: BlockType) =>
    kind === "after_wedding" && type === "story"
      ? { ...BLOCK_META.story, label: "Terugblik", hint: "Een paar woorden over de dag, met een foto" }
      : BLOCK_META[type];

  const activeBlocks = config.blocks.filter((b) => b.enabled);
  const inactiveBlocks = config.blocks.filter((b) => !b.enabled && b.type !== "text" && b.type !== "image");
  const textCount = config.blocks.filter((b) => b.type === "text" && !b.gift).length;
  const hasGift = config.blocks.some((b) => b.type === "text" && b.gift);
  const imageCount = config.blocks.filter((b) => b.type === "image").length;
  // Deze blokken kun je vaker toevoegen; weggooien haalt ze helemaal weg.
  const EXTRA_BLOCKS = [
    { type: "gift", label: "Cadeauwensen toevoegen", hint: GIFT_META.hint, create: () => newGiftBlock(wishUrl ?? ""), show: !hasGift, icon: GIFT_META.icon },
    { type: "text", icon: BLOCK_META.text.icon, label: "Tekstblok toevoegen", hint: "Titel en tekst, met een knop als je wilt", create: newTextBlock, show: textCount < MAX_TEXT_BLOCKS },
    { type: "image", icon: BLOCK_META.image.icon, label: "Afbeelding toevoegen", hint: BLOCK_META.image.hint, create: newImageBlock, show: imageCount < MAX_IMAGE_BLOCKS },
  ] as const;
  const addable = EXTRA_BLOCKS.filter((x) => x.show);

  const TABS: { id: Tab; label: string; badge?: number }[] = [
    { id: "thema", label: "Thema" },
    { id: "animatie", label: "Animatie" },
    { id: "details", label: "Details" },
    { id: "blokken", label: "Blokken", badge: activeBlocks.length },
    { id: "rsvp", label: "RSVP" },
  ];

  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  useEffect(() => {
    if (!fullPreview) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFullPreview(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullPreview]);

  function patch(p: Partial<InvitationConfig>) {
    setConfig((c) => ({ ...c, ...p }));
    setStatus({ kind: "idle" });
  }

  function patchBlock(key: string, p: Record<string, unknown>) {
    setConfig((c) => {
      const next = { ...c, blocks: c.blocks.map((b) => (blockKey(b) === key ? ({ ...b, ...p } as Block) : b)) };
      // Save the Date en After Wedding: namen, datum en plaats uit de hero gelden meteen in het voorbeeld.
      if (kind) {
        for (const f of ["partner1", "partner2", "date", "city"] as const) {
          if (f in p && typeof p[f] === "string") next[f] = p[f] as string;
        }
      }
      return next;
    });
    setStatus({ kind: "idle" });
  }

  /** Voegt een extra blok toe, vlak voor de afsluiting, en klapt het open. */
  function addBlock(block: Block) {
    setConfig((c) => {
      const footerAt = c.blocks.findIndex((b) => b.type === "footer");
      const blocks = [...c.blocks];
      blocks.splice(footerAt < 0 ? blocks.length : footerAt, 0, block);
      return { ...c, blocks };
    });
    setOpenBlock(blockKey(block));
    setStatus({ kind: "idle" });
  }

  function removeBlock(key: string) {
    setConfig((c) => ({ ...c, blocks: c.blocks.filter((b) => blockKey(b) !== key) }));
    setStatus({ kind: "idle" });
  }

  /** Zet het blok met sleutel `key` op de plek van `target`; hero blijft eerst en afsluiting laatst. */
  function moveTo(key: string, target: string) {
    setConfig((c) => {
      if (key === target || FIXED.includes(key) || FIXED.includes(target)) return c;
      const from = c.blocks.findIndex((b) => blockKey(b) === key);
      const to = c.blocks.findIndex((b) => blockKey(b) === target);
      if (from < 0 || to < 0) return c;
      const blocks = [...c.blocks];
      const [item] = blocks.splice(from, 1);
      blocks.splice(to, 0, item);
      return { ...c, blocks };
    });
    setStatus({ kind: "idle" });
  }

  function nudge(key: string, dir: -1 | 1) {
    const movable = activeBlocks.filter((b) => !FIXED.includes(b.type));
    const i = movable.findIndex((b) => blockKey(b) === key);
    const other = movable[i + dir];
    if (other) moveTo(key, blockKey(other));
  }

  /** De allereerste trouwuitnodiging bestaat nog niet in de database. */
  const isFirst = !kind && !invitationId;

  /** Slaat de eerste uitnodiging op; daarna laadt de editor opnieuw op het gevraagde onderdeel. */
  async function createFirst(nextTab: Tab) {
    // Bij succes stuurt de actie door en komt er geen resultaat terug.
    const res = await createInvitation(themeSlug, config, nextTab);
    if (res && !res.ok) setStatus({ kind: "error", message: res.error });
  }

  /** Naar een andere stap. Wie voor het eerst verdergaat, heeft daarmee zijn uitnodiging opgeslagen. */
  function goToTab(next: Tab) {
    setMobileView("edit");
    if (next === tab) return;
    if (isFirst) startTransition(() => createFirst(next));
    else setTab(next);
  }

  /** Met `close` ga je na een geslaagde opslag terug naar het overzicht. */
  function save({ close = false }: { close?: boolean } = {}) {
    if (isFirst) return startTransition(() => createFirst(tab));
    if (close && !dirty) return router.push("/uitnodiging");
    startTransition(async () => {
      const res = kind
        ? await saveExtraInvitation(kind, config.blocks, config.animation)
        : await saveInvitation(invitationId, themeSlug, config);
      if (res.ok) {
        // Na opslaan geldt een groepsuitnodiging als aangepast (de server zet die markering ook).
        const saved = config.customized === false && !kind ? { ...config, customized: true } : config;
        if (saved !== config) setConfig(saved);
        savedSnapshot.current = snapshot(themeSlug, saved);
        setUnsaved(false);
        setStatus({ kind: "saved" });
        if (close) router.push("/uitnodiging");
      } else {
        setStatus({ kind: "error", message: res.error });
      }
    });
  }

  /** Wisselt naar de uitnodiging van een andere groep; wijzigingen worden eerst opgeslagen. */
  function openVariant(id: string) {
    if (id === invitationId) return;
    startTransition(async () => {
      if (dirty) {
        const res = await saveInvitation(invitationId, themeSlug, config);
        if (!res.ok) return setStatus({ kind: "error", message: res.error });
        savedSnapshot.current = snapshot(themeSlug, config);
      }
      router.push(`/uitnodiging/trouwuitnodiging?v=${id}&tab=${tab}`);
    });
  }

  const activeVariant = variants.find((v) => v.id === invitationId);

  // Onthoud (per tabblad) welke groepen zijn bekeken; de editor laadt opnieuw bij het wisselen van groep.
  useEffect(() => {
    let list: string[] = [];
    try {
      const raw = JSON.parse(window.sessionStorage.getItem("uitnodiging-bekeken-groepen") ?? "[]");
      if (Array.isArray(raw)) list = raw.filter((x): x is string => typeof x === "string");
    } catch {}
    if (!list.includes(invitationId)) list = [...list, invitationId];
    try {
      window.sessionStorage.setItem("uitnodiging-bekeken-groepen", JSON.stringify(list));
    } catch {}
    setVisited(list);
  }, [invitationId]);

  const unseenVariants = visited ? variants.filter((v) => v.id !== invitationId && !visited.includes(v.id)) : [];

  useEffect(() => {
    if (!showOthers) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowOthers(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showOthers]);

  // Een andere groep als beginpunt kiezen (bij een groep die nog nooit is aangepast) of de hele uitnodiging overschrijven.
  const [copyDialog, setCopyDialog] = useState<null | "first" | "overwrite">(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const [copying, startCopy] = useTransition();
  const copySources = variants.filter((v) => v.id !== invitationId && v.customized);
  const needsChoice = !kind && !isFirst && config.customized === false && copySources.length > 0;

  useEffect(() => {
    if (tab === "blokken" && needsChoice && !promptDismissed && copyDialog === null) setCopyDialog("first");
  }, [tab, needsChoice, promptDismissed, copyDialog]);

  /** Slaat de huidige inhoud op; vanaf nu geldt de uitnodiging van deze groep als aangepast. */
  async function saveAsCustomized(next: InvitationConfig) {
    const res = await saveInvitation(invitationId, themeSlug, next);
    if (!res.ok) {
      setCopyError(res.error);
      return false;
    }
    const saved = { ...next, customized: true };
    setConfig(saved);
    savedSnapshot.current = snapshot(themeSlug, saved);
    setUnsaved(false);
    setStatus({ kind: "saved" });
    return true;
  }

  const variantSwitcher = kind ? null : (
    <VariantSwitcher
      variants={variants}
      activeId={invitationId}
      onOpen={openVariant}
      onCopyFrom={copySources.length > 0 ? () => { setCopyError(null); setCopyDialog("overwrite"); } : undefined}
    />
  );

  function copyFrom(sourceId: string) {
    const mode = copyDialog;
    startCopy(async () => {
      const res = await getVariantBlocks(sourceId);
      if (!res.ok) return setCopyError(res.error);
      const next = { ...config, blocks: res.blocks, rsvpQuestions: res.rsvpQuestions };
      if (mode === "first") {
        if (!(await saveAsCustomized(next))) return;
      } else {
        // Overschrijven: pas definitief na opslaan.
        setConfig(next);
        setStatus({ kind: "idle" });
      }
      setOpenBlock(null);
      setCopyError(null);
      setCopyDialog(null);
    });
  }

  function startOwn() {
    startCopy(async () => {
      if (await saveAsCustomized(config)) {
        setCopyError(null);
        setCopyDialog(null);
      }
    });
  }

  /** Volgende: bij de stap Blokken eerst wijzen op groepen waarvan je de uitnodiging nog niet hebt bekeken. */
  function next() {
    if (stepNumber === TABS.length) return save({ close: true });
    if (tab === "blokken" && !kind && unseenVariants.length > 0) return setShowOthers(true);
    goToTab(TABS[stepNumber].id);
  }

  const statusText = pending
    ? "Opslaan…"
    : status.kind === "error"
      ? status.message
      : dirty
        ? "Niet-opgeslagen wijzigingen"
        : "Alles is opgeslagen";
  const statusLabel = unsaved && !changed && !pending && status.kind !== "error" ? "Nog niet opgeslagen" : statusText;

  const revealText =
    theme.style === "leaf"
      ? "Gasten gaan door de takken heen en zien dan de uitnodiging."
      : theme.style === "lago"
        ? "Een rustig uitzicht over het meer; na een tik verschijnt de uitnodiging in een rimpel op het water."
      : theme.style === "cheers"
        ? "Beige hartjes schuiven aan de kant en je gaat door een groot hart naar de uitnodiging."
      : theme.style === "landgoed"
        ? "Een tuinpoort in een bloeiende haag zwaait open en je loopt zo de uitnodiging in."
      : theme.style === "reis"
        ? "Een instapkaart scheurt open en onthult de uitnodiging."
      : theme.style === "nature"
        ? "Gescheurde pagina's gaan open en onthullen de uitnodiging."
      : theme.style === "burgundy"
        ? "De kersen vallen en gasten gaan door het golvende venster de uitnodiging in."
      : theme.style === "terra"
        ? "Gasten gaan onder de grote boog door en zien dan de uitnodiging."
      : theme.style === "sunset"
        ? "Twee bogen schuiven opzij en onthullen de uitnodiging."
        : "Deuren in de kleuren van het thema slaan open.";

  /** Terug naar het beginscherm van de uitnodiging, zonder af te spelen. */
  function resetPreview() {
    setReplayKey((k) => k + 1);
    setMobileView("preview");
  }

  // Bij de stap Animatie staat het voorbeeld klaar op het beginscherm, nog te openen. Bij het verlaten van
  // die stap tonen we weer de inhoud. Werkt ook als de editor direct op deze stap laadt.
  const previousTab = useRef(tab);
  useEffect(() => {
    if (tab === "animatie") setReplayKey((k) => k + 1);
    else if (previousTab.current === "animatie") setOpenKey((k) => k + 1);
    previousTab.current = tab;
  }, [tab]);

  /** Staat het voorbeeld al op het beginscherm, dan speelt de animatie af; anders gaan we eerst daarheen. */
  function replay() {
    setMobileView("preview");
    if (viewStage === "closed") setPlayKey((k) => k + 1);
    else setReplayKey((k) => k + 1);
  }

  const showExample = tab === "animatie" && config.animation !== "none";
  // Net als bij een echte persoonlijke link: de naam van de gast, met van de introducé alleen de voornaam.
  const [exampleFirst, exampleSecond] = [example.first.trim(), example.second.trim().split(/\s+/)[0]];
  const exampleGuest =
    showExample && (exampleFirst || exampleSecond)
      ? { firstName: exampleFirst || exampleSecond, plusOne: exampleFirst ? exampleSecond : "" }
      : null;

  /** De namen staan op het beginscherm, dus daar gaat het voorbeeld tijdens het typen naartoe. */
  function changeExample(p: Partial<typeof example>) {
    setExample((e) => ({ ...e, ...p }));
    if (viewStage !== "closed") setReplayKey((k) => k + 1);
  }

  const stepNumber = TABS.findIndex((t) => t.id === tab) + 1;
  const sectionTitle: Record<Tab, { title: string; text: string }> = {
    thema: { title: "Kies je thema", text: "Je teksten en blokken blijven staan als je wisselt." },
    animatie: { title: "Animatie bij openen", text: "Zo begint de uitnodiging voor je gasten." },
    details: { title: "Jullie gegevens", text: "Deze gegevens gebruiken we door de hele uitnodiging heen." },
    blokken: { title: "Blokken", text: "Bepaal welke onderdelen er in de uitnodiging staan en in welke volgorde." },
    rsvp: { title: "RSVP", text: "Kies wat je gasten invullen als ze reageren. Dit geldt voor al je uitnodigingen." },
  };

  return (
    <>
      {/* ---------- Eigen flow-header ---------- */}
      <header className="sticky top-[var(--banner-h,0px)] z-30 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/uitnodiging"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper py-2 pr-4 pl-2.5 text-sm font-medium hover:bg-sage/60"
          >
            <ChevronLeftIcon width={18} height={18} />
            <span className="hidden sm:inline">Overzicht</span>
            <span className="sm:hidden">Terug</span>
          </Link>
          <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-1">
            <Logo className="hidden w-28 text-ink sm:block" />
            <span className="hidden h-5 w-px bg-line sm:block" />
            <h1 className="truncate font-serif text-xl font-medium">
              {pageTitle}
              <span className="hidden sm:inline"> maken</span>
            </h1>
          </div>
          <p
            role="status"
            className={`hidden min-w-0 truncate text-sm md:block ${status.kind === "error" ? "text-[#7a3f2c]" : dirty ? "text-clay" : "text-muted"}`}
          >
            {statusLabel}
          </p>
          <button
            type="button"
            onClick={() => save()}
            disabled={pending || !dirty}
            className="btn-primary w-auto shrink-0 px-6 py-2.5"
          >
            {pending ? "Opslaan…" : "Opslaan"}
          </button>
        </div>
        {status.kind === "error" && <p className="bg-blush/60 px-4 py-2 text-center text-sm text-[#7a3f2c] md:hidden">{status.message}</p>}
      </header>

      <main className="mx-auto w-full max-w-[90rem] px-4 pt-5 pb-12 sm:px-6 lg:px-8">
        {kind ? (
          <div className="space-y-3">
          <p className="rounded-2xl bg-sage/70 px-5 py-3.5 text-sm leading-relaxed text-forest">
            Thema, kleuren, namen, datum en plaats komen uit jullie trouwuitnodiging.{" "}
            <Link href="/uitnodiging/trouwuitnodiging?tab=details" className="font-semibold underline underline-offset-4">
              Aanpassen in de trouwuitnodiging
            </Link>
          </p>
          <div className="rounded-full bg-sage/70 p-1.5">
            <div className="flex gap-1" role="tablist" aria-label={`Onderdelen van de ${pageTitle}`}>
              {[TABS.find((t) => t.id === "blokken")!, TABS.find((t) => t.id === "animatie")!].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => goToTab(t.id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition sm:px-5 ${
                    tab === t.id ? "bg-paper text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                  {t.badge !== undefined && <span className="rounded-full bg-forest px-1.5 text-[0.7rem] leading-5 text-paper sm:text-xs">{t.badge}</span>}
                </button>
              ))}
            </div>
          </div>
          </div>
        ) : (
          <div className="rounded-full bg-sage/70 p-1.5">
            <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Onderdelen van de uitnodiging">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  disabled={isFirst && pending}
                  onClick={(e) => {
                    goToTab(t.id);
                    // Op smalle schermen kan de rij scrollen: zorg dat het gekozen onderdeel zichtbaar blijft.
                    e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
                  }}
                  className={`flex min-w-fit flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-xs font-medium whitespace-nowrap transition min-[400px]:px-3.5 min-[400px]:text-sm sm:gap-2 sm:px-5 ${
                    tab === t.id ? "bg-paper text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                  {t.badge !== undefined && (
                    <span className="rounded-full bg-forest px-1.5 text-[0.7rem] leading-5 text-paper sm:text-xs">{t.badge}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mobiel: wisselen tussen bewerken en voorbeeld */}
        <div className="mt-4 flex rounded-full border border-line bg-paper p-1 text-sm lg:hidden" role="tablist">
          {(["edit", "preview"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={mobileView === v}
              onClick={() => setMobileView(v)}
              className={`flex-1 rounded-full py-2 font-medium transition ${
                mobileView === v ? "bg-forest text-paper" : "text-muted"
              }`}
            >
              {v === "edit" ? "Bewerken" : "Voorbeeld"}
            </button>
          ))}
        </div>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_27rem] 2xl:gap-8">
          {/* ---------- Instellingen ---------- */}
          <div className={`card min-w-0 p-5 sm:p-8 ${mobileView === "preview" ? "hidden lg:block" : ""}`}>
            <div className="flex items-start gap-4">
              {!kind && (
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blush font-serif text-lg font-semibold text-clay">
                  {stepNumber}
                </span>
              )}
              <div>
                <h2 className="font-serif text-3xl leading-tight font-medium">{sectionTitle[tab].title}</h2>
                <p className="mt-1 text-sm text-muted">
                  {kind && tab === "blokken" ? `Bepaal welke onderdelen er op jullie ${pageTitle} staan en in welke volgorde.` : kind ? "Zo begint de pagina voor je gasten." : sectionTitle[tab].text}
                </p>
              </div>
            </div>

            <div className="mt-7">
              {tab === "thema" && (
                <div className="space-y-3">
                  {themeGroups.map((g) => {
                    const open = openCategory === g.id;
                    const hasSelected = g.id === chosenCategory;
                    return (
                      <section
                        key={g.id}
                        ref={(el) => {
                          categoryRefs.current[g.id] = el;
                        }}
                        className="scroll-mt-24 overflow-hidden rounded-2xl border border-line"
                      >
                        <h3>
                          <button
                            type="button"
                            onClick={() => toggleCategory(g.id)}
                            aria-expanded={open}
                            aria-controls={`thema-categorie-${g.id}`}
                            className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-cream/60"
                          >
                            <span className="font-serif text-xl font-medium">{g.title}</span>
                            <span className="text-sm text-muted">
                              {g.themes.length} {g.themes.length === 1 ? "thema" : "thema\u2019s"}
                            </span>
                            {hasSelected && (
                              <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-medium text-forest">
                                Jouw keuze
                              </span>
                            )}
                            <ChevronDownIcon
                              width={16}
                              height={16}
                              className={`ml-auto shrink-0 text-muted transition ${open ? "rotate-180" : ""}`}
                            />
                          </button>
                        </h3>
                        {/* Altijd gerenderd, ook dichtgeklapt: de miniaturen laden hun lettertypen via een
                            <link precedence>, waardoor React de pagina laat wachten (flits) zodra ze voor het
                            eerst verschijnen. Zo gebeurt dat meteen bij het openen van het scherm. */}
                        <div
                          id={`thema-categorie-${g.id}`}
                          inert={!open}
                          aria-hidden={!open}
                          className={`grid gap-4 px-4 sm:grid-cols-2 xl:grid-cols-3 ${
                            open ? "pb-4" : "invisible max-h-0 overflow-hidden"
                          }`}
                        >
                          {g.themes.map(renderThemeCard)}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}

              {tab === "animatie" && (
                <div>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {(
                      [
                        { id: "envelope", title: "Envelop", text: "Gasten tikken om de envelop te openen." },
                        { id: "reveal", title: "Doorkijk", text: revealText },
                        { id: "none", title: "Direct openen", text: "De uitnodiging staat meteen open." },
                      ] as { id: InvitationAnimation; title: string; text: string }[]
                    ).map((o) => {
                      const selected = config.animation === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            patch({ animation: o.id });
                            if (o.id !== "none") resetPreview();
                          }}
                          className={`relative rounded-[1.4rem] border bg-paper p-5 text-left transition ${
                            selected ? "border-forest ring-2 ring-forest" : "border-line hover:border-clay/50"
                          }`}
                        >
                          {selected && (
                            <span className="absolute top-4 right-4 grid size-6 place-items-center rounded-full bg-forest text-paper">
                              <CheckIcon width={14} height={14} />
                            </span>
                          )}
                          <span className="block font-serif text-xl font-medium">{o.title}</span>
                          <span className="mt-1 block text-sm text-muted">{o.text}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={config.animation === "none"}
                    onClick={replay}
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium transition hover:bg-cream disabled:opacity-50"
                  >
                    <RefreshIcon width={16} height={16} /> Animatie afspelen in voorbeeld
                  </button>

                  <section className="mt-8 border-t border-line pt-7" aria-labelledby="namen-bij-animatie">
                    <h3 id="namen-bij-animatie" className="font-serif text-2xl leading-snug font-medium">
                      Welke namen zien je gasten bij de animatie?
                    </h3>
                    {/* Bewust gewone tekst, zonder vlakken: het zijn geen keuzes om op te klikken. */}
                    <dl className="mt-3 space-y-3 text-sm leading-relaxed">
                      <div>
                        <dt className="inline font-semibold">Persoonlijke uitnodiging: </dt>
                        <dd className="inline text-muted">gasten zien hun eigen naam bij de animatie, met die van hun introducé als die bekend is.</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold">Groepsuitnodiging: </dt>
                        <dd className="inline text-muted">gasten zien “Wij gaan trouwen” en jullie namen.</dd>
                      </div>
                    </dl>
                    <p className="mt-4 text-sm text-muted">
                      {config.animation === "none"
                        ? "Bij Direct openen is er geen animatie, dus ook geen beginscherm met namen."
                        : "Vul bij het voorbeeld twee gastnamen in om de persoonlijke variant te bekijken."}
                    </p>
                  </section>
                </div>
              )}

              {tab === "details" && (
                <div className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Naam 1" value={config.partner1} onChange={(v) => patch({ partner1: v })} />
                    <Input label="Naam 2" value={config.partner2} onChange={(v) => patch({ partner2: v })} />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Datum bruiloft" type="date" value={config.date} onChange={(v) => v && patch({ date: v })} />
                    <Input
                      label="Starttijd"
                      hint="Voor het aftellen"
                      type="time"
                      value={config.time}
                      onChange={(v) => v && patch({ time: v })}
                    />
                  </div>
                  <Input label="Plaats" value={config.city} onChange={(v) => patch({ city: v })} />
                </div>
              )}

              {tab === "rsvp" && (
                <div className="space-y-8">
                  {variantSwitcher}
                  {variantSwitcher && activeVariant && (
                    <p className="-mt-4 text-sm text-muted">
                      Deze vragen krijgen alleen gasten uit de groep <strong className="font-medium text-ink">{activeVariant.name}</strong>. Wissel hierboven van groep om de vragen van een andere groep in te stellen.
                    </p>
                  )}
                  <RsvpEditor questions={config.rsvpQuestions ?? []} onChange={(rsvpQuestions) => patch({ rsvpQuestions })} />
                </div>
              )}

              {tab === "blokken" && (
                <div className="space-y-8">
                  {variantSwitcher}
                  {kind === "save_the_date" && (
                    <div className="flex items-start gap-3 rounded-2xl border border-clay/30 bg-blush/40 p-4">
                      <span className="mt-0.5 shrink-0 text-clay" aria-hidden="true">
                        <Sparkle width={18} height={18} />
                      </span>
                      <p className="text-sm leading-relaxed">
                        <strong className="font-medium">Tip: houd de Save the Date een teaser.</strong> We adviseren om er niet te veel in te zetten en niet al alles weg te geven. Namen, datum en locatie zijn genoeg. De rest bewaar je voor de echte uitnodiging. Je kunt wel extra blokken toevoegen als je dat wilt.
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="eyebrow text-clay">Actieve blokken ({activeBlocks.length})</p>
                    <ul className="mt-3 space-y-2.5">
                      {activeBlocks.map((b) => {
                        const key = blockKey(b);
                        const fixed = FIXED.includes(b.type);
                        const open = openBlock === key;
                        const meta = b.type === "text" && b.gift ? GIFT_META : blockMeta(b.type);
                        const removable = b.type === "text" || b.type === "image";
                        const movable = activeBlocks.filter((x) => !FIXED.includes(x.type));
                        const idx = movable.findIndex((x) => blockKey(x) === key);
                        return (
                          <li
                            key={key}
                            onDragOver={(e) => {
                              if (dragging && !fixed) e.preventDefault();
                            }}
                            onDrop={(e) => {
                              // Alleen bij het verslepen van een blok; tekst slepen binnen de velden blijft gewoon werken.
                              if (!dragging) return;
                              e.preventDefault();
                              moveTo(dragging, key);
                              setDragging(null);
                            }}
                            className={`overflow-hidden rounded-2xl border bg-paper transition ${
                              dragging === key ? "border-clay opacity-50" : "border-line"
                            }`}
                          >
                            {/* Alleen de kop is sleepbaar, zodat je in een geopend blok gewoon tekst kunt selecteren. */}
                            <div
                              draggable={!fixed}
                              onDragStart={(e) => {
                                if (fixed) return;
                                e.dataTransfer.setData("text/plain", key);
                                e.dataTransfer.effectAllowed = "move";
                                const card = e.currentTarget.parentElement;
                                if (card) {
                                  const r = card.getBoundingClientRect();
                                  // Het hele blok beweegt mee; bij een geopend blok alleen de kop, dat blijft overzichtelijk.
                                  e.dataTransfer.setDragImage(open ? e.currentTarget : card, e.clientX - r.left, e.clientY - r.top);
                                }
                                setDragging(key);
                              }}
                              onDragEnd={() => setDragging(null)}
                              className="flex items-center gap-2 p-2.5 pr-3 sm:gap-3"
                            >
                              <span
                                className={`grid size-8 shrink-0 place-items-center ${fixed ? "text-line" : "cursor-grab text-muted"}`}
                                aria-hidden="true"
                              >
                                <GripIcon width={18} height={18} />
                              </span>
                              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush text-clay">
                                {meta.icon({ width: 18, height: 18 })}
                              </span>
                              <button
                                type="button"
                                onClick={() => setOpenBlock(open ? null : key)}
                                aria-expanded={open}
                                className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left"
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block font-medium">{meta.label}</span>
                                  <span className="block truncate text-sm text-muted">
                                    {(b.type === "text" ? b.title : b.type === "image" ? b.caption : "") || meta.hint}
                                  </span>
                                </span>
                                <ChevronDownIcon
                                  width={16}
                                  height={16}
                                  className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`}
                                />
                              </button>
                              {!fixed && (
                                <>
                                  <span className="flex shrink-0 flex-col">
                                    <MoveButton dir={-1} disabled={idx <= 0} onClick={() => nudge(key, -1)} />
                                    <MoveButton dir={1} disabled={idx >= movable.length - 1} onClick={() => nudge(key, 1)} />
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (removable) removeBlock(key);
                                      else patchBlock(key, { enabled: false });
                                      if (open) setOpenBlock(null);
                                    }}
                                    aria-label={`${meta.label} verwijderen`}
                                    className="grid size-9 shrink-0 place-items-center rounded-full text-clay hover:bg-blush/60"
                                  >
                                    <TrashIcon width={17} height={17} />
                                  </button>
                                </>
                              )}
                            </div>
                            {open && (
                              <div className="space-y-4 border-t border-line bg-cream/50 p-4 sm:p-5">
                                <BlockFields
                                  block={b}
                                  themeStyle={theme.style}
                                  onChange={(p) => patchBlock(key, p)}
                                  wishUrl={wishUrl}
                                  details={kind ? { partner1: config.partner1, partner2: config.partner2, date: config.date, city: config.city } : undefined}
                                />
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {(inactiveBlocks.length > 0 || addable.length > 0) && (
                    <div>
                      <p className="eyebrow text-clay">Beschikbare blokken</p>
                      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {addable.map((x) => (
                          <li key={x.type} className="min-w-0">
                            <button
                              type="button"
                              onClick={() => addBlock(x.create())}
                              className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-muted/60 bg-cream/40 p-2.5 text-left transition hover:bg-cream"
                            >
                              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage text-forest">
                                {x.icon({ width: 18, height: 18 })}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium">{x.label}</span>
                                <span className="block truncate text-sm text-muted">{x.hint}</span>
                              </span>
                              <PlusIcon width={18} height={18} className="mr-1 shrink-0 text-forest" />
                            </button>
                          </li>
                        ))}
                        {inactiveBlocks.map((b) => {
                          const meta = blockMeta(b.type);
                          const key = blockKey(b);
                          return (
                            <li key={key} className="min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  patchBlock(key, { enabled: true });
                                  setOpenBlock(key);
                                }}
                                className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-muted/60 bg-cream/40 p-2.5 text-left transition hover:bg-cream"
                              >
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage text-forest">
                                  {meta.icon({ width: 18, height: 18 })}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-medium">{meta.label}</span>
                                  <span className="block truncate text-sm text-muted">{meta.hint}</span>
                                </span>
                                <PlusIcon width={18} height={18} className="mr-1 shrink-0 text-forest" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {!kind && (
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
                <button
                  type="button"
                  disabled={stepNumber === 1}
                  onClick={() => goToTab(TABS[stepNumber - 2].id)}
                  className="rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium transition hover:bg-cream disabled:opacity-40"
                >
                  Vorige
                </button>
                {/* Na de laatste stap is er niets meer om heen te gaan: dan sla je op en ga je terug naar het overzicht. */}
                <button
                  type="button"
                  disabled={pending}
                  onClick={next}
                  className="rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-paper transition hover:bg-forest-deep disabled:opacity-40"
                >
                  {stepNumber === TABS.length
                    ? pending
                      ? "Opslaan…"
                      : "Opslaan en afsluiten"
                    : isFirst && pending
                      ? "Opslaan…"
                      : "Volgende"}
                </button>
              </div>
            )}
          </div>

          {/* ---------- Live voorbeeld ---------- */}
          <aside className={`min-w-0 lg:self-stretch ${mobileView === "edit" ? "hidden lg:block" : ""}`}>
            <div className="card overflow-hidden lg:sticky lg:top-[calc(5.25rem_+_var(--banner-h,0px))]">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line py-3 pr-3 pl-5">
                <p className="eyebrow line-clamp-2 min-w-[8.75rem] flex-1 !tracking-[0.14em] text-clay">Live voorbeeld{activeVariant ? ` · ${activeVariant.name}` : ""}</p>
                <div className="ml-auto flex shrink-0 items-center gap-0.5">
                  {(!kind || tab === "animatie") && (
                    <ToolButton label="Animatie opnieuw afspelen" disabled={config.animation === "none"} onClick={replay}>
                      <RefreshIcon width={17} height={17} />
                    </ToolButton>
                  )}
                  <button
                    type="button"
                    onClick={() => setFullPreview(true)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap text-muted transition hover:bg-cream hover:text-ink"
                  >
                    <ExpandIcon width={17} height={17} /> Volledig voorbeeld
                  </button>
                </div>
              </div>
              {showExample && (
                <fieldset className="border-b border-line px-5 py-3">
                  <legend className="sr-only">Voorbeeldgasten voor de persoonlijke uitnodiging</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block min-w-0">
                      <span className="mb-1 block text-xs text-muted">Voorbeeldgast 1</span>
                      <input className="field !py-2 lg:text-sm" value={example.first} maxLength={30} placeholder="Sanne" autoComplete="off" onChange={(e) => changeExample({ first: e.target.value })} />
                    </label>
                    <label className="block min-w-0">
                      <span className="mb-1 block text-xs text-muted">Voorbeeldgast 2</span>
                      <input className="field !py-2 lg:text-sm" value={example.second} maxLength={30} placeholder="Tom" autoComplete="off" onChange={(e) => changeExample({ second: e.target.value })} />
                    </label>
                  </div>
                  <p className="mt-2 text-xs text-muted" role="status">
                    {exampleGuest ? "Persoonlijke uitnodiging." : "Leeg: groepsuitnodiging."} Namen worden niet opgeslagen.
                  </p>
                </fieldset>
              )}
              <PhoneFrame>
                <InvitationView
                  config={config}
                  theme={theme}
                  guest={exampleGuest}
                  startOpen
                  replayKey={replayKey}
                  playKey={playKey}
                  openKey={openKey}
                  onStageChange={setViewStage}
                  focusBlock={tab === "blokken" ? openBlock : null}
                  showEmptyImages
                  className="h-full"
                />
                {tab === "rsvp" && !kind && (
                  <RsvpSheet preview token="" theme={theme} questions={config.rsvpQuestions ?? []} onClose={noop} />
                )}
              </PhoneFrame>
            </div>
          </aside>
        </div>
      </main>

      {copyDialog && activeVariant && (
        <CopyFromGroupDialog
          mode={copyDialog}
          targetName={activeVariant.name}
          sources={copySources}
          busy={copying}
          error={copyError}
          onPick={copyFrom}
          onSkip={copyDialog === "first" ? startOwn : undefined}
          onClose={() => {
            if (copyDialog === "first") setPromptDismissed(true);
            setCopyError(null);
            setCopyDialog(null);
          }}
        />
      )}

      {showOthers && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" onClick={() => setShowOthers(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="andere-groepen-titel"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-paper p-6 shadow-[0_30px_80px_-30px_rgb(31_36_32/0.6)]"
          >
            <h2 id="andere-groepen-titel" className="font-serif text-2xl font-medium">
              Andere groepen nog niet bekeken
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              Elke groep heeft zijn eigen uitnodiging. Je hebt de uitnodiging van {unseenVariants.length === 1 ? "deze groep" : "deze groepen"} nog niet bekeken of aangepast:
            </p>
            <ul className="mt-4 space-y-2">
              {unseenVariants.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      setShowOthers(false);
                      openVariant(v.id);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-cream/60 px-4 py-3 text-left transition hover:border-forest/40 hover:bg-sage/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{v.name}</span>
                      <span className="block text-xs text-muted">
                        {v.guestCount} {v.guestCount === 1 ? "gast" : "gasten"}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-forest">Bekijk en pas aan</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">
              Wisselen kan ook altijd via "Uitnodiging voor" bovenaan de stap Blokken. Je wijzigingen worden eerst opgeslagen.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowOthers(false);
                  goToTab(TABS[stepNumber].id);
                }}
                className="rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium transition hover:bg-cream"
              >
                Toch doorgaan
              </button>
              <button
                type="button"
                onClick={() => setShowOthers(false)}
                className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-forest-deep"
              >
                Terug naar Blokken
              </button>
            </div>
          </div>
        </div>
      )}

      {fullPreview && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Volledig voorbeeld: ${pageTitle}`}
        >
          <button
            type="button"
            onClick={() => setFullPreview(false)}
            aria-label="Voorbeeld sluiten"
            className="absolute top-4 right-4 z-[60] grid size-11 place-items-center rounded-full bg-paper text-ink shadow-lg"
          >
            <XIcon />
          </button>
          <div className="no-scrollbar h-dvh w-full overflow-hidden sm:h-[min(52rem,92dvh)] sm:max-w-[26rem] sm:rounded-[2rem]">
            <InvitationView config={config} theme={theme} guest={exampleGuest} className="h-full" />
          </div>
        </div>
      )}
    </>
  );
}

function ToolButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

// ---------- Formulierdelen ----------

/** Thema's met een extra zin of label onder of boven de namen in de hero (bewerkbaar via het veld `tagline`). */
const HERO_TAGLINES: Partial<Record<string, { label: string; fallback: string }>> = {
  reis: { label: "Tekst onderaan het ticket", fallback: "Instappen voor de liefde" },
  groovy: { label: "Slotregel onderaan de kaart", fallback: "good times to follow" },
  burgundy: { label: "Slotregel onder de gegevens", fallback: "graag tot dan" },
  flowers: { label: "Zin onder de namen", fallback: "Nodigen je uit om hun bruiloft te vieren" },
  aurora: { label: "Zin onder de namen", fallback: "Nodigen jullie uit voor hun bruiloft" },
  sunset: { label: "Tekst onderaan het beginscherm", fallback: "Scroll voor de details" },
};

function Input({
  label,
  value,
  onChange,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between text-sm font-medium">
        {label}
        {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
      </span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="field" />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  format = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  /** Tekstvak met vet en schuin zichtbaar in het vak zelf (opgeslagen als **vet** en *schuin*). */
  format?: boolean;
}) {
  if (format) return <RichEditor label={label} value={value} onChange={onChange} rows={rows} />;
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)} className="field resize-y" />
    </label>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-forest" : "bg-line"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-paper shadow transition ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

function MoveButton({ dir, disabled, onClick }: { dir: -1 | 1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={dir === -1 ? "Omhoog verplaatsen" : "Omlaag verplaatsen"}
      className="grid size-7 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink disabled:opacity-25"
    >
      <ChevronDownIcon width={15} height={15} className={dir === -1 ? "rotate-180" : ""} />
    </button>
  );
}

/** Bijsnijden: tik of sleep op de foto om het belangrijkste punt te kiezen, en zoom eventueel in. De uitnodiging ernaast past direct mee. */
function CropPanel({ url, crop, ratios, onChange }: { url: string; crop: PhotoCrop; ratios: boolean; onChange: (c: PhotoCrop) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  function setPoint(e: React.PointerEvent) {
    const r = frame.current?.getBoundingClientRect();
    if (!r || !r.width || !r.height) return;
    const x = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    const y = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
    onChange({ ...crop, x, y });
  }

  return (
    <div className="mt-3 rounded-2xl border border-line bg-cream/60 p-4">
      <p className="mb-2 text-sm font-medium">Welk deel moet in beeld blijven?</p>
      <div
        ref={frame}
        role="group"
        aria-label="Kies het belangrijkste punt van de foto"
        className="relative mx-auto w-fit max-w-full cursor-crosshair touch-none select-none overflow-hidden rounded-xl"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setPoint(e);
        }}
        onPointerMove={(e) => dragging.current && setPoint(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="" draggable={false} className="block max-h-64 max-w-full" />
        <span
          aria-hidden
          className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgb(0_0_0/0.45)]"
          style={{ left: `${crop.x}%`, top: `${crop.y}%` }}
        />
      </div>
      <p className="mt-2 text-center text-xs text-muted">Tik of sleep op de foto. Dit punt blijft altijd zichtbaar.</p>

      <label className="mt-4 block text-sm font-medium">
        Inzoomen
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={crop.zoom}
          onChange={(e) => onChange({ ...crop, zoom: Number(e.target.value) })}
          className="mt-1 block w-full accent-forest"
        />
      </label>

      {ratios && (
        <div className="mt-4">
          <span className="mb-1.5 block text-sm font-medium">Vorm</span>
          <div className="flex flex-wrap gap-2">
            {CROP_RATIOS.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={crop.ratio === r.value}
                onClick={() => onChange({ ...crop, ratio: r.value })}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  crop.ratio === r.value ? "border-forest bg-forest text-white" : "border-line bg-paper hover:bg-cream"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!isDefaultCrop(crop) && (
        <button
          type="button"
          onClick={() => onChange({ x: 50, y: 50, zoom: 1, ratio: "" })}
          className="mt-4 text-sm font-medium text-forest underline-offset-4 hover:underline"
        >
          Terug naar standaard
        </button>
      )}
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

// ---------- Kleur of zwart-wit ----------

/** Schakelaar onder een foto: in kleur laten staan of door de tool in zwart-wit laten omzetten. */
function PhotoTone({ block, themeStyle, onChange }: { block: { bw?: boolean }; themeStyle?: string; onChange: (p: Record<string, unknown>) => void }) {
  // De knop springt meteen om; het zware werk (het hele voorbeeld opnieuw tekenen) gebeurt daarna als achtergrondtaak.
  const [bw, setBw] = useOptimistic(photoIsBw(block, themeStyle ?? ""));
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">Kleur van de foto</p>
      <div role="radiogroup" aria-label="Kleur van de foto" className="inline-flex rounded-full border border-line p-0.5 text-sm">
        {[
          { id: false, label: "Kleur" },
          { id: true, label: "Zwart-wit" },
        ].map((o) => (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={bw === o.id}
            onClick={() =>
              startTransition(() => {
                setBw(o.id);
                onChange({ bw: o.id });
              })
            }
            className={`rounded-full px-4 py-1.5 transition ${bw === o.id ? "bg-forest text-paper" : "text-muted hover:text-forest"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- Foto uploaden ----------

function PhotoField({
  value,
  onChange,
  label = "Foto",
  hint,
  prefix = "story",
  ratios = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  prefix?: string;
  /** Laat ook de vorm (beeldverhouding) van de foto kiezen; voor losse afbeeldingen. */
  ratios?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const { url: baseUrl, crop } = parsePhoto(value);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Kies een afbeelding (JPG, PNG of WebP).");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setError("Deze foto is te groot (maximaal 30 MB).");
      return;
    }
    setBusy(true);
    try {
      const blob = await preparePhoto(file, "invitation");
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("niet ingelogd");
      const path = `${user.id}/${prefix}-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
      if (uploadError) throw uploadError;
      onChange(supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl);
    } catch (e) {
      console.error("[photo upload]", e);
      setError("Uploaden is niet gelukt. Probeer het opnieuw of kies een andere foto (JPG, PNG of WebP).");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => pick(e.target.files?.[0])}
        tabIndex={-1}
      />
      {value ? (
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={baseUrl} alt="Gekozen foto" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium hover:bg-cream disabled:opacity-50"
            >
              {busy ? "Uploaden…" : "Andere foto"}
            </button>
            <button
              type="button"
              disabled={busy}
              aria-expanded={cropOpen}
              onClick={() => setCropOpen((o) => !o)}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium hover:bg-cream disabled:opacity-50"
            >
              Bijsnijden
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onChange("")}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-clay hover:bg-blush/60 disabled:opacity-50"
            >
              <TrashIcon width={16} height={16} /> Verwijderen
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-paper px-4 py-6 text-sm font-medium text-muted transition hover:bg-cream hover:text-ink disabled:opacity-60"
        >
          <PlusIcon width={16} height={16} /> {busy ? "Uploaden…" : "Foto uploaden"}
        </button>
      )}
      {value && cropOpen && <CropPanel url={baseUrl} crop={crop} ratios={ratios} onChange={(c) => onChange(buildPhoto(baseUrl, c))} />}
      <p className="mt-2 text-xs text-muted">
        {hint ?? 'Verschijnt in het blok "Ons verhaal". Vergeet niet op te slaan; een foto in liggend of staand formaat past zich aan.'}
      </p>
      {error && (
        <p role="alert" className="mt-2 text-xs text-clay">
          {error}
        </p>
      )}
    </div>
  );
}

// ---------- Velden per blok ----------

function BlockFields({
  block,
  onChange,
  themeStyle,
  details,
  wishUrl,
}: {
  block: Block;
  onChange: (p: Record<string, unknown>) => void;
  themeStyle?: string;
  /** Alleen bij Save the Date en After Wedding: de namen, datum en plaats die hier te wijzigen zijn. */
  details?: { partner1: string; partner2: string; date: string; city: string };
  /** De link naar de wensenlijst; null = er is er nog geen, undefined = nog aan het laden. */
  wishUrl?: string | null;
}) {
  switch (block.type) {
    case "hero": {
      const tag = themeStyle ? HERO_TAGLINES[themeStyle] : undefined;
      return (
        <>
          <Input label={details ? "Titel" : "Kleine tekst boven de namen"} value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
          {details && (
            <>
              <Row>
                <Input label="Naam 1" value={details.partner1} onChange={(v) => onChange({ partner1: v })} />
                <Input label="Naam 2" value={details.partner2} onChange={(v) => onChange({ partner2: v })} />
              </Row>
              <Row>
                <Input label="Datum" type="date" value={details.date} onChange={(v) => v && onChange({ date: v })} />
                <Input label="Locatie" value={details.city} onChange={(v) => onChange({ city: v })} />
              </Row>
              <p className="text-xs text-muted">Wijzigingen hier gelden alleen voor deze pagina. Jullie trouwuitnodiging blijft zoals hij is.</p>
            </>
          )}
          {themeStyle === "reis" && (
            <>
              <Input label="Kleine titel bovenaan het ticket" value={block.label ?? ""} hint="Leeg laten voor de standaardtekst: Huwelijksticket." onChange={(v) => onChange({ label: v })} />
              <Input label="Tekst achter Klasse" value={block.detail ?? ""} hint="Leeg laten voor de standaardtekst: Eerste klas." onChange={(v) => onChange({ detail: v })} />
            </>
          )}
          {tag && (
            <Input label={tag.label} value={block.tagline ?? ""} hint={`Leeg laten voor de standaardtekst: ${tag.fallback}.`} onChange={(v) => onChange({ tagline: v })} />
          )}
          {themeStyle === "stijlvol" && (
            <PhotoField
              label="Foto"
              prefix="hero"
              value={resolvePhoto(block.photo, HERO_PLACEHOLDER)}
              onChange={(url) => onChange({ photo: storePhoto(url) })}
              hint="Komt in een pilvormig kader boven de namen. Een staande foto werkt het mooist. Vergeet niet op te slaan."
            />
          )}
          {themeStyle === "cheers" && (
            <PhotoField
              label="Foto"
              prefix="hero"
              value={resolvePhoto(block.photo, HERO_PLACEHOLDER)}
              onChange={(url) => onChange({ photo: storePhoto(url) })}
              hint="Komt in het golvende kader, met de namen over de onderrand. Een staande foto werkt het mooist. Vergeet niet op te slaan."
            />
          )}
          {(themeStyle === "stijlvol" || themeStyle === "zwartwit" || themeStyle === "lago" || themeStyle === "cheers") && <PhotoTone block={block} themeStyle={themeStyle} onChange={onChange} />}
          {themeStyle === "zwartwit" && (
            <PhotoField
              label="Foto"
              prefix="hero"
              value={resolvePhoto(block.photo, HERO_PLACEHOLDER)}
              onChange={(url) => onChange({ photo: storePhoto(url) })}
              hint="Met de namen in handschrift over de bovenrand. Een bijna vierkante foto werkt het mooist. Vergeet niet op te slaan."
            />
          )}
          {themeStyle === "lago" && (
            <PhotoField
              label="Achtergrondfoto"
              prefix="hero"
              value={resolvePhoto(block.photo, HERO_PLACEHOLDER)}
              onChange={(url) => onChange({ photo: storePhoto(url) })}
              hint="Komt als achtergrond achter de namen, met een groene laag eroverheen zodat de tekst leesbaar blijft. Een liggende of staande foto past zich aan. Vergeet niet op te slaan."
            />
          )}
        </>
      );
    }

    case "countdown":
      return (
        <>
          <Input label="Kleine tekst" value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
          <Input label="Titel" value={block.title} onChange={(v) => onChange({ title: v })} />
        </>
      );

    case "story":
      return (
        <>
          <Row>
            <Input label="Kleine tekst" value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
            <Input label="Titel" value={block.title} onChange={(v) => onChange({ title: v })} />
          </Row>
          <TextArea format label="Jullie verhaal" value={block.text} onChange={(v) => onChange({ text: v })} />
          <PhotoField value={resolvePhoto(block.photo, STORY_PLACEHOLDER)} onChange={(url) => onChange({ photo: storePhoto(url) })} />
          <PhotoTone block={block} themeStyle={themeStyle} onChange={onChange} />
        </>
      );

    case "text":
      if (block.gift) {
        return (
          <>
            <Input label="Titel" value={block.title} onChange={(v) => onChange({ title: v })} />
            <TextArea format label="Beschrijving" value={block.text} onChange={(v) => onChange({ text: v })} rows={5} />
            <Input
              label="Tekst op de knop"
              hint='Leeg = "Bekijk meer"'
              value={block.buttonLabel ?? ""}
              onChange={(v) => onChange({ buttonLabel: v.slice(0, 40) })}
            />
            {wishUrl === null ? (
              <p role="alert" className="text-sm text-clay">
                Je hebt nog geen wensenlijst, dus gasten zien nog geen knop. <Link href="/wensenlijst" target="_blank" className="underline underline-offset-2">Maak eerst je wensenlijst</Link> en sla daarna deze uitnodiging nog een keer op.
              </p>
            ) : (
              <p className="text-xs text-muted">De knop gaat automatisch naar jullie wensenlijst. Je hoeft hier geen link in te vullen.</p>
            )}
          </>
        );
      }
      return (
        <>
          <Input label="Titel" value={block.title} onChange={(v) => onChange({ title: v })} />
          <TextArea format label="Beschrijving" value={block.text} onChange={(v) => onChange({ text: v })} rows={5} />
          <fieldset className="space-y-4 rounded-2xl border border-line bg-paper p-4">
            <legend className="px-1 text-sm font-medium">Knop naar een andere pagina</legend>
            <Row>
              <Input
                label="Link"
                hint="Optioneel"
                type="url"
                value={block.buttonUrl ?? ""}
                onChange={(v) => onChange({ buttonUrl: v })}
              />
              <Input
                label="Tekst op de knop"
                hint={`Leeg = "${DEFAULT_CTA_LABEL}"`}
                value={block.buttonLabel ?? ""}
                onChange={(v) => onChange({ buttonLabel: v.slice(0, 40) })}
              />
            </Row>
            <p className="text-xs text-muted">
              Bijvoorbeeld jullie cadeaulijst, een hotel in de buurt of een fotoalbum. Plak het adres van de pagina bij Link;
              zonder link komt er geen knop.
            </p>
            {block.buttonUrl?.trim() && !normalizeLinkUrl(block.buttonUrl) && (
              <p role="alert" className="text-xs text-clay">
                Dit is geen geldig webadres, daarom staat er geen knop. Gebruik bijvoorbeeld https://www.voorbeeld.nl
              </p>
            )}
          </fieldset>
        </>
      );

    case "image":
      return (
        <>
          <PhotoField
            ratios
            label="Afbeelding"
            prefix="image"
            value={block.photo}
            onChange={(url) => onChange({ photo: url })}
            hint="Standaard wordt de hele afbeelding getoond. Via Bijsnijden kies je een andere vorm en welk deel in beeld blijft. Zonder afbeelding zien gasten dit blok niet. Vergeet niet op te slaan."
          />
          <PhotoTone block={block} themeStyle={themeStyle} onChange={onChange} />
          <Input label="Bijschrift" hint="Optioneel" value={block.caption} onChange={(v) => onChange({ caption: v.slice(0, 200) })} />
        </>
      );

    case "program": {
      const setItem = (i: number, p: Partial<ProgramItem>) =>
        onChange({ items: block.items.map((it, idx) => (idx === i ? { ...it, ...p } : it)) });
      const moveItem = (i: number, dir: -1 | 1) => {
        const j = i + dir;
        if (j < 0 || j >= block.items.length) return;
        const items = [...block.items];
        [items[i], items[j]] = [items[j], items[i]];
        onChange({ items });
      };
      return (
        <>
          <Row>
            <Input label="Kleine tekst" value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
            <Input label="Titel" value={block.title} onChange={(v) => onChange({ title: v })} />
          </Row>
          <div className="space-y-3">
            {block.items.map((it, i) => (
              <div key={i} className="flex overflow-hidden rounded-2xl border border-line bg-paper">
                {/* Volgorde: een eigen strook langs de rand van het onderdeel, los van de invulvelden */}
                <div className="flex w-12 shrink-0 flex-col items-center justify-center gap-1 border-r border-line bg-cream/60 py-2" role="group" aria-label={`Volgorde van onderdeel ${i + 1}`}>
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => moveItem(i, -1)}
                    aria-label="Onderdeel omhoog verplaatsen"
                    title="Omhoog"
                    className="grid size-9 place-items-center rounded-full border border-line bg-paper text-ink transition hover:border-forest/40 hover:bg-sage/60 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-paper"
                  >
                    <ChevronDownIcon width={18} height={18} className="rotate-180" />
                  </button>
                  <span className="text-xs font-medium text-muted" aria-hidden="true">
                    {i + 1}
                  </span>
                  <button
                    type="button"
                    disabled={i === block.items.length - 1}
                    onClick={() => moveItem(i, 1)}
                    aria-label="Onderdeel omlaag verplaatsen"
                    title="Omlaag"
                    className="grid size-9 place-items-center rounded-full border border-line bg-paper text-ink transition hover:border-forest/40 hover:bg-sage/60 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-paper"
                  >
                    <ChevronDownIcon width={18} height={18} />
                  </button>
                </div>
                <div className="min-w-0 flex-1 p-3">
                  <div className="grid grid-cols-[8rem_1fr] gap-3">
                    <Input label="Tijd" type="time" value={it.time} onChange={(v) => setItem(i, { time: v })} />
                    <Input label="Onderdeel" value={it.title} onChange={(v) => setItem(i, { title: v })} />
                  </div>
                  <div className="mt-3 flex items-end gap-3">
                    <div className="min-w-0 flex-1">
                      <Input label="Toelichting" value={it.subtitle} onChange={(v) => setItem(i, { subtitle: v })} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onChange({ items: block.items.filter((_, idx) => idx !== i) })}
                      aria-label="Onderdeel verwijderen"
                      className="grid size-11 shrink-0 place-items-center rounded-full text-clay hover:bg-blush/60"
                    >
                      <TrashIcon width={18} height={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {block.items.length < 20 && (
            <button
              type="button"
              onClick={() => onChange({ items: [...block.items, { time: "", title: "", subtitle: "" }] })}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium hover:bg-cream"
            >
              <PlusIcon width={16} height={16} /> Onderdeel toevoegen
            </button>
          )}
        </>
      );
    }

    case "location":
      return (
        <>
          <Row>
            <Input label="Kleine tekst" value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
            <Input label="Naam van de locatie" value={block.title} onChange={(v) => onChange({ title: v })} />
          </Row>
          <TextArea
            label="Adres en route-uitleg"
            value={block.address}
            onChange={(v) => onChange({ address: v })}
          />
          <PhotoField
            label="Foto van de locatie"
            prefix="locatie"
            value={resolvePhoto(block.photo, LOCATION_PLACEHOLDER)}
            onChange={(url) => onChange({ photo: storePhoto(url) })}
            hint="Dit is een voorbeeldfoto. Verwijder hem als je geen foto bij de locatie wilt. Vergeet niet op te slaan."
          />
          <PhotoTone block={block} themeStyle={themeStyle} onChange={onChange} />
          <Input label="Tekst op de routeknop" value={block.routeLabel ?? ""} hint="Leeg laten voor de standaardtekst: Bekijk route." onChange={(v) => onChange({ routeLabel: v })} />
          <div>
            <Input
              label="Google Maps-link"
              type="url"
              hint="Optioneel"
              value={block.mapsUrl ?? ""}
              onChange={(v) => onChange({ mapsUrl: v })}
            />
            <p className="mt-2 text-xs text-muted">
              Open de locatie in Google Maps, kies Delen en plak de link hier. Een gast die op &ldquo;Bekijk route&rdquo;
              tikt, gaat dan direct naar die plek in Google Maps. Laat je dit leeg, dan zoekt de knop op de naam van de
              locatie en de plaats.
            </p>
            {block.mapsUrl && !normalizeMapsUrl(block.mapsUrl) && (
              <p role="alert" className="mt-2 text-xs text-clay">
                Dit lijkt geen Google Maps-link. Gebruik een link die begint met google.com/maps of maps.app.goo.gl.
              </p>
            )}
          </div>
        </>
      );

    case "dresscode":
      return (
        <>
          <Row>
            <Input label="Kleine tekst" value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
            <Input label="Dresscode" value={block.title} onChange={(v) => onChange({ title: v })} />
          </Row>
          <TextArea format label="Toelichting" value={block.text} onChange={(v) => onChange({ text: v })} rows={3} />
          <div>
            <p className="mb-2 text-sm font-medium">Kleurenpalet</p>
            <div className="flex flex-wrap items-center gap-3">
              {block.colors.map((c, i) => (
                <span key={i} className="relative">
                  <input
                    type="color"
                    value={c}
                    onChange={(e) => onChange({ colors: block.colors.map((x, idx) => (idx === i ? e.target.value : x)) })}
                    aria-label={`Kleur ${i + 1}`}
                    className="size-10 cursor-pointer rounded-full border border-line bg-transparent p-0.5"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ colors: block.colors.filter((_, idx) => idx !== i) })}
                    aria-label={`Kleur ${i + 1} verwijderen`}
                    className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-ink text-paper"
                  >
                    <XIcon width={10} height={10} />
                  </button>
                </span>
              ))}
              {block.colors.length < 8 && (
                <button
                  type="button"
                  onClick={() => onChange({ colors: [...block.colors, "#c9b9a3"] })}
                  aria-label="Kleur toevoegen"
                  className="grid size-10 place-items-center rounded-full border border-dashed border-muted text-muted hover:bg-cream"
                >
                  <PlusIcon width={16} height={16} />
                </button>
              )}
            </div>
          </div>
        </>
      );

    case "rsvp":
      return (
        <>
          <Row>
            <Input label="Kleine tekst" value={block.eyebrow} onChange={(v) => onChange({ eyebrow: v })} />
            <Input label="Titel" value={block.title} onChange={(v) => onChange({ title: v })} />
          </Row>
          <TextArea format label="Tekst" value={block.text} onChange={(v) => onChange({ text: v })} rows={3} />
          <Input label="Tekst op de knop" value={block.buttonLabel} onChange={(v) => onChange({ buttonLabel: v })} />
        </>
      );

    case "footer":
      return (
        <Row>
          <Input label="Groet" hint="Gevolgd door jullie namen" value={block.closing} onChange={(v) => onChange({ closing: v })} />
          <Input
            label="E-mailadres voor vragen"
            hint="Optioneel"
            type="email"
            value={block.contactEmail}
            onChange={(v) => onChange({ contactEmail: v })}
          />
          <Input label="Tekst voor het e-mailadres" hint="Leeg laten voor: Vragen? mail naar" value={block.contactLabel ?? ""} onChange={(v) => onChange({ contactLabel: v })} />
        </Row>
      );
  }
}
