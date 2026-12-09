import { renderShipLogsOg, OG_SIZE } from "@/lib/og";

export const alt = "ShipLogs — 30-Day Builder Cohorts on Supabase";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderShipLogsOg();
}
