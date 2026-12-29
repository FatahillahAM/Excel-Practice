import { NotFoundCard } from "@/components/shell/not-found-card";

/** `notFound()` on a signed-in page (an unknown attempt or lesson): the 404 inside the app shell. */
export default function AppNotFound() {
  return (
    <div className="py-6">
      <NotFoundCard />
    </div>
  );
}
