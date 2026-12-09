import { renderShipLogsOg, OG_SIZE } from "@/lib/og";

export const alt = "ShipLogs — Turn tutorial watchers into shipped builders in 30 days";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderShipLogsOg();
}
