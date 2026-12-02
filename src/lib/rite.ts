import type { LucideIcon } from "lucide-react";
import {
  AudioLines,
  Droplets,
  Feather,
  Flame,
  Heart,
  HeartPulse,
  Moon,
  Mountain,
  Sprout,
  Sun,
  TreePine,
  Wind,
} from "lucide-react";

export type LifeElement = {
  id: string;
  name: string;
  gloss: string;
  icon: LucideIcon;
  orbit: "a" | "b" | "c";
};

export type RiteLine = {
  id: string;
  part: string;
  mark: string;
  text: string;
  gloss?: string;
  speak: string;
};

export const LIFE: LifeElement[] = [
  { id: "mvura", name: "Mvura", gloss: "Water", icon: Droplets, orbit: "a" },
  { id: "ivhu", name: "Ivhu", gloss: "Earth", icon: Mountain, orbit: "a" },
  { id: "moto", name: "Moto", gloss: "Fire", icon: Flame, orbit: "a" },
  { id: "mhepo", name: "Mhepo", gloss: "Air", icon: Wind, orbit: "a" },
  { id: "muti", name: "Muti", gloss: "Wood", icon: TreePine, orbit: "b" },
  { id: "mbeu", name: "Mbeu", gloss: "Seed", icon: Sprout, orbit: "b" },
  { id: "zuva", name: "Zuva", gloss: "Sun", icon: Sun, orbit: "b" },
  { id: "mwedzi", name: "Mwedzi", gloss: "Moon", icon: Moon, orbit: "b" },
  { id: "fema", name: "Fema", gloss: "Breath", icon: AudioLines, orbit: "c" },
  { id: "ropa", name: "Ropa", gloss: "Blood", icon: HeartPulse, orbit: "c" },
  { id: "moyo", name: "Moyo", gloss: "Heart", icon: Heart, orbit: "c" },
  { id: "mweya", name: "Mweya", gloss: "Spirit", icon: Feather, orbit: "c" },
];

const approach = [
  "Mwari.",
  "Mudzimu Unoyera.",
  "I come by faith, not by force.",
  "I stand on the path. I do not leave it.",
  "Water to the left. Water to the right.",
  "Roots beneath me. Light above me.",
  "MWARINDIMWARI.",
];

const bloodline = [
  "I call the Masawi bloodline, the living and the gone.",
  "By name, by blood, by memory, by breath.",
  "From near ground and from far ground.",
  "From this year and from years already closed.",
  "Souls, I ask peace. Names, I ask keeping.",
  "Come under this one holy tree.",
  "Stand inside the green rings, not outside them.",
  "Be covered by every tree that remembers the earth.",
  "Be held, and do not be lost.",
];

const ask = ["Shelter.", "Mercy.", "Life kept in grace, not in fear."];

const answer = [
  "The tree does not forget.",
  "The water does not refuse the root.",
  "MWARINDIMWARI.",
];

const shelter = [
  "Roots lock around this circle.",
  "Bark stands between them and harm.",
  "Leaves turn away the storm.",
  "Falls wash what should not cling.",
  "The path remains open and clear.",
  "The rings stay whole.",
  "No name of Masawi is dropped.",
  "The living are guarded.",
  "The departed are kept in peace.",
];

const seal = [
  "I do not curse the living.",
  "I do not bind a human enemy.",
  "I ask only cover, mercy, and remembrance.",
  "Under this tree the line is gathered in prayer.",
  "What has died is honored, not used.",
  "Faith remains. Love remains.",
  "MWARINDIMWARI.",
];

const prayer = [
  "Mwari, Mudzimu Unoyera, hear this faith.",
  "Hold the Masawi line under the holy tree.",
  "Let water, earth, fire, air, wood, and breath stay near.",
  "Guard the living. Keep the departed in peace.",
  "Let no name be lost to forgetfulness.",
  "I ask mercy. I do not command the dead.",
  "MWARINDIMWARI.",
];

/** Traditional Soko Mukanya clan praise, with a published English gloss. */
const mukanya: Array<[string, string]> = [
  ["Ewoi Soko,", "Thank you, Soko"],
  ["Vhudzijena, Mukanya", "White-hair, the Pompous one"],
  ["Hekanhi Mbereka", "Thank you, Bearer of Children"],
  ["Makwiramiti, mahomu-homu", "Tree-climber, one who always barks"],
  ["Vanopona nekuba", "Those who survive by stealing"],
  ["Vanamushamba negore", "Those who bathe only once a year"],
  ["Makumbo mana muswe weshanu", "Four legs, the tail being the fifth"],
  ["Hekani Soko yangu yiyi", "Thank you very much, my dear Soko"],
  ["Vakaera mutupo umwe nashe", "Those who share a totem with the chief"],
  ["Vana VaPfumojena", "The descendants of Pfumojena"],
  ["Vakabva Guruuswa", "Those who came from Guruuswa"],
  ["Soko Mbire yaSvosve", "Soko Mbire of Svosve"],
  ["Vanobva Hwedza", "Those who come from Hwedza"],
  ["Vapfuri vemhangura", "The iron-smelters"],
  ["VekuMatonjeni vanaisi vemvura", "The rain-makers of Matonjeni"],
  ["Zvaitwa matarira vari mumabwe", "The alert one, those in the rocks"],
  ["Mhanimani tonodya, svosve tichobovera", "We eat centipedes and ants"],
  ["Maita zvenyu rudzi rukuru", "Thank you, great lineage"],
  ["Matangakugara", "The original inhabitants"],
  ["Vakawana ushe neuchenjeri", "Chieftainship won by shrewdness"],
  ["Vakufamba hujeukidza kwandabva", "The one who looks back when moving"],
  ["Pagerwe rinongova jemedzanwa", "Wherever they settle, quarrel follows"],
  ["Kugara hukwenya-kwenya", "When seated, always scratching"],
  ["Vari mawere maramba kurimba", "Cliff-dwellers who refused to till"],
  ["Vamazvikongonyadza kufamba hukanyaira", "The one who walks proudly"],
  ["Zvibwezvitedza, zvinotedzera vari kure", "Slippery rocks to those from afar"],
  ["Asi vari padyo vachitamba nazvo", "Friendly to those who are near"],
  ["Zvaitwa mukanya rudzi rusina chiramwa", "A lineage that does not refuse a task"],
  ["Maita vari Makoromokwa, Mugarandaguta", "Steep cliffs; rest only when full"],
  ["Aiwa zvaonekwa Vhudzijena", "Your kindness has been seen, White-hair"],
];

export function matrixRung(depth: number): string {
  const n = Math.max(1, depth);
  const show = Math.min(n, 12);
  const tail = n > 12 ? "…" : "";
  const piece = (digit: string) => digit.repeat(show) + tail;
  const left = `${piece("7")}-${piece("9")}-${piece("3")}`;
  const right =
    n === 2
      ? `${piece("3")}-${piece("7")}-${piece("9")}`
      : `${piece("3")}-${piece("9")}-${piece("7")}`;
  return `${left}  ${right}`;
}

export const RISING_PHRASE = "marangwanda achamuka chera pasi atanga atanga";

export const CALL_NAMES = [
  "Masawi",
  "Mukanya",
  "Mambo Svosve",
  "Chirombe",
  "Makwengura",
  "Masawi",
  "Masarura",
];

export const NAME_CALL = CALL_NAMES.flatMap((name) => [name, name, name]);

const decree = [
  "Faith. Destination. Manifestation.",
  "By the anointing in me.",
  "By the blood I carry.",
  "By the truth I speak.",
  "Manifestation of this decree, declaration, prayer, and matrix is the word spoken here.",
  "Breath one.",
  "Breath two.",
  "I call all members of the Masawi bloodline by blood, not by name.",
  "The blood connected to Mukanya.",
  "7-9-3  3-9-7. The count passes time and does not close.",
];
function block(part: string, mark: string, lines: string[]): RiteLine[] {
  return lines.map((text, i) => ({
    id: `${part}-${i + 1}`,
    part,
    mark: `${mark} · ${i + 1}/${lines.length}`,
    text,
    speak: text,
  }));
}

const matrixLines = Array.from({ length: 8 }, (_, i) => matrixRung(i + 1));

export const PRAYER_GOAL = 1200;

export const LORDS_PRAYER = [
  "Our Father, who art in heaven, hallowed be thy name.",
  "Thy kingdom come. Thy will be done on earth, as it is in heaven.",
  "Give us this day our daily bread.",
  "And forgive us our trespasses, as we forgive those who trespass against us.",
  "And lead us not into temptation, but deliver us from evil.",
  "For thine is the kingdom, the power, and the glory, for ever and ever. Amen.",
];

export const LINES: RiteLine[] = [
  ...block("Marangwanda", "Phrase", [RISING_PHRASE, RISING_PHRASE, RISING_PHRASE]),
  ...block("By blood", "Call", [
    "Breath one.",
    "Breath two.",
    "I call all members of the Masawi bloodline by blood, not by name.",
    "The blood connected to Mukanya.",
  ]),
  ...NAME_CALL.map((text, i) => ({
    id: `name-${i + 1}`,
    part: "The names",
    mark: `Call · ${i + 1}/${NAME_CALL.length}`,
    text,
    speak: text,
  })),
  ...block("The matrix", "7-9-3", matrixLines),
  ...block("Decree", "Faith", decree),
  ...block("Approach", "7", approach),
  ...block("The bloodline", "9", bloodline),
  ...block("The ask", "3", ask),
  ...block("Spoken back", "3", answer),
  ...block("The shelter", "9", shelter),
  ...block("The seal", "7", seal),
  ...mukanya.map(([text, gloss], i) => ({
    id: `mukanya-${i + 1}`,
    part: "Soko Mukanya",
    mark: `Totem · ${i + 1}/${mukanya.length}`,
    text,
    gloss,
    speak: text,
  })),
  ...block("Prayer", "7", prayer),
];
