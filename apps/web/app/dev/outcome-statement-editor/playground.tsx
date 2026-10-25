"use client";
/** PROTOTYPE — throwaway. Mounts the chosen variant on the chosen surface, plus the switcher and state readout. */
import { useSearchParams } from "next/navigation";
import { useArticulation, type Surface } from "./articulation";
import { StateReadout, SURFACES, Switcher } from "./parts";
import * as A from "./variant-a";
import * as B from "./variant-b";
import * as C from "./variant-c";

const VARIANTS = { A, B, C } as const;
type Key = keyof typeof VARIANTS;

export function Playground() {
  const params = useSearchParams();
  const key = (params.get("variant")?.toUpperCase() ?? "A") as Key;
  const variant = VARIANTS[key] ? key : "A";
  const raw = params.get("surface") as Surface | null;
  const surface: Surface = SURFACES.some((s) => s.id === raw) ? raw! : "picker";
  // A fresh statement per variant × surface, so switching never carries state across.
  return <Mounted key={`${variant}-${surface}`} variant={variant} surface={surface} />;
}

function Mounted({ variant, surface }: { variant: Key; surface: Surface }) {
  const a = useArticulation(surface);
  const V = VARIANTS[variant];
  return (
    <>
      {surface === "picker" && <V.Picker a={a} />}
      {surface === "goal" && <V.Goal a={a} />}
      {surface === "workspace" && <V.Workspace a={a} />}
      <StateReadout a={a} />
      <Switcher variants={Object.entries(VARIANTS).map(([k, v]) => ({ key: k, name: v.name }))} current={variant} surface={surface} />
    </>
  );
}
