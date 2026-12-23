"use client";

import Image from "next/image";
import { useState } from "react";
import { CALCULATOR_HEKWERK_PHOTO, CALCULATOR_POSTRAIL_PHOTO, CALCULATOR_VLECHTSCHERM_PHOTO } from "@/lib/extra-photos";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import {
  BLACK_HARDWARE_SURCHARGE,
  CUSTOM_GATE_MAX_HEIGHT,
  CUSTOM_GATE_MAX_WIDTH,
  CUSTOM_GATE_MIN,
  CUSTOM_GATE_TABLE,
  POSTSAVER_KEYS,
  POSTS_PER_GATE,
  SCREEN_POST_CM,
  advisedPostLength,
  fencePostsFor,
  formatMeters,
  isSquarePost,
  postRailFor,
  rollsFor,
  validateCustomGate,
  type CalculatorData,
} from "@/lib/calculator-pricing";
import {
  CUSTOM_GATE,
  fieldGateLatch,
  hasSaverOptions,
  includedPostSaver,
  poleSize,
  postSaverFor,
  fenceRoll,
  fenceRollCount,
  gateOption,
  gatePoleResolved,
  gateSize,
  newFenceLine,
  newGate,
  newId,
  poleOptionsFor,
  poleResolved,
  postsIncluded,
  recommendedPoleCount,
  screenResolved,
  tallestHeight,
  toggleType,
  PICK_LABEL,
  type Gate,
  type PostSaver,
  type ProductType,
  type SaverMode,
  type State,
} from "@/components/calculator/model";
import GateSwing from "@/components/calculator/GateSwing";
import { variantPhoto } from "@/lib/product-copy";
import type { PickType } from "@/lib/calculator-pricing";
import { Chip, MetersInput, OptionCard, OrderNote, Question, Stepper, soldOutSuffix } from "@/components/calculator/ui";
import { useT } from "@/lib/i18n/use-t";

export type StepProps = {
  data: CalculatorData;
  state: State;
  update: (fn: (s: State) => State) => void;
};

/* 1. Keuze ---------------------------------------------------------- */

// The Cleft & Field poorten are a choice under Poorten (Xander, Nov 2026); the
// last four are picked by the piece (PickStep).
const TYPES: { id: ProductType; title: string; text: string; image: string }[] = [
  { id: "hekwerk", title: "Hekwerk", text: "Kastanje, robinia of hazelaar rasterwerk op rol", image: CALCULATOR_HEKWERK_PHOTO },
  { id: "poorten", title: "Poorten", text: "Tuin- en veldpoorten (ook Cleft & Field), of enkel een poort", image: "/fotos/web/dubbele-maatwerkpoort.jpg" },
  { id: "vlechtschermen", title: "Vlechtschermen", text: "Hazelaar, gevlochten of met halve latten", image: CALCULATOR_VLECHTSCHERM_PHOTO },
  { id: "postrail", title: "Post & Rail", text: "Kastanje palen met 2 of 3 liggers", image: CALCULATOR_POSTRAIL_PHOTO },
  { id: "palen", title: "Palen", text: "Kastanje, robinia, eik of halfrond, met of zonder postsaver", image: "/fotos/kastanje-palen.jpg" },
  { id: "plantenbakken", title: "Plantenbakken", text: "Moestuinbakken in hazelaar of cortenstaal", image: "/fotos/web/moestuinbak-hazelaar.jpg" },
  { id: "lariks", title: "Lariks schaaldelen", text: "Planken en delen in lariks", image: "/fotos/web/lariks5-project-overemere-scaled.jpg" },
  { id: "hangsluitwerk", title: "Hang- en sluitwerk", text: "Scharnieren, sluitingen, grendels en grondpennen", image: "/fotos/web/hang-sluitwerk/tuinheksluiting-met-pen.jpg" },
  { id: "materiaal", title: "Plaatsingsmateriaal", text: "Schroeven, paalhouders, slaghamer, grondboor …", image: "/fotos/web/hang-sluitwerk/scharnierset-veldpoort.jpg" },
];

export function KeuzeStep({ data, state, update }: StepProps) {
  const { t, tr } = useT();
  function toggle(id: ProductType) {
    update((s) => toggleType(s, id));
  }
  return (
    <Question title={t("Wat wilt u berekenen?")} hint={t("Kies één of meer producten. U kunt ook enkel een poort, palen of plaatsingsmateriaal kiezen.")}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TYPES.map((type) => {
          const active = state.types.includes(type.id);
          return (
            <button
              key={type.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(type.id)}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${
                active ? "border-accent ring-2 ring-accent" : "border-brand/15 hover:border-accent"
              }`}
            >
              <span className="relative block aspect-[16/9] w-full bg-brand-soft">
                <Image src={typeImage(data, type.id) ?? type.image} alt="" fill sizes="(max-width: 640px) 100vw, 280px" className="object-cover" />
                <span
                  className={`absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    active ? "border-accent bg-accent text-white" : "border-white bg-white/80 text-transparent"
                  }`}
                  aria-hidden
                >
                  ✓
                </span>
              </span>
              <span className="block p-3.5">
                <span className="block font-semibold text-ink">{tr(type.title)}</span>
                <span className="mt-0.5 block text-xs text-ink/60">{tr(type.text)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Question>
  );
}

/* 2. Hekwerk -------------------------------------------------------- */

export function HekwerkStep({ data, state, update }: StepProps) {
  const { t, tr } = useT();
  const setLine = (id: number, patch: Partial<State["fences"][number]>) =>
    update((s) => ({ ...s, fences: s.fences.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));

  return (
    <div className="space-y-6">
      {state.fences.map((line, index) => {
        const resolved = fenceRoll(data, line);
        const fence = resolved?.fence ?? data.fences[0];
        const heights = [...new Set(fence.rolls.map((r) => r.height))].sort((a, b) => a - b);
        const recommended = resolved ? rollsFor(line.meters, resolved.roll.rollLength) : 0;
        return (
          <section key={line.id} className={index > 0 ? "rounded-xl border border-line p-4 sm:p-5" : ""}>
            {index > 0 && (
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">{t("Extra hekwerk {0}", index + 1)}</h3>
                <button
                  type="button"
                  onClick={() => update((s) => ({ ...s, fences: s.fences.filter((l) => l.id !== line.id) }))}
                  className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />{" "}{t("Verwijderen")}</button>
              </div>
            )}
            <div className="space-y-7">
              <Question title={t("Welke houtsoort?")}>
                <div className="flex flex-wrap gap-2">
                  {data.fences.map((f) => (
                    <Chip
                      key={f.handle}
                      active={f.handle === fence.handle}
                      onClick={() => {
                        const fresh = newFenceLine(data, f.handle);
                        const keep = f.rolls.some((r) => r.height === line.height) ? line.height : fresh.height;
                        setLine(line.id, { handle: f.handle, height: keep, variantId: null, rolls: null });
                      }}
                    >
                      {tr(f.title)}
                    </Chip>
                  ))}
                </div>
              </Question>

              <Question title={t("Welke hoogte?")}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {heights.map((h) => {
                    const cheapest = fence.rolls.filter((r) => r.height === h).sort((a, b) => a.price - b.price)[0];
                    return (
                      <OptionCard
                        key={h}
                        active={h === line.height}
                        onClick={() => setLine(line.id, { height: h, variantId: null, rolls: null })}
                        title={`${h} cm`}
                        note={t("vanaf {0}/rol", formatPrice(cheapest.price))}
                      />
                    );
                  })}
                </div>
              </Question>

              {resolved && (
                <Question title={t("Welke latafstand?")} hint={t("Met een kleinere latafstand oogt het hekwerk dichter en houdt het kleine dieren beter tegen.")}>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {resolved.options.map((r) => (
                      <OptionCard
                        key={r.variantId}
                        active={r.variantId === resolved.roll.variantId}
                        onClick={() => setLine(line.id, { variantId: r.variantId, rolls: null })}
                        title={t("{0} — rol van {1} m", r.spacing, r.rollLength)}
                        note={t("{0}/rol{1}", formatPrice(r.price), tr(soldOutSuffix(r.available)))}
                      />
                    ))}
                  </div>
                  {!resolved.roll.available && <OrderNote handle={resolved.fence.handle} />}
                </Question>
              )}

              <Question title={t("Hoeveel lopende meter?")}>
                <MetersInput value={line.meters} onChange={(m) => setLine(line.id, { meters: m, rolls: null })} />
              </Question>

              {resolved && (
                <Question
                  title={t("Aantal rollen")}
                  hint={t("Aanbevolen: {0} {1} van {2} m voor {3} m.", recommended, recommended === 1 ? t("rol") : t("rollen"), resolved.roll.rollLength, line.meters)}
                >
                  <Stepper
                    label={t("Aantal rollen")}
                    value={fenceRollCount(data, line)}
                    min={1}
                    onChange={(v) => setLine(line.id, { rolls: v })}
                  />
                </Question>
              )}
            </div>
          </section>
        );
      })}

      <button
        type="button"
        onClick={() =>
          update((s) => {
            const last = s.fences[s.fences.length - 1];
            return { ...s, fences: [...s.fences, newFenceLine(data, last?.handle, last?.height)] };
          })
        }
        className="inline-flex items-center gap-2 rounded-full border border-dashed border-accent px-5 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/5"
      >
        <Plus className="h-4 w-4" />{" "}{t("Extra hekwerk van een andere hoogte")}</button>
    </div>
  );
}

/* 3. Vlechtschermen ------------------------------------------------- */

export function SchermenStep({ data, state, update }: StepProps) {
  const { t, tr, rich, lang } = useT();
  const s = screenResolved(data, state);
  if (!s) return <p className="text-ink/60">{t("Er zijn momenteel geen vlechtschermen beschikbaar.")}</p>;
  const set = (patch: Partial<State["screen"]>) => update((st) => ({ ...st, screen: { ...st.screen, ...patch } }));
  return (
    <div className="space-y-7">
      <Question title={t("Welk vlechtscherm?")}>
        <div className="grid gap-2 sm:grid-cols-2">
          {data.screens.map((o) => (
            <OptionCard
              key={o.handle}
              active={o.handle === s.option.handle}
              onClick={() => set({ handle: o.handle, variantId: null })}
              title={tr(o.label)}
              note={t("vanaf {0}/scherm", formatPrice(Math.min(...o.sizes.map((z) => z.price))))}
            />
          ))}
        </div>
      </Question>
      <Question title={t("Welke maat?")} hint={t("Hoogte × breedte van één scherm.")}>
        <div className="grid gap-2 sm:grid-cols-3">
          {s.option.sizes.map((z) => (
            <OptionCard
              key={z.variantId}
              active={z.variantId === s.size.variantId}
              onClick={() => set({ variantId: z.variantId })}
              title={`${z.height} × ${z.width} cm`}
              note={t("{0}/scherm{1}", formatPrice(z.price), tr(soldOutSuffix(z.available)))}
            />
          ))}
        </div>
        {!s.size.available && <OrderNote handle={s.option.handle} />}
      </Question>
      <Question title={t("Hoeveel schermen?")} hint={t("Tussen de schermen en aan beide uiteinden komt een paal van ±{0} cm. De palen kiest u in de volgende stap.", SCREEN_POST_CM)}>
        <Stepper label={t("Aantal schermen")} value={s.count} min={1} onChange={(v) => set({ count: v })} />
      </Question>
      <div className="rounded-xl bg-brand-soft/60 p-4 text-sm text-ink/80">
        <p className="font-semibold text-ink">{t("Uw vlechtschermen")}</p>
        <p className="mt-1">
          {rich(t("{0} {1} van {2} cm + {3} palen van ±{4} cm → <0>samen ca. {5} lang</0>.", s.count, s.count === 1 ? t("scherm") : t("schermen"), s.size.width, s.count + 1, SCREEN_POST_CM, formatMeters(s.lengthCm)), (c) => <strong>{c}</strong>)}</p>
        <p className="mt-1 text-ink/65">{t("U heeft altijd één paal meer dan schermen: een begin- en eindpaal en één tussen elke twee schermen.")}</p>
      </div>
    </div>
  );
}

/* 4. Post & Rail ---------------------------------------------------- */

export function PostRailStep({ data, state, update }: StepProps) {
  const { t, rich } = useT();
  const pr = data.postRail;
  if (!pr) return <p className="text-ink/60">{t("Post & Rail is momenteel niet beschikbaar.")}</p>;
  const set = (patch: Partial<State["postRail"]>) => update((s) => ({ ...s, postRail: { ...s.postRail, ...patch } }));
  const q = postRailFor(state.postRail.meters, state.postRail.corners, state.postRail.rails);
  return (
    <div className="space-y-7">
      <Question title={t("Hoeveel liggers?")} hint={t("Drie liggers is steviger en houdt ook kleinere dieren beter tegen.")}>
        <div className="grid gap-2 sm:grid-cols-2">
          <OptionCard active={state.postRail.rails === 2} onClick={() => set({ rails: 2 })} title={t("2 liggers")} note={t("paal met 2 gaten · {0}/paal", formatPrice(pr.post2.price))} />
          <OptionCard active={state.postRail.rails === 3} onClick={() => set({ rails: 3 })} title={t("3 liggers")} note={t("paal met 3 gaten · {0}/paal", formatPrice(pr.post3.price))} />
        </div>
      </Question>
      <Question title={t("Hoeveel lopende meter?")}>
        <MetersInput value={state.postRail.meters} presets={[10, 20, 30, 50, 100]} onChange={(m) => set({ meters: m })} />
      </Question>
      <Question title={t("Hoeveel hoeken?")} hint={t("Elke hoek begint een nieuwe rechte lijn.")}>
        <Stepper label={t("Aantal hoeken")} value={state.postRail.corners} onChange={(v) => set({ corners: v })} />
      </Question>
      <div className="rounded-xl bg-brand-soft/60 p-4 text-sm text-ink/80">
        <p className="font-semibold text-ink">{t("Uw Post & Rail")}</p>
        <p className="mt-1">
          {rich(t("{0} vakken van max. 2,90 m → <0>{1} palen</0> en <1>{2} liggers</1> van 2,90 m.", q.sections, q.posts, q.rails), (c) => <strong>{c}</strong>, (c) => <strong>{c}</strong>)}</p>
        <p className="mt-1 text-ink/70">{t("Palen en liggers worden automatisch ontschorst geleverd, inbegrepen in de prijs.")}</p>
      </div>
    </div>
  );
}

/* 5. Palen ---------------------------------------------------------- */

export function PalenStep({ data, state, update }: StepProps) {
  const { t, tr, rich } = useT();
  const options = poleOptionsFor(data, state);
  const recommended = recommendedPoleCount(data, state);
  const chosen = state.poles.reduce((sum, line, i) => sum + (poleResolved(data, state, line, i)?.count ?? 0), 0);
  const tallest = tallestHeight(data, state);
  const postLength = advisedPostLength(tallest);
  const postMeters = (cm: number) => `${(cm / 100).toLocaleString("nl-BE")} m`;
  const setLine = (id: number, patch: Partial<State["poles"][number]>) =>
    update((s) => ({ ...s, poles: s.poles.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));

  const breakdown: string[] = [];
  if (state.types.includes("hekwerk")) state.fences.forEach((f) =>
      breakdown.push(t("{0} voor {1} m hekwerk{2}", fencePostsFor(f.meters, f.height), f.meters, f.height ? " " + t("van {0} cm", f.height) : "")),
    );
  if (state.types.includes("vlechtschermen")) {
    const s = screenResolved(data, state);
    if (s) breakdown.push(t("{0} voor {1} vlechtschermen", s.count + 1, s.count));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-brand-soft/60 p-4 text-sm text-ink/80">
        <p>
          <span className="font-semibold text-ink">{t("Aanbevolen: {0} palen", recommended)}</span>
          {breakdown.length > 0 && <> ({breakdown.join(", ")})</>}.
        </p>
        {state.types.includes("hekwerk") && (
          <p className="mt-1">{t("Hekwerk: een paal om de ±1,80 m, bij hekwerk vanaf 1,50 m hoog om de ±1,50 m, plus een eindpaal. Op zachte grond zet u de palen dichter bij elkaar; nooit meer dan 2 m tussen twee palen. Wij raden ronde palen van ø 8-10 cm aan, met een postsaver; ø 6-8 cm is goed als schoorpaal.")}</p>
        )}
        {(state.types.includes("hekwerk") || state.types.includes("vlechtschermen")) && (
          <p className="mt-1">
            {rich(t("<0>Paallengte:</0> voor {0} cm hoog raden we palen van {1} aan, ongeveer een derde in de grond. <1>(60 cm → 1 m · 80 cm → 1,2 m · 90–100 cm → 1,5 m · 120 cm → 1,8 m · 150 cm → 2 of 2,5 m · 180 cm → 2,5 m)</1>", tallest, tallest > 120 && tallest <= 150 ? t("2 m of 2,5 m") : postMeters(postLength)), (c) => <span className="font-semibold text-ink">{c}</span>, (c) => <span className="text-ink/60">{c}</span>)}
          </p>
        )}
        {chosen !== recommended && (
          <p className="mt-1 font-medium text-accent-deep">{t("U heeft nu {0} palen gekozen.", chosen)}</p>
        )}
      </div>

      {state.poles.map((line, index) => {
        const p = poleResolved(data, state, line, index);
        const product = p?.product ?? options[0];
        if (!product) return null;
        const saver = p ? postSaverFor(data, product.kind, p.pole) : null;
        return (
          <section key={line.id} className={index > 0 ? "rounded-xl border border-line p-4 sm:p-5" : ""}>
            {index > 0 && (
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">{t("Andere palen")}</h3>
                <button
                  type="button"
                  onClick={() => update((s) => ({ ...s, poles: s.poles.filter((l) => l.id !== line.id) }))}
                  className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />{" "}{t("Verwijderen")}</button>
              </div>
            )}
            <div className="space-y-7">
              <Question title={t("Welke palen?")}>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {options.map((o) => (
                    <OptionCard
                      key={o.handle}
                      active={o.handle === product.handle}
                      onClick={() => setLine(line.id, { handle: o.handle, variantId: null, saver: "none" })}
                      title={o.kind === "kastanje-postsaver" ? t("Kastanje paal met postsaver") : tr(o.title)}
                      note={t("vanaf {0}/stuk", formatPrice(Math.min(...o.poles.map((x) => x.price))))}
                    />
                  ))}
                </div>
              </Question>
              <Question title={isSquarePost(product.kind) ? t("Lengte & dikte") : t("Lengte & diameter")}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {product.poles.map((x) => (
                    <OptionCard
                      key={x.variantId}
                      active={x.variantId === p?.pole.variantId}
                      onClick={() => setLine(line.id, { variantId: x.variantId })}
                      title={`${x.length} cm · ${poleSize(product.kind, x.diameter)}`}
                      note={t("{0}/stuk{1}", formatPrice(x.price), tr(soldOutSuffix(x.available)))}
                    />
                  ))}
                </div>
                {p && !p.pole.available && <OrderNote handle={product.handle} />}
              </Question>
              <Question title={t("Aantal")}>
                <Stepper label={t("Aantal palen")} value={p?.count ?? 0} onChange={(v) => setLine(line.id, { count: v })} />
              </Question>
              {saver && hasSaverOptions(saver) && (
                <Question title={t("Postsaver?")} hint={t("Een postsaver beschermt de paal tegen rot in de grond, waar een paal het snelst slijt.")}>
                  <SaverChoice mode={line.saver} onMode={(mode) => setLine(line.id, { saver: mode })} saver={saver} />
                </Question>
              )}
            </div>
          </section>
        );
      })}

      <button
        type="button"
        onClick={() =>
          update((s) => ({
            ...s,
            poles: [...s.poles, { id: newId(), handle: options[0]?.handle ?? "", variantId: null, count: 1, saver: "none" }],
          }))
        }
        className="inline-flex items-center gap-2 rounded-full border border-dashed border-accent px-5 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/5"
      >
        <Plus className="h-4 w-4" />{" "}{t("Andere palen (andere soort of hoogte)")}</button>
    </div>
  );
}

/* 6. Poort ---------------------------------------------------------- */

function gateFrom(data: CalculatorData, handle: string): number | null {
  if (handle === CUSTOM_GATE) return Math.min(...CUSTOM_GATE_TABLE.map((r) => r.prices[0]));
  const g = data.gates.find((x) => x.handle === handle);
  const prices = g?.sizes.filter((s) => s.available).map((s) => s.price) ?? [];
  return prices.length ? Math.min(...prices) : null;
}

/** Postsaver on posts: none, fitted by Natuurhout (surcharge per post), or loose to fit yourself. */
function SaverChoice({
  mode,
  onMode,
  saver,
  diameter,
}: {
  mode: SaverMode;
  onMode: (m: SaverMode) => void;
  saver: PostSaver;
  /** Posts that come with a gate: their diameter is the customer's pick. */
  diameter?: { value: string; onChange: (key: string) => void; saverFor: (key: string) => PostSaver };
}) {
  const { t } = useT();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Chip active={mode === "none"} onClick={() => onMode("none")}>{t("Zonder postsaver")}</Chip>
        {saver.mounted !== null && (
          <Chip active={mode === "mounted"} onClick={() => onMode("mounted")}>{t("Aangebracht door ons{0}", diameter ? "" : " " + t("(+{0}/paal)", formatPrice(saver.mounted)))}
          </Chip>
        )}
        {saver.loose && (
          <Chip active={mode === "loose"} onClick={() => onMode("loose")}>{t("Los, zelf aanbrengen{0}", diameter ? "" : " " + t("({0}/paal)", formatPrice(saver.loose.opt.price)))}
          </Chip>
        )}
      </div>
      {mode !== "none" && diameter && (
        <div>
          <p className="text-sm font-medium text-ink/80">{t("Diameter van de poortpalen")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {POSTSAVER_KEYS.map((key) => {
              const option = diameter.saverFor(key);
              const price = mode === "loose" ? option.loose?.opt.price : option.mounted;
              return price === undefined || price === null ? null : (
                <Chip key={key} active={diameter.value === key} onClick={() => diameter.onChange(key)}>{t("ø{0} ({1}{2}/paal)", key, mode === "loose" ? "" : "+", formatPrice(price))}</Chip>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function GateEditor({ data, gate, index, total, set, remove }: {
  data: CalculatorData;
  gate: Gate;
  index: number;
  total: number;
  set: (patch: Partial<Gate>) => void;
  remove: () => void;
}) {
  const { t, tr, rich } = useT();
  const option = gateOption(data, gate);
  const isCustom = gate.handle === CUSTOM_GATE;
  const size = gateSize(data, gate);
  const heights = option ? [...new Set(option.sizes.map((s) => s.height).filter((h): h is number => h !== null))] : [];
  const activeHeight = heights.includes(gate.height ?? -1) ? gate.height : null;
  const widthOptions = option ? option.sizes.filter((s) => (heights.length ? s.height === activeHeight : true)) : [];
  const customError =
    isCustom && (gate.customWidth || gate.customHeight)
      ? validateCustomGate(parseFloat(gate.customWidth.replace(",", ".")), parseFloat(gate.customHeight.replace(",", ".")))
      : null;
  const pole = !postsIncluded(data, gate) ? gatePoleResolved(data, gate) : null;
  const poleSaver = pole ? postSaverFor(data, pole.product.kind, pole.pole) : null;
  const hw = option?.fieldGate ? data.fieldGateHardware : null;
  const latch = fieldGateLatch(data, gate);

  const pickType = (handle: string) =>
    set({ handle, height: null, variantId: null, customWidth: "", customHeight: "", saver: "none", poleHandle: null, poleVariantId: null, hinges: true, latch: null, groundPins: 0, black: false });

  // The order of data.gates (GATE_SOURCES), with the maatwerkpoort right after the geschroefde poort.
  const custom = { handle: CUSTOM_GATE, title: "Kastanje premium maatwerkpoort", image: "/fotos/web/dubbele-maatwerkpoort.jpg", note: "uw eigen maten · incl. palen en beslag" };
  const typeCards = data.gates.flatMap((g) => {
    const card = {
      handle: g.handle,
      title: g.title,
      image: g.image,
      note: g.postsIncluded ? "incl. 2 poortpalen en beslag" : g.fieldGate ? "palen en beslag apart" : "incl. beslag, palen apart",
    };
    return g.handle === "kastanje-poort-geschroefd" ? [card, custom] : [card];
  });
  if (!typeCards.includes(custom)) typeCards.splice(Math.min(2, typeCards.length), 0, custom);

  return (
    <section className={total > 1 || index > 0 ? "rounded-xl border border-line p-4 sm:p-5" : ""}>
      {(total > 1 || index > 0) && (
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">{t("Poort {0}", index + 1)}</h3>
          <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-red-700">
            <Trash2 className="h-4 w-4" />{" "}{t("Verwijderen")}</button>
        </div>
      )}
      <div className="space-y-7">
        <Question title={t("Welke poort?")}>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {typeCards.map((card) => {
              const from = gateFrom(data, card.handle);
              return (
                <button
                  key={card.handle}
                  type="button"
                  aria-pressed={gate.handle === card.handle}
                  onClick={() => pickType(card.handle)}
                  className={`flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${
                    gate.handle === card.handle ? "border-accent ring-2 ring-accent" : "border-brand/15 hover:border-accent"
                  }`}
                >
                  <span className="relative block aspect-[4/3] w-full bg-brand-soft">
                    {card.image && <Image src={card.image} alt="" fill sizes="(max-width: 1024px) 50vw, 200px" className="object-cover" />}
                  </span>
                  <span className="block p-3">
                    <span className="block text-sm font-semibold leading-snug text-ink">{tr(card.title)}</span>
                    {from !== null && <span className="block text-xs text-ink/60">{t("vanaf {0}", formatPrice(from))}</span>}
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink/50">{tr(card.note)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Question>

        {gate.handle && (
          <>
            {isCustom ? (
              <Question
                title={t("Uw maten")}
                hint={t("Breedte tot {0}, hoogte tot {1}.{2}", formatMeters(CUSTOM_GATE_MAX_WIDTH), formatMeters(CUSTOM_GATE_MAX_HEIGHT), gate.leaves === 2 ? " " + t("Bij een dubbele poort: de breedte van één vleugel.") + "" : "")}
              >
                <div className="grid max-w-md grid-cols-2 gap-3">
                  {(["customWidth", "customHeight"] as const).map((key) => (
                    <label key={key} className="text-sm font-medium text-ink">
                      {key === "customWidth" ? t("Breedte (cm)") : t("Hoogte (cm)")}
                      <input
                        type="number"
                        inputMode="numeric"
                        min={CUSTOM_GATE_MIN}
                        max={key === "customWidth" ? CUSTOM_GATE_MAX_WIDTH : CUSTOM_GATE_MAX_HEIGHT}
                        placeholder={key === "customWidth" ? t("bv. 150") : t("bv. 120")}
                        value={gate[key]}
                        onChange={(e) => set({ [key]: e.target.value })}
                        aria-invalid={Boolean(customError)}
                        className="mt-1.5 w-full rounded-xl border border-line px-4 py-2.5 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                      />
                    </label>
                  ))}
                </div>
                {customError && <p className="mt-2 text-sm font-medium text-red-700">{tr(customError)}</p>}
                {size && !customError && (
                  <p className="mt-2 text-sm text-ink/70">
                    {size.price !== null ? <>{rich(t("Richtprijs: <0>{0}</0> per vleugel — {1}.", formatPrice(size.price), tr(size.detail ?? "")), (c) => <strong>{c}</strong>)}</> : <>{rich(t("Deze maat valt buiten onze prijslijst: <0>prijs op aanvraag</0>."), (c) => <strong>{c}</strong>)}</>}
                  </p>
                )}
              </Question>
            ) : (
              option && option.sizes.length > 1 && (
                <>
                  {heights.length > 0 && (
                    <Question title={t("Welke hoogte?")}>
                      <div className="flex flex-wrap gap-2">
                        {heights.map((h) => (
                          <Chip
                            key={h}
                            active={h === activeHeight}
                            onClick={() => set({ height: h, variantId: null })}
                          >
                            {h} cm
                          </Chip>
                        ))}
                      </div>
                    </Question>
                  )}
                  {(heights.length === 0 || activeHeight !== null) && (
                    <Question title={t("Welke breedte?")}>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {widthOptions.map((s) => (
                          <OptionCard
                            key={s.variantId}
                            active={s.variantId === gate.variantId}
                            onClick={() => set({ variantId: s.variantId })}
                            title={t("{0} cm breed", s.width)}
                            note={`${formatPrice(s.price)}${tr(soldOutSuffix(s.available))}`}
                          />
                        ))}
                      </div>
                      {size && !size.available && gate.handle && <OrderNote handle={gate.handle} />}
                    </Question>
                  )}
                </>
              )
            )}
            {option && option.sizes.length === 1 && (
              <p className="text-sm text-ink/70">{t("Standaardmaat — {0}.", formatPrice(option.sizes[0].price))}</p>
            )}

            <Question title={t("Enkele of dubbele poort?")} hint={gate.leaves === 2 ? t("Een dubbele poort bestaat uit 2 vleugels van de gekozen maat.") : undefined}>
              <div className="flex flex-wrap gap-2">
                <Chip active={gate.leaves === 1} onClick={() => set({ leaves: 1 })}>{t("Enkele poort")}</Chip>
                <Chip active={gate.leaves === 2} onClick={() => set({ leaves: 2 })}>{t("Dubbele poort")}</Chip>
              </div>
            </Question>

            <Question
              title={gate.leaves === 1 ? t("Draairichting enkele poort") : t("Draairichting dubbele poort")}
              hint={gate.leaves === 1 ? t("Bovenaanzicht, gezien vanaf de straat. Kies aan welke kant de scharnieren komen.") : t("Bovenaanzicht, gezien vanaf de straat.")}
            >
              {gate.leaves === 1 ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {(["rechts", "links"] as const).map((side, i) => (
                    <button
                      key={side}
                      type="button"
                      aria-pressed={gate.hinge === side}
                      onClick={() => set({ hinge: side })}
                      className={`overflow-hidden rounded-xl border text-left transition-colors ${
                        gate.hinge === side ? "border-accent ring-2 ring-accent" : "border-brand/15 hover:border-accent"
                      }`}
                    >
                      <GateSwing type={side} />
                      <span className="flex items-start gap-2.5 p-2.5 sm:items-center sm:gap-3 sm:p-3">
                        <span
                          aria-hidden
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${gate.hinge === side ? "border-accent" : "border-ink/30"}`}
                        >
                          {gate.hinge === side && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-ink">{t("Type {0} – {1} enkel", i + 1, tr(side))}</span>
                          <span className="block text-xs text-ink/60">{t("Scharnieren {0}, gezien vanaf de straat", tr(side))}</span>
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="max-w-sm overflow-hidden rounded-xl border border-brand/15">
                  <GateSwing type="dubbel" />
                  <p className="p-3 text-sm text-ink/70">{t("Beide vleugels draaien naar binnen open, de sluiting zit in het midden.")}</p>
                </div>
              )}
              <div className="mt-4 rounded-xl bg-brand-soft/60 p-4 text-sm text-ink/75">
                <p>
                  {rich(t("<0>Standaard draait de poort naar binnen open</0>, weg van de straat: zo zitten de scharnieren en de sluiting."), (c) => <strong className="text-ink">{c}</strong>)}</p>
                <label className="mt-2.5 flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={gate.opens === "buiten"}
                    onChange={(e) => set({ opens: e.target.checked ? "buiten" : "binnen" })}
                    className="mt-0.5 h-4 w-4 accent-[#B05E10]"
                  />
                  <span>{rich(t("De poort moet naar buiten opendraaien. <0>We bespreken dan per mail of telefoon hoe we dat het best doen.</0>"), (c) => <span className="text-ink/60">{c}</span>)}
                  </span>
                </label>
              </div>
            </Question>

            {postsIncluded(data, gate) ? (
              <Question
                title={t("Poortpalen voorzien van een postsaver?")}
                hint={t("De {0} kastanje poortpalen zijn inbegrepen. Een postsaver beschermt de paal tegen rot in de grond.", POSTS_PER_GATE)}
              >
                <SaverChoice
                  mode={gate.saver}
                  onMode={(saver) => set({ saver })}
                  saver={includedPostSaver(data, gate.saverKey)}
                  diameter={{ value: gate.saverKey, onChange: (saverKey) => set({ saverKey }), saverFor: (key) => includedPostSaver(data, key) }}
                />
              </Question>
            ) : (
              pole && (
                <Question title={t("Poortpalen")} hint={t("{0} palen per poort, ook bij een dubbele poort.{1}", POSTS_PER_GATE, option?.fieldGate ? " " + t("Voor veldpoorten raden we vierkante eiken palen aan.") + "" : gate.handle === "robinia-poort" ? " " + t("Voor de robinia poort raden we gezaagde robinia palen aan.") + "" : "")}>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {data.gatePoles.map((o) => (
                        <Chip key={o.handle} active={o.handle === pole.product.handle} onClick={() => set({ poleHandle: o.handle, poleVariantId: null, saver: "none" })}>
                          {tr(o.title)}
                        </Chip>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {pole.product.poles.map((x) => (
                        <OptionCard
                          key={x.variantId}
                          active={x.variantId === pole.pole.variantId}
                          onClick={() => set({ poleVariantId: x.variantId })}
                          title={`${x.length} cm · ${poleSize(pole.product.kind, x.diameter)}`}
                          note={t("{0}/stuk{1}", formatPrice(x.price), tr(soldOutSuffix(x.available)))}
                        />
                      ))}
                    </div>
                    {!pole.pole.available && <OrderNote handle={pole.product.handle} />}
                    {poleSaver && hasSaverOptions(poleSaver) && (
                      <div>
                        <p className="text-sm font-medium text-ink/80">{t("Poortpalen voorzien van een postsaver?")}</p>
                        <div className="mt-2">
                          <SaverChoice mode={gate.saver} onMode={(saver) => set({ saver })} saver={poleSaver} />
                        </div>
                      </div>
                    )}
                  </div>
                </Question>
              )
            )}

            {hw ? (
              <Question title={t("Beslag")} hint={t("Veldpoorten worden zonder hang- en sluitwerk verkocht. Kies wat u nodig heeft.")}>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-ink/80">{t("Scharnieren")}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Chip active={gate.hinges} onClick={() => set({ hinges: true })}>
                        {t("{0} ({1} per vleugel)", tr(hw.hinges.title), formatPrice(hw.hinges.price))}</Chip>
                      <Chip active={!gate.hinges} onClick={() => set({ hinges: false, black: false })}>{t("Geen scharnieren")}</Chip>
                    </div>
                  </div>
                  {hw.latches.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-ink/80">{t("Sluiting")}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {hw.latches.map((l) => (
                          <Chip key={l.variantId} active={latch?.variantId === l.variantId} onClick={() => set({ latch: l.variantId })}>
                            {tr(l.title)} ({formatPrice(l.price)}{l.available ? "" : t(", op bestelling")})
                          </Chip>
                        ))}
                        <Chip active={gate.latch === "none"} onClick={() => set({ latch: "none" })}>{t("Geen sluiting")}</Chip>
                      </div>
                    </div>
                  )}
                  {hw.groundPin && (
                    <div>
                      <p className="text-sm font-medium text-ink/80">
                        {tr(hw.groundPin.title)} <span className="font-normal text-ink/55">{t("({0}/stuk — zet de poort vast in open of gesloten stand)", formatPrice(hw.groundPin.price))}</span>
                      </p>
                      <div className="mt-2">
                        <Stepper label={t("Aantal grondpennen")} value={gate.groundPins} max={4} onChange={(v) => set({ groundPins: v })} />
                      </div>
                    </div>
                  )}
                  {gate.hinges && (
                    <div>
                      <p className="text-sm font-medium text-ink/80">{t("Kleur")}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Chip active={!gate.black} onClick={() => set({ black: false })}>{t("Verzinkt")}</Chip>
                        <Chip active={gate.black} onClick={() => set({ black: true })}>{t("Zwart (+{0} per vleugel)", formatPrice(BLACK_HARDWARE_SURCHARGE))}</Chip>
                      </div>
                    </div>
                  )}
                </div>
              </Question>
            ) : (
              <Question title={t("Beslag")} hint={t("Verzinkt hang- en sluitwerk is inbegrepen.")}>
                <div className="flex flex-wrap gap-2">
                  <Chip active={!gate.black} onClick={() => set({ black: false })}>{t("Standaard verzinkt")}</Chip>
                  <Chip active={gate.black} onClick={() => set({ black: true })}>{t("Zwart beslag (+{0} per vleugel)", formatPrice(BLACK_HARDWARE_SURCHARGE))}</Chip>
                </div>
              </Question>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export function PoortStep({ data, state, update }: StepProps) {
  const { t } = useT();
  const setGate = (id: number, patch: Partial<Gate>) =>
    update((s) => ({ ...s, gates: s.gates.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  const onlyFence = !state.types.includes("poorten") && !state.types.includes("cleftfield");
  return (
    <div className="space-y-6">
      {state.gates.length === 0 && (
        <div className="rounded-xl bg-brand-soft/60 p-4 text-sm text-ink/80">
          {onlyFence ? t("Wilt u een poort in uw afsluiting? Voeg er een toe, of ga verder zonder poort.") : t("Voeg een poort toe.")}
        </div>
      )}
      {state.gates.map((gate, i) => (
        <GateEditor
          key={gate.id}
          data={data}
          gate={gate}
          index={i}
          total={state.gates.length}
          set={(patch) => setGate(gate.id, patch)}
          remove={() => update((s) => ({ ...s, gates: s.gates.filter((g) => g.id !== gate.id) }))}
        />
      ))}
      <button
        type="button"
        onClick={() => update((s) => ({ ...s, gates: [...s.gates, newGate()] }))}
        className="inline-flex items-center gap-2 rounded-full border border-dashed border-accent px-5 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/5"
      >
        <Plus className="h-4 w-4" /> {state.gates.length ? t("Nog een poort") : t("Poort toevoegen")}
      </button>
    </div>
  );
}

/** Why the gate step cannot be left yet, or null. */
export function gateStepProblem(data: CalculatorData, state: State): string | null {
  for (const [i, gate] of state.gates.entries()) {
    const n = state.gates.length > 1 ? ` ${i + 1}` : "";
    if (!gate.handle) return `Kies welke poort${n} u wilt, of verwijder ze.`;
    if (gate.handle === CUSTOM_GATE) {
      const err = validateCustomGate(parseFloat(gate.customWidth.replace(",", ".")), parseFloat(gate.customHeight.replace(",", ".")));
      if (err) return `Maatwerkpoort${n}: ${err}`;
    } else if (!gateSize(data, gate)) {
      return `Kies de maat van poort${n}.`;
    }
  }
  return null;
}

/* 7. Plantenbakken -------------------------------------------------- */

export function PlantenbakkenStep({ data, state, update }: StepProps) {
  const { t, tr } = useT();
  return (
    <div className="space-y-7">
      {data.planters.map((p) => (
        <Question key={p.handle} title={tr(p.title)}>
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
            {p.sizes.map((z) => (
              <div key={z.variantId} className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{tr(z.title)}</p>
                  <p className="text-xs text-ink/60">{t("{0}/stuk{1}", formatPrice(z.price), tr(soldOutSuffix(z.available)))}</p>
                </div>
                <Stepper
                  label={tr(`${p.title} ${z.title}`)}
                  value={state.planters[z.variantId] ?? 0}
                  onChange={(v) => update((s) => ({ ...s, planters: { ...s.planters, [z.variantId]: v } }))}
                />
              </div>
            ))}
          </div>
          {p.sizes.some((z) => !z.available && (state.planters[z.variantId] ?? 0) > 0) && <OrderNote handle={p.handle} />}
        </Question>
      ))}
    </div>
  );
}

export function plantersProblem(state: State): string | null {
  return Object.values(state.planters).some((q) => q > 0) ? null : "Kies minstens één plantenbak.";
}

/* Products by the piece (Xander, Nov 2026) --------------------------- */

/** The card photo for Plaatsingsmateriaal: the slaghamers (a product photo), else the fallback. */
function typeImage(data: CalculatorData, id: ProductType): string | undefined {
  if (id === "materiaal") return data.picks.materiaal.find((p) => p.handle === "tuin-voorhamer")?.image;
  return undefined;
}

/** Every product of a pick type with all its variants, a quantity per variant. */
/*
 * One collapsible row per product (Xander, Nov 2026): closed it shows the photo,
 * "vanaf" price and what is chosen, so the step stays short; open it lists the
 * sizes with a stepper. Products with something chosen start open.
 */
export function PickStep({ data, state, update, type }: StepProps & { type: PickType }) {
  const { t, tr } = useT();
  const products = data.picks[type];
  const chosen = (p: (typeof products)[number]) => p.sizes.reduce((n, z) => n + (state.picks[z.variantId] ?? 0), 0);
  const [open, setOpen] = useState<Set<string>>(() => new Set(products.filter((p) => chosen(p) > 0).map((p) => p.handle)));
  const toggle = (handle: string) =>
    setOpen((now) => {
      const next = new Set(now);
      if (next.has(handle)) next.delete(handle);
      else next.add(handle);
      return next;
    });
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink/60">{t("Klik op een product om de maten te zien en kies hoeveel stuks u wilt.")}</p>
      {products.map((p) => {
        const isOpen = open.has(p.handle);
        const count = chosen(p);
        const sum = p.sizes.reduce((n, z) => n + (state.picks[z.variantId] ?? 0) * z.price, 0);
        const from = Math.min(...p.sizes.map((z) => z.price));
        const panel = `pick-${p.handle}`;
        return (
          <div key={p.handle} className={`overflow-hidden rounded-xl border bg-white transition ${count > 0 ? "border-accent/60" : "border-line"}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panel}
              onClick={() => toggle(p.handle)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-brand-soft/40"
            >
              {p.image && (
                <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md border border-line bg-[#f0f0f0]">
                  <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{tr(p.title)}</span>
                <span className="block text-xs text-ink/60">
                  {t("{0}{1}/stuk", p.sizes.length > 1 ? t("{0} maten · vanaf", p.sizes.length) + " " : "", formatPrice(from))}</span>
                {count > 0 && (
                  <span className="mt-1 inline-block rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent-deep tabular-nums sm:hidden">
                    {t("{0} st. · {1}", count, formatPrice(sum))}
                  </span>
                )}
              </span>
              {count > 0 && (
                <span className="hidden shrink-0 rounded-full sm:inline-block bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent-deep tabular-nums">
                  {t("{0} st. · {1}", count, formatPrice(sum))}
                </span>
              )}
              <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-ink/50 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
              <div id={panel} className="border-t border-line">
                <div className={`grid gap-px bg-line ${p.sizes.length > 3 ? "md:grid-cols-2 md:[&>*:last-child:nth-child(odd)]:col-span-2" : ""}`}>
                  {p.sizes.map((z) => {
                    const photo = variantPhoto(p.handle, z.variantId);
                    const label = z.title === "Default Title" ? p.title : z.title;
                    return (
                      <div key={z.variantId} className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-2.5">
                        <div className="flex min-w-0 items-center gap-3">
                          {photo && (
                            <span className="relative h-10 w-[3.25rem] shrink-0 overflow-hidden rounded-md border border-line bg-[#f0f0f0]">
                              <Image src={photo.src} alt="" fill sizes="52px" className="object-cover" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">{label}</p>
                            <p className="text-xs text-ink/60">
                              {t("{0}/stuk{1}", formatPrice(z.price), tr(soldOutSuffix(z.available)))}
                            </p>
                          </div>
                        </div>
                        <Stepper
                          label={tr(`${p.title} ${label}`)}
                          value={state.picks[z.variantId] ?? 0}
                          onChange={(v) => update((s) => ({ ...s, picks: { ...s.picks, [z.variantId]: v } }))}
                        />
                      </div>
                    );
                  })}
                </div>
                {p.sizes.some((z) => !z.available && (state.picks[z.variantId] ?? 0) > 0) && (
                  <div className="border-t border-line px-4 py-3">
                    <OrderNote handle={p.handle} />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      <p className="pt-2 text-xs text-ink/55">{t("{0}: de prijzen zijn per stuk, incl. btw.", tr(PICK_LABEL[type]))}</p>
    </div>
  );
}
