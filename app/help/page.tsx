import Link from "next/link";

export default function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-4">
      <h1 className="text-center text-2xl font-semibold">How to Play</h1>
      <p>
        EndWord is a shared community word game that everyone can play.
      </p>
      <ol className="list-decimal space-y-4 pl-6">
        <li>
          <strong>Look at the current word.</strong> Everyone plays on the
          same shared word.
        </li>
        <li>
          <strong>Build a new word.</strong> Make a longer word.
          You can add one to three letters anywhere in the word.
          You can also choose to delete one letter before adding new
          letters, but your new word must be longer than the original, and
          the result must be in the dictionary. For example, turn &quot;cat&quot;
          into &quot;coat&quot;, or delete the &quot;c&quot; and add
          &quot;b&quot; and &quot;o&quot; to make &quot;boat&quot;.
        </li>
        <li>
          <strong>Get a hint when you need one.</strong> If there are five or
          fewer possible next words, a <strong>Need A Hint?</strong> button appears after two incorrect
          guesses or more than 30 seconds viewing the current word. Hints tell
          you which letters to remove and add without revealing the answer.
        </li>
        <li>
          <strong>Take turns.</strong> Another player must play before you can
          build on the latest word again.
        </li>
        <li>
          <strong>Try to make the EndWord.</strong> The goal is a word that
          cannot be extended, even by first deleting one letter.
        </li>
        <li>
          <strong>Start the next game.</strong> The winner has one minute to
          choose a short starting word (three or four letters). Otherwise <strong>EndWord</strong> will automatically
          select a random word. There will always be another game to play.
        </li>
      </ol>
      <p>
        EndWord is coming soon. Actual gameplay is still under development.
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
