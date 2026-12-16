import { useState } from "react";
import {
  Demo,
  Toolbar,
  ToggleGroup,
  Panel,
  PanelGrid,
  Output,
  OutputRow,
  Badge,
  Hint,
} from "../../../components/demo";

type Style = "interface" | "intersection";
type Scenario = "narrow" | "primitive" | "discriminant";

const BASE = `interface BaseProps {
  id: string
  size: "sm" | "md" | "lg"
}`;

const DISC_BASE = `interface Loading {
  status: "loading"
}`;

interface Outcome {
  base: string;
  code: string;
  declaration: { tone: "good" | "bad"; text: string };
  result: string;
  usage: { tone: "good" | "bad"; text: string };
  hint: string;
}

const OUTCOMES: Record<Scenario, Record<Style, Outcome>> = {
  narrow: {
    interface: {
      base: BASE,
      code: `interface SmallProps extends BaseProps {
  size: "sm"
}

const p: SmallProps = { id: "a", size: "sm" }`,
      declaration: { tone: "good", text: "compiles" },
      result: 'size: "sm"',
      usage: { tone: "good", text: "compiles" },
      hint: "Narrowing a property to a subtype is allowed by both forms.",
    },
    intersection: {
      base: BASE,
      code: `type SmallProps = BaseProps & {
  size: "sm"
}

const p: SmallProps = { id: "a", size: "sm" }`,
      declaration: { tone: "good", text: "compiles" },
      result: 'size: "sm"',
      usage: { tone: "good", text: "compiles" },
      hint: '"sm" | "md" | "lg" intersected with "sm" is just "sm", so both forms agree.',
    },
  },
  primitive: {
    interface: {
      base: BASE,
      code: `interface NumericProps extends BaseProps {
  id: number
}

const p: NumericProps = { id: 1, size: "sm" }`,
      declaration: {
        tone: "bad",
        text: "TS2430: Interface 'NumericProps' incorrectly extends interface 'BaseProps'. Types of property 'id' are incompatible.",
      },
      result: "(declaration rejected)",
      usage: { tone: "good", text: "no further errors" },
      hint: "The error lands on the line that caused it: the extends clause.",
    },
    intersection: {
      base: BASE,
      code: `type NumericProps = BaseProps & {
  id: number
}

const p: NumericProps = { id: 1, size: "sm" }`,
      declaration: { tone: "good", text: "compiles (silently)" },
      result: "id: string & number  →  never",
      usage: {
        tone: "bad",
        text: "TS2322: Type 'number' is not assignable to type 'never'.",
      },
      hint: "The declaration is accepted. The error only appears later, wherever a value is assigned, and it talks about never instead of the real conflict.",
    },
  },
  discriminant: {
    interface: {
      base: DISC_BASE,
      code: `interface Loaded extends Loading {
  status: "done"
  data: string[]
}`,
      declaration: {
        tone: "bad",
        text: "TS2430: Interface 'Loaded' incorrectly extends interface 'Loading'. Types of property 'status' are incompatible.",
      },
      result: "(declaration rejected)",
      usage: { tone: "good", text: "no further errors" },
      hint: "Same story: the conflict is reported where it was written.",
    },
    intersection: {
      base: DISC_BASE,
      code: `type Loaded = Loading & {
  status: "done"
  data: string[]
}

const l: Loaded = { status: "done", data: [] }`,
      declaration: { tone: "good", text: "compiles (silently)" },
      result: "Loaded  →  never  (the whole type)",
      usage: {
        tone: "bad",
        text: "TS2322: Type 'string' is not assignable to type 'never'.",
      },
      hint: "When the conflicting property is a literal discriminant, TypeScript collapses the entire intersection to never, not just the one property.",
    },
  },
};

export default function ExtendsVsIntersectionDemo() {
  const [style, setStyle] = useState<Style>("interface");
  const [scenario, setScenario] = useState<Scenario>("primitive");
  const o = OUTCOMES[scenario][style];

  return (
    <Demo>
      <Toolbar>
        <ToggleGroup
          variant="primary"
          value={style}
          onChange={(v) => setStyle(v as Style)}
          options={[
            { value: "interface", label: "interface extends" },
            { value: "intersection", label: "type &" },
          ]}
        />
        <ToggleGroup
          variant="pill"
          value={scenario}
          onChange={(v) => setScenario(v as Scenario)}
          options={[
            { value: "narrow", label: "compatible narrowing" },
            { value: "primitive", label: "string vs number" },
            { value: "discriminant", label: "literal discriminant" },
          ]}
        />
      </Toolbar>
      <PanelGrid columns={2}>
        <Panel title="base">
          <pre style={{ margin: 0 }}>{o.base}</pre>
        </Panel>
        <Panel title="extension">
          <pre style={{ margin: 0 }}>{o.code}</pre>
        </Panel>
      </PanelGrid>
      <Output>
        <OutputRow label="declaration:">
          <Badge tone={o.declaration.tone}>
            {o.declaration.tone === "good" ? "ok" : "error"}
          </Badge>{" "}
          {o.declaration.text}
        </OutputRow>
        <OutputRow label="resulting type:">{o.result}</OutputRow>
        <OutputRow label="usage:">
          <Badge tone={o.usage.tone}>
            {o.usage.tone === "good" ? "ok" : "error"}
          </Badge>{" "}
          {o.usage.text}
        </OutputRow>
      </Output>
      <Hint>{o.hint}</Hint>
    </Demo>
  );
}
