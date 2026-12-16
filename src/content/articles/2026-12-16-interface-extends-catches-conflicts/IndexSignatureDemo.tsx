import { useState } from "react";
import {
  Demo,
  Toolbar,
  ToggleGroup,
  Panel,
  Output,
  OutputRow,
  Badge,
  Hint,
} from "../../../components/demo";

type Style = "interface" | "type";

const CODE: Record<Style, string> = {
  interface: `interface Point {
  x: number
  y: number
}

const pt: Point = { x: 1, y: 2 }
const bag: Record<string, unknown> = pt`,
  type: `type Point = {
  x: number
  y: number
}

const pt: Point = { x: 1, y: 2 }
const bag: Record<string, unknown> = pt`,
};

export default function IndexSignatureDemo() {
  const [style, setStyle] = useState<Style>("interface");
  const ok = style === "type";

  return (
    <Demo>
      <Toolbar>
        <ToggleGroup
          variant="primary"
          value={style}
          onChange={(v) => setStyle(v as Style)}
          options={[
            { value: "interface", label: "interface" },
            { value: "type", label: "type alias" },
          ]}
        />
      </Toolbar>
      <Panel>
        <pre style={{ margin: 0, overflowX: "auto" }}>{CODE[style]}</pre>
      </Panel>
      <Output>
        <OutputRow label="last line:">
          <Badge tone={ok ? "good" : "bad"}>{ok ? "ok" : "error"}</Badge>{" "}
          {ok
            ? "compiles"
            : "TS2322: Type 'Point' is not assignable to type 'Record<string, unknown>'. Index signature for type 'string' is missing in type 'Point'."}
        </OutputRow>
      </Output>
      <Hint>
        {ok
          ? "A type alias is a closed shape, so TypeScript infers an implicit index signature for it."
          : "An interface stays open to declaration merging, so TypeScript won’t assume every key it could ever have is known."}
      </Hint>
    </Demo>
  );
}
