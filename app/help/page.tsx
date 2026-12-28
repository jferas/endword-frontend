import Link from "next/link";

export default function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-4">
      <h1 className="text-center text-2xl font-semibold">How to Play</h1>
      <p>
        EndWord is a shared word game. Starting with the current word, make a
        new word by adding one to three letters while keeping the existing
        letters in order. For example, you could turn &quot;cat&quot; into
        &quot;scat&quot; or &quot;coat&quot;.
      </p>
      <p>
        Players take turns building on the latest word; another player must
        play before you can move again. The goal is to make a word that cannot
        be extended with one to three letters. The winner gets two minutes to
        choose a three- or four-letter starting word for the next game.
      </p>
      <p>
        EndWord is coming soon. Word validation and winner detection are still
        in development.
      </p>
      <Link
        href="/"
        className="inline-block rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        Back
      </Link>
    </main>
  );
}
