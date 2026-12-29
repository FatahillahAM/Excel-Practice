import { shellMessages } from "@/messages/id";

/** A Dashboard section whose read failed: the first-load message with Try again (a full reload), in that section's place only. */
export function SectionFailed() {
  return (
    <div className="db-card flex flex-col gap-2 p-4">
      <p role="alert" lang="id">
        {shellMessages.firstLoadFailed}
      </p>
      <a href="/dashboard" className="font-bold text-primary underline-offset-4 hover:underline">
        Try again
      </a>
    </div>
  );
}
