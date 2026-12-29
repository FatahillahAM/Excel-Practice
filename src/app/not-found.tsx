import { NotFoundCard } from "@/components/shell/not-found-card";

/** An address no page answers: the 404 without the app shell. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <NotFoundCard />
    </main>
  );
}
