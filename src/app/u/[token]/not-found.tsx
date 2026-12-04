import { Logo } from "@/components/logo";

/** Gasten met een link die niet (meer) werkt krijgen uitleg die bij hen past, in plaats van de gewone 404. */
export default function InvitationNotFound() {
  return (
    <main className="brand-wine grid min-h-dvh place-items-center bg-cream px-6 py-16 text-center text-ink">
      <div className="flex max-w-md flex-col items-center">
        <Logo className="w-40" />
        <h1 className="mt-12 font-serif text-4xl leading-[1.1] sm:text-5xl">Deze uitnodiging is niet gevonden</h1>
        <p className="mt-6 leading-relaxed text-ink/70">
          Controleer of je de hele link hebt geopend. Werkt het nog niet, vraag dan het bruidspaar om de link opnieuw te
          sturen.
        </p>
      </div>
    </main>
  );
}
