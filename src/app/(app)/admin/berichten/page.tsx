import { fmtDateTime } from "@/lib/admin";
import { CONTACT_EMAIL } from "@/lib/company";
import { createClient } from "@/lib/supabase/server";
import { deleteContactMessage } from "./actions";

type Msg = { id: string; created_at: string; name: string; email: string; subject: string; message: string; mailed_at: string | null };

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("contact_messages")
    .select("id, created_at, name, email, subject, message, mailed_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const messages = (data ?? []) as Msg[];
  const notMailed = messages.filter((m) => !m.mailed_at).length;

  return (
    <div>
      <div className="mb-3">
        <h2 className="font-serif text-xl">Contactberichten ({messages.length})</h2>
        <p className="mt-1 text-sm text-muted">
          Berichten uit het contactformulier. Ze gaan ook per mail naar {CONTACT_EMAIL}; hier staan ze als vangnet.
          {notMailed > 0 && (
            <span className="text-clay">
              {" "}
              {notMailed} {notMailed === 1 ? "bericht is" : "berichten zijn"} niet gemaild. Controleer RESEND_API_KEY in Vercel.
            </span>
          )}
        </p>
      </div>
      <ul className="space-y-3">
        {messages.length === 0 && <li className="rounded-2xl border border-line bg-paper p-4 text-sm text-muted">Nog geen berichten.</li>}
        {messages.map((m) => (
          <li key={m.id} className="rounded-2xl border border-line bg-paper p-4 text-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-medium">{m.name}</span>
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="text-forest underline underline-offset-4">
                {m.email}
              </a>
              <span className="text-muted">{fmtDateTime(m.created_at)}</span>
              <span className={`rounded-full px-2.5 text-xs leading-6 ${m.mailed_at ? "bg-sage text-forest" : "bg-blush/70 text-clay"}`}>
                {m.mailed_at ? "Gemaild" : "Niet gemaild"}
              </span>
            </div>
            <p className="mt-2 font-medium break-words">{m.subject}</p>
            <p className="mt-1 break-words whitespace-pre-wrap text-ink/80">{m.message}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                className="rounded-full border border-line bg-paper px-4 py-1.5 text-sm hover:bg-cream"
              >
                Beantwoorden
              </a>
              <form action={deleteContactMessage}>
                <input type="hidden" name="id" value={m.id} />
                <button className="rounded-full px-4 py-1.5 text-sm text-clay hover:bg-blush/60">Verwijderen</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
