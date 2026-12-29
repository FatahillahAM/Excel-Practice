import { Lightbulb } from "lucide-react";
import { useMessages } from "#messages";
import { RichText } from "@/components/ui/rich-text";
import { tipGroup, type CollectedTip } from "@/core/progress";
import { TipShortcuts } from "./tip-card";
import { tipGroupLabel } from "./tip-group";

/** The Tip of the day above the collection, the one the Dashboard shows today; the filters leave it alone. */
export function FeaturedTip({ entry }: { entry: CollectedTip }) {
  const t = useMessages();
  const { tip } = entry;
  const group = tipGroup(entry);
  return (
    <section aria-labelledby="featured-tip-title" data-slot="featured-tip" className="tp-feat">
      <span aria-hidden="true" className="tp-bulb">
        <Lightbulb className="size-7" />
      </span>
      <div className="min-w-0">
        <h2 id="featured-tip-title" className="st-label text-warning">
          {t.dashboard.tipOfTheDay}
          {group !== null && ` · ${tipGroupLabel(t, group)}`}
        </h2>
        <h3 lang="id" className="my-1 text-lg leading-[1.3] font-extrabold">
          <RichText text={tip.title} />
        </h3>
        <p lang="id" className="mb-2.5 [overflow-wrap:anywhere] last:mb-0">
          <RichText text={tip.body} />
        </p>
        <TipShortcuts shortcuts={tip.shortcuts} />
      </div>
    </section>
  );
}
