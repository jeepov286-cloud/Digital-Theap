import { readDb } from "@/lib/store";
import { LandingClient } from "@/components/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDb();
  return (
    <LandingClient
      events={db.events}
      templates={db.templates}
      plans={db.plans}
      settings={db.settings}
      stats={{
        totalEvents: db.events.length,
        totalGuests: db.guests.length,
        totalWishes: db.wishes.length,
      }}
    />
  );
}
