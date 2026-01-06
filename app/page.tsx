import { getBillboardsWithBookings } from "./actions";
import { Dashboard } from "@/components/Dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const billboards = await getBillboardsWithBookings();

  return <Dashboard billboards={billboards} />;
}
