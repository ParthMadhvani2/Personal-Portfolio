import { ogImage, OG_SIZE, OG_CONTENT_TYPE, ROW_TILE } from "../../lib/og";
import { crafts } from "../../data/crafts";

export const alt = "Crafts: interaction components with source";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Still drawings of three components, in the colours they have on the page. */
function Tile({
  background,
  children,
}: {
  background: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        ...ROW_TILE,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        background,
        borderRadius: 16,
      }}
    >
      {children}
    </div>
  );
}

const key = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#ffffff",
  borderRadius: 12,
} as const;

export default async function Image() {
  return ogImage({
    eyebrow: "Components with their source",
    title: "crafts",
    subtitle: `${crafts.length} interaction components. No animation library.`,
    row: [
      <Tile key="segmented" background="#dfe8fd">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "#eeeee9",
            borderRadius: 14,
            padding: 6,
            fontSize: 22,
            color: "#52525b",
          }}
        >
          <div style={{ display: "flex", padding: "10px 14px" }}>7 days</div>
          <div
            style={{
              ...key,
              padding: "10px 14px",
              fontWeight: 600,
              color: "#101828",
            }}
          >
            30 days
          </div>
          <div style={{ display: "flex", padding: "10px 14px" }}>90 days</div>
        </div>
      </Tile>,
      <Tile key="undo" background="#fdeabf">
        <div style={{ ...key, width: 56, height: 56, fontSize: 30 }}>-</div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 600,
            padding: "0 10px",
          }}
        >
          58
        </div>
        <div style={{ ...key, width: 56, height: 56, fontSize: 30 }}>+</div>
      </Tile>,
      <Tile key="hold" background="#e9e2fb">
        <div
          style={{
            ...key,
            padding: "16px 26px",
            fontSize: 26,
            fontWeight: 600,
          }}
        >
          hold to delete
        </div>
      </Tile>,
    ],
  });
}
