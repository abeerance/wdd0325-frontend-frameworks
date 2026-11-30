import { Text } from "@/components/ui/text";
import type { VarietyBrief } from "@/lib/types";

interface PacketLineProps {
  variety: Pick<VarietyBrief, "packets_available" | "retired">;
}

// How many packets are left, or that there never will be again. The catalogue card and the
// variety's own page both say it, so it has a file of its own.
export function PacketLine({ variety }: PacketLineProps) {
  if (variety.retired) {
    return (
      <Text className="font-medium text-clay">Retired from the library</Text>
    );
  }

  return (
    <Text className="font-medium">
      {variety.packets_available}{" "}
      {variety.packets_available === 1 ? "packet" : "packets"} on the shelf
    </Text>
  );
}
