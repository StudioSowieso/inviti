"use client";

import Link from "next/link";
import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { CheckIcon, ChevronDownIcon, CopyIcon, ExternalIcon, GiftIcon, LockIcon, PenIcon, PlusIcon, RefreshIcon, TrashIcon, XIcon } from "@/components/icons";
import { WishlistView } from "@/components/invitation/wishlist";
import { UpgradeTrigger } from "@/components/trial-banner";
import { PHOTO_BUCKET } from "@/lib/invitation/defaults";
import type { InvitationTheme } from "@/lib/invitation/types";
import { preparePhoto } from "@/lib/prepare-photo";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, MAX_DESCRIPTION, MAX_INTRO, MAX_NAME, MAX_TITLE, MAX_WISH_ITEMS, priceInput, type WishItem } from "@/lib/wishlist";
import { buildWishlistConfig } from "@/lib/wishlist-config";
import { deleteWishItem, discardWishImage, fetchProduct, moveWishItem, releaseWishItem, saveWishItem, saveWishlistText } from "./actions";

const SMALL = "inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium transition hover:bg-sage/60 disabled:opacity-50";
const ICON = "grid size-9 shrink-0 place-items-center rounded-full border border-line bg-paper transition hover:bg-sage/60 disabled:opacity-30";

// Na een nieuwe versie van de site kent de server de opslagactie van een nog openstaande pagina niet meer.
// Dan bewaren we de invoer even in de browser, laden de pagina opnieuw en zetten alles terug.
const KEPT = "wishlist-kept";

type ItemFields = { url: string; name: string; description: string; price: string; imageUrl: string };
type ItemDraft = { id?: string; form: ItemFields; added: string[] };
type Kept = { item?: ItemDraft; text?: Text };

/** true: de pagina wordt opnieuw geladen, verder niets meer doen. */
function reloadIfOutdated(error: unknown, kept: Kept) {
  if (!unstable_isUnrecognizedActionError(error)) return false;
  try {
    sessionStorage.setItem(KEPT, JSON.stringify(kept));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

export function WishlistManager({
  userId,
  url,
  hasPaid,
  hasInvitation,
  title,
  intro,
  mainConfig,
  theme,
  items,
}: {
  userId: string;
  url: string;
  hasPaid: boolean;
  hasInvitation: boolean;
  title: string;
  intro: string;
  mainConfig: unknown;
  theme: InvitationTheme;
  items: WishItem[];
}) {
  const [draft, setDraft] = useState({ title, intro });
  // null = geen formulier open, "new" = nieuw cadeau, anders het id dat wordt bewerkt.
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [restored, setRestored] = useState<ItemDraft | null>(null);
  const [renewed, setRenewed] = useState(false);
  useEffect(() => {
    let kept: Kept;
    try {
      const raw = sessionStorage.getItem(KEPT);
      if (!raw) return;
      sessionStorage.removeItem(KEPT);
      kept = JSON.parse(raw) as Kept;
    } catch {
      return;
    }
    if (kept.text) setDraft(kept.text);
    if (kept.item) {
      const id = items.some((i) => i.id === kept.item?.id) ? kept.item.id : undefined;
      setRestored({ ...kept.item, id });
      setEditing(id ?? "new");
    }
    setRenewed(true);
    // Alleen bij het openen van de pagina.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function closeForm() {
    setEditing(null);
    setRestored(null);
    setRenewed(false);
  }
  const config = useMemo(() => buildWishlistConfig(mainConfig, draft.title.trim() || title, draft.intro), [mainConfig, draft, title]);

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    start(async () => {
      const r = await action().catch((e) => (reloadIfOutdated(e, {}) ? null : { ok: false, error: "Er ging iets mis. Probeer het opnieuw." }));
      if (r && !r.ok) setError(r.error ?? "Er ging iets mis.");
    });
  }

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-6">
        {hasInvitation ? <SharePanel url={url} hasPaid={hasPaid} /> : <ShareNeedsInvitation />}

        <section className="space-y-4" aria-labelledby="cadeaus">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="cadeaus" className="font-serif text-2xl font-medium">
              Cadeaus <span className="text-base text-muted">({items.length})</span>
            </h2>
            {editing !== "new" && items.length < MAX_WISH_ITEMS && (
              <button type="button" onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-forest-deep">
                <PlusIcon width={16} height={16} /> Cadeau toevoegen
              </button>
            )}
          </div>

          <p className="text-sm text-muted">
            Gasten kunnen een cadeau afvinken, zodat niemand het dubbel koopt. Jullie zien dat het is afgevinkt, niet door wie.
            {items.some((i) => i.claimId) && ` Afgevinkt: ${items.filter((i) => i.claimId).length} van ${items.length}.`}
          </p>

          {renewed && (
            <p role="status" className="rounded-xl bg-sage px-4 py-3 text-sm text-forest">
              Er stond een nieuwe versie online, daarom is de pagina vernieuwd. Wat je had ingevuld is bewaard: klik nog een keer op de knop.
            </p>
          )}

          {editing === "new" && <ItemEditor userId={userId} restored={restored} onClose={closeForm} />}

          {error && (
            <p role="alert" className="text-sm text-clay">
              {error}
            </p>
          )}

          {items.length === 0 && editing !== "new" && (
            <div className="card flex flex-col items-center border-dashed px-6 py-10 text-center">
              <GiftIcon width={26} height={26} className="text-clay" />
              <p className="mt-3 font-serif text-xl">Nog geen cadeaus</p>
              <p className="mt-1 max-w-sm text-sm text-muted">Plak een link naar een artikel en haal de gegevens op, of vul alles zelf in.</p>
            </div>
          )}

          <ul className="space-y-3">
            {items.map((item, index) =>
              editing === item.id ? (
                <li key={item.id}>
                  <ItemEditor userId={userId} item={item} restored={restored?.id === item.id ? restored : null} onClose={closeForm} />
                </li>
              ) : (
                <li key={item.id} className="card flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" className="size-20 shrink-0 rounded-xl border border-line bg-white object-contain" />
                  ) : (
                    <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-cream text-muted">
                      <GiftIcon width={22} height={22} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium break-words">{item.name}</p>
                    {item.priceCents !== null && <p className="text-sm text-forest tabular-nums">{formatPrice(item.priceCents)}</p>}
                    {item.claimId && (
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-0.5 text-xs font-medium text-forest">
                          <CheckIcon width={12} height={12} /> Afgevinkt
                        </span>
                        <button
                          type="button"
                          className="text-xs text-muted underline underline-offset-4 hover:text-ink disabled:opacity-50"
                          disabled={pending}
                          onClick={() =>
                            window.confirm(`"${item.name}" weer vrijgeven? Degene die het afvinkte krijgt daar geen bericht van, dus het kan dan dubbel gekocht worden.`) &&
                            run(() => releaseWishItem(item.id))
                          }
                        >
                          Weer vrijgeven
                        </button>
                      </p>
                    )}
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 text-xs text-muted hover:text-ink">
                        <span className="truncate">{new URL(item.url).hostname.replace(/^www\./, "")}</span>
                        <ExternalIcon width={12} height={12} className="shrink-0" />
                      </a>
                    )}
                  </div>
                  <div className="flex w-full justify-end gap-1.5 sm:w-auto">
                    <button type="button" className={ICON} disabled={pending || index === 0} onClick={() => run(() => moveWishItem(item.id, -1))} aria-label={`${item.name} omhoog`}>
                      <ChevronDownIcon width={16} height={16} className="rotate-180" />
                    </button>
                    <button type="button" className={ICON} disabled={pending || index === items.length - 1} onClick={() => run(() => moveWishItem(item.id, 1))} aria-label={`${item.name} omlaag`}>
                      <ChevronDownIcon width={16} height={16} />
                    </button>
                    <button type="button" className={ICON} disabled={pending} onClick={() => setEditing(item.id)} aria-label={`${item.name} bewerken`}>
                      <PenIcon width={16} height={16} />
                    </button>
                    <button
                      type="button"
                      className={`${ICON} text-clay`}
                      disabled={pending}
                      onClick={() => window.confirm(`"${item.name}" van de wensenlijst verwijderen?${item.claimId ? " Een gast heeft dit cadeau al afgevinkt." : ""}`) && run(() => deleteWishItem(item.id))}
                      aria-label={`${item.name} verwijderen`}
                    >
                      <TrashIcon width={16} height={16} />
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
        </section>

        <TextPanel draft={draft} onChange={setDraft} saved={{ title, intro }} />
      </div>

      <aside className="xl:sticky xl:top-[calc(1rem_+_var(--banner-h,0px))]" aria-label="Voorbeeld van de wensenlijst">
        <p className="eyebrow mb-3 text-center text-clay">Zo zien gasten het</p>
        {!hasInvitation && (
          <p className="mx-auto mb-3 max-w-[22rem] rounded-xl bg-sage px-4 py-3 text-center text-sm text-forest">
            Dit is een standaardthema. Het wordt aangepast aan het thema dat jullie kiezen bij Trouwuitnodiging.
          </p>
        )}
        <div className={`mx-auto h-[40rem] ${hasInvitation ? "max-h-[calc(100dvh_-_6rem)]" : "max-h-[calc(100dvh_-_12rem)]"} w-full max-w-[22rem] overflow-hidden rounded-[2.25rem] border-[7px] border-ink/90 shadow-[0_24px_60px_-24px_rgb(31_36_32/0.5)]`}>
          <WishlistView config={config} theme={theme} items={items} className="h-full" />
        </div>
        <p className="mx-auto mt-3 max-w-[22rem] text-center text-xs text-muted">{hasInvitation ? "Thema, kleuren, namen en datum komen uit jullie trouwuitnodiging." : "Ook kleuren, namen en datum komen straks uit jullie trouwuitnodiging."}
        </p>
      </aside>
    </div>
  );
}

// ---------- Delen ----------

function SharePanel({ url, hasPaid }: { url: string; hasPaid: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Kopieer de link:", url);
    }
  }
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-serif text-2xl font-medium">Delen met gasten</h2>
      {hasPaid ? (
        <>
          <p className="mt-1 text-sm text-muted">Iedereen met deze link kan jullie wensenlijst bekijken, zonder account.</p>
          <p className="mt-4 rounded-xl bg-cream px-4 py-3 text-sm break-all">{url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className={SMALL}>
              {copied ? <CheckIcon width={15} height={15} /> : <CopyIcon width={15} height={15} />} {copied ? "Gekopieerd" : "Link kopiëren"}
            </button>
            <a className={SMALL} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Dit is onze wensenlijst voor de bruiloft: ${url}`)}`}>
              Delen via WhatsApp
            </a>
            <a className={SMALL} href={`mailto:?subject=${encodeURIComponent("Onze wensenlijst")}&body=${encodeURIComponent(`Dit is onze wensenlijst voor de bruiloft:\n${url}`)}`}>
              Delen via e-mail
            </a>
            <a className={SMALL} target="_blank" rel="noopener noreferrer" href={url}>
              <ExternalIcon width={15} height={15} /> Bekijken
            </a>
          </div>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">Samenstellen kan alvast. De eigen link om te delen komt vrij na aankoop, net als bij jullie uitnodiging.</p>
          <UpgradeTrigger title="Beschikbaar na aankoop" className={`${SMALL} mt-4 cursor-pointer`}>
            <LockIcon width={15} height={15} /> Delen na aankoop
          </UpgradeTrigger>
        </>
      )}
    </section>
  );
}

/** Zonder trouwuitnodiging is er nog geen thema voor de gastpagina; dat leggen we uit zodra ze willen delen. */
function ShareNeedsInvitation() {
  const [asked, setAsked] = useState(false);
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-serif text-2xl font-medium">Delen met gasten</h2>
      <p className="mt-1 text-sm text-muted">Samenstellen kan alvast.</p>
      {asked ? (
        <div role="alert" className="mt-4 rounded-xl bg-cream px-4 py-4">
          <p className="font-medium">Maak eerst jullie trouwuitnodiging</p>
          <p className="mt-1 text-sm text-muted">De wensenlijst krijgt hetzelfde thema als de trouwuitnodiging. Zodra die er is, kunnen jullie de lijst delen.</p>
          <Link href="/uitnodiging/trouwuitnodiging" className="btn-primary mt-4 inline-block">
            Trouwuitnodiging maken →
          </Link>
        </div>
      ) : (
        <button type="button" onClick={() => setAsked(true)} className={`${SMALL} mt-4 cursor-pointer`}>
          <ExternalIcon width={15} height={15} /> Wensenlijst delen
        </button>
      )}
    </section>
  );
}

// ---------- Titel en inleiding ----------

type Text = { title: string; intro: string };

function TextPanel({ draft, onChange, saved }: { draft: Text; onChange: (t: Text) => void; saved: Text }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const dirty = draft.title !== saved.title || draft.intro !== saved.intro;
  return (
    <form
      className="card space-y-4 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const r = await saveWishlistText(draft.title, draft.intro).catch((e) =>
            reloadIfOutdated(e, { text: draft }) ? null : { ok: false as const, error: "Opslaan is niet gelukt." },
          );
          if (!r) return;
          if (!r.ok) setError(r.error);
          else onChange({ title: draft.title.trim(), intro: draft.intro.trim() });
        });
      }}
    >
      <h2 className="font-serif text-2xl font-medium">Titel en inleiding</h2>
      <Field label="Titel">
        <input className="field" value={draft.title} maxLength={MAX_TITLE} required onChange={(e) => onChange({ ...draft, title: e.target.value })} />
      </Field>
      <Field label="Inleiding">
        <textarea className="field min-h-24" value={draft.intro} maxLength={MAX_INTRO} onChange={(e) => onChange({ ...draft, intro: e.target.value })} />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      )}
      <button type="submit" className={SMALL} disabled={pending || !dirty}>
        {pending ? "Opslaan…" : dirty ? "Tekst opslaan" : "Opgeslagen"}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

// ---------- Cadeau toevoegen of bewerken ----------

function ItemEditor({ userId, item, restored, onClose }: { userId: string; item?: WishItem; restored: ItemDraft | null; onClose: () => void }) {
  const [form, setForm] = useState<ItemFields>(
    () =>
      restored?.form ?? {
        url: item?.url ?? "",
        name: item?.name ?? "",
        description: item?.description ?? "",
        price: priceInput(item?.priceCents ?? null),
        imageUrl: item?.imageUrl ?? "",
      },
  );
  const [busy, setBusy] = useState<"fetch" | "upload" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  // Foto's die in dit formulier zijn toegevoegd; wat niet wordt opgeslagen, ruimen we op.
  const added = useRef<string[]>(restored?.added ?? []);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  function cleanup(keep = "") {
    added.current.filter((u) => u !== keep).forEach((u) => void discardWishImage(u).catch(() => {}));
    added.current = [];
  }

  const keep = (): Kept => ({ item: { id: item?.id, form, added: added.current } });

  async function lookUp() {
    if (!form.url.trim() || busy) return;
    setBusy("fetch");
    setError(null);
    setNotes([]);
    const r = await fetchProduct(form.url).catch((e) =>
      reloadIfOutdated(e, keep()) ? null : { ok: false as const, error: "Ophalen is niet gelukt. Vul de gegevens zelf in." },
    );
    if (!r) return;
    setBusy(null);
    if (!r.ok) return setError(r.error);
    if (r.imageUrl) added.current.push(r.imageUrl);
    setForm((f) => ({
      ...f,
      name: r.name || f.name,
      description: r.description || f.description,
      price: r.price === null ? f.price : priceInput(r.price),
      imageUrl: r.imageUrl || f.imageUrl,
    }));
    setNotes(r.notes);
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) return setError("Kies een afbeelding (JPG, PNG of WebP).");
    if (file.size > 30 * 1024 * 1024) return setError("Deze foto is te groot (maximaal 30 MB).");
    setBusy("upload");
    try {
      const blob = await preparePhoto(file, "wish");
      const supabase = createClient();
      const path = `${userId}/wens-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
      if (uploadError) throw uploadError;
      const publicUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
      added.current.push(publicUrl);
      set({ imageUrl: publicUrl });
    } catch (e) {
      console.error("[wish photo]", e);
      setError("Uploaden is niet gelukt. Probeer een andere foto (JPG, PNG of WebP).");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy("save");
    setError(null);
    const r = await saveWishItem({ id: item?.id, ...form }).catch((e) =>
      reloadIfOutdated(e, keep()) ? null : { ok: false as const, error: "Opslaan is niet gelukt. Probeer het opnieuw." },
    );
    if (!r) return;
    setBusy(null);
    if (!r.ok) return setError(r.error);
    cleanup(form.imageUrl);
    onClose();
  }

  function cancel() {
    cleanup();
    onClose();
  }

  return (
    <form onSubmit={save} className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-xl font-medium">{item ? "Cadeau bewerken" : "Nieuw cadeau"}</h3>
        <button type="button" onClick={cancel} className={ICON} aria-label="Sluiten">
          <XIcon width={16} height={16} />
        </button>
      </div>

      <div>
        <Field label="Link naar het artikel (niet verplicht)">
          <input
            className="field"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://…"
            value={form.url}
            maxLength={2000}
            onChange={(e) => set({ url: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void lookUp();
              }
            }}
          />
        </Field>
        <button type="button" onClick={lookUp} disabled={!form.url.trim() || !!busy} className={`${SMALL} mt-2`}>
          <RefreshIcon width={15} height={15} className={busy === "fetch" ? "animate-spin" : ""} />
          {busy === "fetch" ? "Gegevens ophalen…" : "Gegevens ophalen"}
        </button>
        {notes.length > 0 && (
          <p role="status" className="mt-2 text-xs text-muted">
            Opgehaald. {notes.join(" ")}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <Field label="Naam">
          <input className="field" value={form.name} maxLength={MAX_NAME} required onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Prijs (€)">
          <input className="field" inputMode="decimal" placeholder="49,95" value={form.price} maxLength={16} onChange={(e) => set({ price: e.target.value })} />
        </Field>
      </div>

      <Field label="Beschrijving">
        <textarea className="field min-h-24" value={form.description} maxLength={MAX_DESCRIPTION} onChange={(e) => set({ description: e.target.value })} />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium">Afbeelding</span>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => upload(e.target.files?.[0])} />
        <div className="flex flex-wrap items-center gap-3">
          {form.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.imageUrl} alt="Gekozen afbeelding" className="size-24 rounded-xl border border-line bg-white object-contain" />
          )}
          <button type="button" className={SMALL} disabled={!!busy} onClick={() => fileRef.current?.click()}>
            <PlusIcon width={15} height={15} /> {busy === "upload" ? "Uploaden…" : form.imageUrl ? "Andere afbeelding" : "Afbeelding uploaden"}
          </button>
          {form.imageUrl && (
            <button type="button" className="rounded-full px-3 py-2 text-sm font-medium text-clay hover:bg-blush/60" onClick={() => set({ imageUrl: "" })}>
              Verwijderen
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!!busy} className="rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-paper transition hover:bg-forest-deep disabled:opacity-60">
          {busy === "save" ? "Opslaan…" : item ? "Wijzigingen opslaan" : "Toevoegen"}
        </button>
        <button type="button" onClick={cancel} className={SMALL}>
          Annuleren
        </button>
      </div>
    </form>
  );
}
