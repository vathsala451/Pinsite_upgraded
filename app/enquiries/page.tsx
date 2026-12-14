import { desc, eq } from "drizzle-orm";
import { EnquiriesInboxClient } from "@/components/app/EnquiriesInboxClient";
import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { requirePageUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import { listOwnerEnquiries } from "@/lib/enquiries/store";
import type { PlaceDetails } from "@/lib/places/types";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  const user = await requirePageUser("/enquiries");

  const [{ items, unreadCount }, siteRows] = await Promise.all([
    listOwnerEnquiries(user.id),
    db
      .select({
        id: sites.id,
        slug: sites.slug,
        config: sites.config,
        placeRaw: places.rawDetails,
      })
      .from(sites)
      .leftJoin(places, eq(sites.placeId, places.placeId))
      .where(eq(sites.userId, user.id))
      .orderBy(desc(sites.updatedAt)),
  ]);

  const sitesList = siteRows.map((r) => {
    const config = r.config as WebsiteConfig;
    const place = (r.placeRaw ?? null) as PlaceDetails | null;
    return {
      id: r.id,
      slug: r.slug,
      name: config.seo?.title || place?.displayName?.text || r.slug,
    };
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader activePath="enquiries" />
      <main className="flex-1 pt-16">
        <EnquiriesInboxClient
          initialItems={items}
          initialUnreadCount={unreadCount}
          sitesList={sitesList}
        />
      </main>
      <Footer />
    </div>
  );
}
