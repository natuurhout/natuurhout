"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackCalculatorComplete } from "@/lib/tracking";
import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import type { CalculatorData } from "@/lib/calculator-pricing";
import {
  PICK_TYPES,
  PRODUCT_TYPES,
  STEP_LABEL,
  pickProblem,
  pickStep,
  buildLines,
  initialState,
  removableType,
  removeType,
  steps,
  toggleType,
  total,
  type ProductType,
  type State,
  type StepId,
} from "@/components/calculator/model";
import {
  HekwerkStep,
  KeuzeStep,
  PalenStep,
  PickStep,
  PlantenbakkenStep,
  PoortStep,
  PostRailStep,
  SchermenStep,
  gateStepProblem,
  plantersProblem,
} from "@/components/calculator/Steps";
import { OverviewStep } from "@/components/calculator/Overview";
import { useT } from "@/lib/i18n/use-t";

/*
 * Afsluitingscalculator. Step 1 picks what to price; only the steps those
 * products need follow (hekwerk → palen → poort …), ending in the material
 * list and a quote request. Every price is a natuurhout.shop variant price or
 * a rule Natuurhout set (calculator-pricing.ts); the total is a richtprijs.
 */
export default function FenceCalculator({ data }: { data: CalculatorData }) {
  const { t, tr, rich } = useT();
  const [state, setState] = useState<State>(() => initialState(data));
  const [index, setIndex] = useState(0);
  const [tried, setTried] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const flow = steps(state.types);
  const current: StepId = flow[Math.min(index, flow.length - 1)];
  const lines = useMemo(() => buildLines(data, state), [data, state]);
  const sum = total(lines);

  const update = useCallback((fn: (s: State) => State) => setState(fn), []);

  // Links such as /calculator/?keuze=hekwerk (homepage) start with that
  // product chosen. Read after mount: the page itself is static.
  useEffect(() => {
    const keuze = new URLSearchParams(window.location.search).get("keuze") as ProductType | null;
    if (keuze && PRODUCT_TYPES.includes(keuze)) setState((s) => (s.types.length ? s : toggleType(s, keuze)));
  }, []);

  // GA4 "calculator_complete": the overview with a priced list, once per visit.
  const counted = useRef(false);
  useEffect(() => {
    if (current !== "overzicht" || counted.current || sum <= 0) return;
    counted.current = true;
    trackCalculatorComplete(sum);
  }, [current, sum]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [current]);

  const problem =
    current === "keuze" && state.types.length === 0
      ? "Kies minstens één product."
      : current === "poort"
        ? gateStepProblem(data, state)
        : current === "plantenbakken"
          ? plantersProblem(state)
          : (() => {
              const pick = PICK_TYPES.find((type) => pickStep(type) === current);
              return pick ? pickProblem(data, state, pick) : null;
            })();

  function next() {
    if (problem) {
      setTried(true);
      return;
    }
    setTried(false);
    setIndex((i) => Math.min(flow.length - 1, i + 1));
  }

  const removable = removableType(current, state.types);
  function remove() {
    if (!removable) return;
    const nextState = removeType(state, removable);
    setState(nextState);
    setTried(false);
    // Stay at this place in the (shorter) flow: the next step, or step 1 when nothing is left.
    if (!nextState.types.length) setIndex(0);
    else setIndex((i) => Math.min(i, steps(nextState.types).length - 1));
  }

  function back() {
    setTried(false);
    setIndex((i) => Math.max(0, i - 1));
  }

  const position = flow.indexOf(current);
  const groups = [...new Set(lines.map((l) => l.group))].map((group) => ({
    group,
    amount: lines.filter((l) => l.group === group).reduce((s, l) => s + (l.unit === null ? 0 : l.qty * l.unit), 0),
    onRequest: lines.some((l) => l.group === group && l.unit === null),
  }));

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm">
          <p className="font-medium text-ink">{t("Stap {0} van {1}: {2}", position + 1, flow.length, tr(STEP_LABEL[current]))}
          </p>
          <p className="text-ink/50">{Math.round(((position + 1) / flow.length) * 100)}%</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-soft">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((position + 1) / flow.length) * 100}%` }} />
        </div>
        <ol className="mt-3 hidden flex-wrap gap-x-5 gap-y-1 text-xs text-ink/50 sm:flex">
          {flow.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                disabled={i > position}
                onClick={() => setIndex(i)}
                className={`${i === position ? "font-semibold text-accent" : i < position ? "text-ink/70 hover:text-accent" : ""}`}
              >
                {i + 1}. {tr(STEP_LABEL[s])}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0 rounded-card bg-white p-5 shadow-sm ring-1 ring-line sm:p-8">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{tr(STEP_LABEL[current])}</h2>
            {removable && (
              <button
                type="button"
                onClick={remove}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-ink/65 transition-colors hover:border-red-700/40 hover:text-red-700"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
                {t("{0} verwijderen", tr(STEP_LABEL[current]))}</button>
            )}
          </div>

          {current === "keuze" && <KeuzeStep data={data} state={state} update={update} />}
          {current === "hekwerk" && <HekwerkStep data={data} state={state} update={update} />}
          {current === "vlechtschermen" && <SchermenStep data={data} state={state} update={update} />}
          {current === "postrail" && <PostRailStep data={data} state={state} update={update} />}
          {current === "palen" && <PalenStep data={data} state={state} update={update} />}
          {current === "poort" && <PoortStep data={data} state={state} update={update} />}
          {current === "plantenbakken" && <PlantenbakkenStep data={data} state={state} update={update} />}
          {PICK_TYPES.map((type) => current === pickStep(type) && <PickStep key={type} type={type} data={data} state={state} update={update} />)}
          {current === "overzicht" && <OverviewStep data={data} state={state} update={update} lines={lines} />}

          {/* Wizard nav */}
          <div className="mt-10 border-t border-line pt-6">
            {tried && problem && <p className="mb-3 text-sm font-medium text-red-700">{tr(problem)}</p>}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={back}
                disabled={position === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 px-5 py-2.5 text-sm font-semibold text-ink/70 transition-colors enabled:hover:border-brand disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />{" "}{t("Terug")}</button>
              <p className="text-sm text-ink/60 lg:hidden">{rich(t("Totaal: <0>{0}</0>", formatPrice(sum)), (c) => <span className="font-semibold text-ink">{c}</span>)}
              </p>
              {current !== "overzicht" && (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-dark px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand"
                >
                  {flow[position + 1] === "overzicht" ? t("Naar overzicht") : t("Volgende")} <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Running total */}
        <aside className="hidden rounded-card bg-white p-5 shadow-sm ring-1 ring-line lg:sticky lg:top-24 lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/50">{t("Uw richtprijs")}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">{formatPrice(sum)}</p>
          <p className="text-xs text-ink/50">{t("incl. btw, excl. levering")}</p>
          {groups.length > 0 ? (
            <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              {groups.map((g) => (
                <li key={g.group} className="flex justify-between gap-3">
                  <span className="text-ink/70">{tr(g.group)}</span>
                  <span className="font-medium text-ink">
                    {formatPrice(g.amount)}
                    {g.onRequest ? " +" : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 border-t border-line pt-4 text-sm text-ink/55">{t("Kies uw producten om de prijs op te bouwen.")}</p>
          )}
          {lines.some((l) => l.unit === null) && <p className="mt-3 text-xs text-accent-deep">{t("+ maatwerk op aanvraag")}</p>}
        </aside>
      </div>
    </div>
  );
}
