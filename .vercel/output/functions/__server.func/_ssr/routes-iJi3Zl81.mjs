import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as Download, a as TreePine, c as Play, d as Moon, f as Heart, g as Droplets, h as Feather, l as Pause, m as Flame, n as VolumeX, o as Sun, p as HeartPulse, r as Volume2, s as Sprout, t as Wind, u as Mountain, v as Copy, y as AudioLines } from "../_libs/lucide-react.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-iJi3Zl81.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var COUNT = 1e5;
function MemberField() {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const px = new Float32Array(COUNT);
		const py = new Float32Array(COUNT);
		const ang = new Float32Array(COUNT);
		for (let i = 0; i < COUNT; i += 1) {
			if (i % 4 === 0) {
				px[i] = Math.random();
				py[i] = Math.random() * .2;
			} else {
				const t = Math.random() * Math.PI * 2;
				const r = .18 + Math.random() * .42;
				px[i] = .5 + Math.cos(t) * r * .52;
				py[i] = .48 + Math.sin(t) * r * .38;
			}
			ang[i] = Math.random() * Math.PI * 2;
		}
		let frame = 0;
		let raf = 0;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const resize = () => {
			const dpr = 1;
			canvas.width = Math.floor(window.innerWidth * dpr);
			canvas.height = Math.floor(window.innerHeight * dpr);
		};
		resize();
		window.addEventListener("resize", resize);
		const draw = () => {
			const w = canvas.width;
			const h = canvas.height;
			const reduceMotion = reduce;
			ctx.globalCompositeOperation = "destination-out";
			ctx.fillStyle = "rgba(0,0,0,0.22)";
			ctx.fillRect(0, 0, w, h);
			ctx.globalCompositeOperation = "source-over";
			const cx = w * .5;
			const cy = h * .46;
			ctx.beginPath();
			for (let i = 0; i < COUNT; i += 1) {
				if (!reduceMotion) {
					ang[i] += .01 + i % 5 * .0015;
					const x = px[i] * w;
					const y = py[i] * h;
					const dx = cx - x;
					const dy = cy - y;
					px[i] += dx / w * .01 + Math.cos(ang[i]) * .0014;
					py[i] += dy / h * .01 + Math.sin(ang[i]) * .0011;
					if (dx * dx + dy * dy < 676) {
						if (i % 3 === 0) {
							px[i] = Math.random();
							py[i] = Math.random() * .12;
						} else {
							const t = Math.random() * Math.PI * 2;
							px[i] = .5 + Math.cos(t) * .49;
							py[i] = .15 + Math.sin(t) * .12;
						}
					}
				}
				if (i % 2 === frame % 2) ctx.rect(px[i] * w, py[i] * h, 1.4, 1.4);
			}
			ctx.fillStyle = frame % 2 === 0 ? "rgba(125, 255, 176, 0.8)" : "rgba(232, 197, 106, 0.75)";
			ctx.fill();
			frame += 1;
			raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", resize);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "pointer-events-none absolute inset-0 h-full w-full",
		"aria-hidden": true
	});
}
var LIFE = [
	{
		id: "mvura",
		name: "Mvura",
		gloss: "Water",
		icon: Droplets,
		orbit: "a"
	},
	{
		id: "ivhu",
		name: "Ivhu",
		gloss: "Earth",
		icon: Mountain,
		orbit: "a"
	},
	{
		id: "moto",
		name: "Moto",
		gloss: "Fire",
		icon: Flame,
		orbit: "a"
	},
	{
		id: "mhepo",
		name: "Mhepo",
		gloss: "Air",
		icon: Wind,
		orbit: "a"
	},
	{
		id: "muti",
		name: "Muti",
		gloss: "Wood",
		icon: TreePine,
		orbit: "b"
	},
	{
		id: "mbeu",
		name: "Mbeu",
		gloss: "Seed",
		icon: Sprout,
		orbit: "b"
	},
	{
		id: "zuva",
		name: "Zuva",
		gloss: "Sun",
		icon: Sun,
		orbit: "b"
	},
	{
		id: "mwedzi",
		name: "Mwedzi",
		gloss: "Moon",
		icon: Moon,
		orbit: "b"
	},
	{
		id: "fema",
		name: "Fema",
		gloss: "Breath",
		icon: AudioLines,
		orbit: "c"
	},
	{
		id: "ropa",
		name: "Ropa",
		gloss: "Blood",
		icon: HeartPulse,
		orbit: "c"
	},
	{
		id: "moyo",
		name: "Moyo",
		gloss: "Heart",
		icon: Heart,
		orbit: "c"
	},
	{
		id: "mweya",
		name: "Mweya",
		gloss: "Spirit",
		icon: Feather,
		orbit: "c"
	}
];
var approach = [
	"Mwari.",
	"Mudzimu Unoyera.",
	"I come by faith, not by force.",
	"I stand on the path. I do not leave it.",
	"Water to the left. Water to the right.",
	"Roots beneath me. Light above me.",
	"MWARINDIMWARI."
];
var bloodline = [
	"I call the Masawi bloodline, the living and the gone.",
	"By name, by blood, by memory, by breath.",
	"From near ground and from far ground.",
	"From this year and from years already closed.",
	"Souls, I ask peace. Names, I ask keeping.",
	"Come under this one holy tree.",
	"Stand inside the green rings, not outside them.",
	"Be covered by every tree that remembers the earth.",
	"Be held, and do not be lost."
];
var ask = [
	"Shelter.",
	"Mercy.",
	"Life kept in grace, not in fear."
];
var answer = [
	"The tree does not forget.",
	"The water does not refuse the root.",
	"MWARINDIMWARI."
];
var shelter = [
	"Roots lock around this circle.",
	"Bark stands between them and harm.",
	"Leaves turn away the storm.",
	"Falls wash what should not cling.",
	"The path remains open and clear.",
	"The rings stay whole.",
	"No name of Masawi is dropped.",
	"The living are guarded.",
	"The departed are kept in peace."
];
var seal = [
	"I do not curse the living.",
	"I do not bind a human enemy.",
	"I ask only cover, mercy, and remembrance.",
	"Under this tree the line is gathered in prayer.",
	"What has died is honored, not used.",
	"Faith remains. Love remains.",
	"MWARINDIMWARI."
];
var prayer = [
	"Mwari, Mudzimu Unoyera, hear this faith.",
	"Hold the Masawi line under the holy tree.",
	"Let water, earth, fire, air, wood, and breath stay near.",
	"Guard the living. Keep the departed in peace.",
	"Let no name be lost to forgetfulness.",
	"I ask mercy. I do not command the dead.",
	"MWARINDIMWARI."
];
/** Traditional Soko Mukanya clan praise, with a published English gloss. */
var mukanya = [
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
	["Aiwa zvaonekwa Vhudzijena", "Your kindness has been seen, White-hair"]
];
function matrixRung(depth) {
	const n = Math.max(1, depth);
	const show = Math.min(n, 12);
	const tail = n > 12 ? "…" : "";
	const piece = (digit) => digit.repeat(show) + tail;
	return `${`${piece("7")}-${piece("9")}-${piece("3")}`}  ${n === 2 ? `${piece("3")}-${piece("7")}-${piece("9")}` : `${piece("3")}-${piece("9")}-${piece("7")}`}`;
}
var RISING_PHRASE = "marangwanda achamuka chera pasi atanga atanga";
var NAME_CALL = [
	"Masawi",
	"Mukanya",
	"Mambo Svosve",
	"Chirombe",
	"Makwengura",
	"Masawi",
	"Masarura"
].flatMap((name) => [
	name,
	name,
	name
]);
var decree = [
	"Faith. Destination. Manifestation.",
	"By the anointing in me.",
	"By the blood I carry.",
	"By the truth I speak.",
	"Manifestation of this decree, declaration, prayer, and matrix is the word spoken here.",
	"Breath one.",
	"Breath two.",
	"I call all members of the Masawi bloodline by blood, not by name.",
	"The blood connected to Mukanya.",
	"7-9-3  3-9-7. The count passes time and does not close."
];
function block(part, mark, lines) {
	return lines.map((text, i) => ({
		id: `${part}-${i + 1}`,
		part,
		mark: `${mark} · ${i + 1}/${lines.length}`,
		text,
		speak: text
	}));
}
var matrixLines = Array.from({ length: 8 }, (_, i) => matrixRung(i + 1));
var PRAYER_GOAL = 1200;
var LORDS_PRAYER = [
	"Our Father, who art in heaven, hallowed be thy name.",
	"Thy kingdom come. Thy will be done on earth, as it is in heaven.",
	"Give us this day our daily bread.",
	"And forgive us our trespasses, as we forgive those who trespass against us.",
	"And lead us not into temptation, but deliver us from evil.",
	"For thine is the kingdom, the power, and the glory, for ever and ever. Amen."
];
var LINES = [
	...block("Marangwanda", "Phrase", [
		RISING_PHRASE,
		RISING_PHRASE,
		RISING_PHRASE
	]),
	...block("By blood", "Call", [
		"Breath one.",
		"Breath two.",
		"I call all members of the Masawi bloodline by blood, not by name.",
		"The blood connected to Mukanya."
	]),
	...NAME_CALL.map((text, i) => ({
		id: `name-${i + 1}`,
		part: "The names",
		mark: `Call · ${i + 1}/${NAME_CALL.length}`,
		text,
		speak: text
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
		speak: text
	})),
	...block("Prayer", "7", prayer)
];
var ORBITS = [
	{
		id: "a",
		reach: "24%",
		offset: "0deg",
		klass: "spin-a"
	},
	{
		id: "b",
		reach: "36%",
		offset: "30deg",
		klass: "spin-b"
	},
	{
		id: "c",
		reach: "48%",
		offset: "60deg",
		klass: "spin-c"
	}
];
var GLYPHS = "793MWARISOKOMUKANYAMASAWI";
var MATRIX = Array.from({ length: 22 }, (_, i) => ({
	id: i,
	left: `${(i + .5) * (100 / 22)}%`,
	delay: `${i % 8 * -.8}s`,
	dur: `${8 + i % 5}s`,
	rest: `${i * 13 % 80}%`,
	text: GLYPHS.slice(i % 10, i % 10 + 8)
}));
function Grove() {
	const [index, setIndex] = (0, import_react.useState)(0);
	const [turn, setTurn] = (0, import_react.useState)(1);
	const [running, setRunning] = (0, import_react.useState)(true);
	const [voice, setVoice] = (0, import_react.useState)(false);
	const [fast, setFast] = (0, import_react.useState)(false);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [depth, setDepth] = (0, import_react.useState)(1);
	const [nameAt, setNameAt] = (0, import_react.useState)(0);
	const [prayerCount, setPrayerCount] = (0, import_react.useState)(0);
	const [clause, setClause] = (0, import_react.useState)(0);
	const line = LINES[index] ?? LINES[0];
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => setDepth((value) => value + 1), 1200);
		return () => window.clearInterval(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => setNameAt((value) => (value + 1) % NAME_CALL.length), 700);
		return () => window.clearInterval(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		if (voice) return;
		if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
		let alive = true;
		const speak = () => {
			if (!alive || window.speechSynthesis.speaking) return;
			const utterance = new SpeechSynthesisUtterance(RISING_PHRASE);
			utterance.rate = .9;
			utterance.onend = () => {
				if (alive) speak();
			};
			window.speechSynthesis.speak(utterance);
		};
		const start = () => speak();
		start();
		window.addEventListener("pointerdown", start);
		return () => {
			alive = false;
			window.removeEventListener("pointerdown", start);
			window.speechSynthesis.cancel();
		};
	}, [voice]);
	(0, import_react.useEffect)(() => {
		const saved = Number(window.localStorage.getItem("holy-tree-lords") || "0");
		if (Number.isFinite(saved) && saved > 0) setPrayerCount(Math.floor(saved));
	}, []);
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => {
			setClause((current) => {
				if (current === LORDS_PRAYER.length - 1) {
					setPrayerCount((count) => {
						const next = count + 1;
						window.localStorage.setItem("holy-tree-lords", String(next));
						return next;
					});
					return 0;
				}
				return current + 1;
			});
		}, 900);
		return () => window.clearInterval(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!running) return;
		let alive = true;
		let timer = 0;
		const step = () => {
			if (!alive) return;
			setIndex((current) => {
				const next = (current + 1) % LINES.length;
				if (next === 0) setTurn((t) => t + 1);
				return next;
			});
		};
		if (voice && typeof window !== "undefined" && "speechSynthesis" in window) {
			const utterance = new SpeechSynthesisUtterance(line.speak);
			utterance.rate = fast ? 1.12 : .9;
			const finish = () => {
				if (alive) step();
			};
			utterance.onend = finish;
			utterance.onerror = finish;
			window.speechSynthesis.cancel();
			window.speechSynthesis.speak(utterance);
		} else timer = window.setTimeout(step, fast ? 2600 : 4400);
		return () => {
			alive = false;
			window.clearTimeout(timer);
			if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
		};
	}, [
		fast,
		line.speak,
		running,
		voice
	]);
	async function copyHtml() {
		try {
			const text = await (await fetch("/holy-tree.html")).text();
			await navigator.clipboard.writeText(text);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1800);
		} catch {
			setCopied(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grove relative flex h-dvh flex-col overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sky",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberField, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "matrix",
				"aria-hidden": true,
				children: MATRIX.map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "drop",
					style: {
						left: col.left,
						["--delay"]: col.delay,
						["--dur"]: col.dur,
						["--rest"]: col.rest
					},
					children: col.text
				}, col.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative z-10 flex items-end justify-between gap-4 px-4 pt-4 sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-sans text-xs tracking-widest text-muted uppercase",
						children: "Masawi · under the tree"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl leading-none text-fg sm:text-4xl",
						children: "Holy Tree"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "min-w-0 flex-1 pb-1 text-right font-sans text-xs break-all text-muted",
					children: [
						"7—9—3 · 3—9—7",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block text-fg",
							children: ["Lock ", matrixRung(depth)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-fg",
							children: RISING_PHRASE
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block",
							children: [
								"Depth ",
								depth,
								" · 100,000 marks"
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative z-10 flex min-h-0 flex-1 items-center justify-center px-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "stage",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							className: "pointer-events-none absolute inset-0 h-full w-full",
							viewBox: "0 0 100 100",
							"aria-hidden": true,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									className: "dash",
									cx: "50",
									cy: "50",
									r: "16",
									fill: "none",
									stroke: "var(--color-ring)",
									strokeWidth: "0.4",
									strokeDasharray: "2 3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									className: "dash",
									cx: "50",
									cy: "50",
									r: "27",
									fill: "none",
									stroke: "var(--color-ring)",
									strokeWidth: "0.35",
									strokeDasharray: "1 4"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									className: "dash",
									cx: "50",
									cy: "50",
									r: "38",
									fill: "none",
									stroke: "var(--color-ring)",
									strokeWidth: "0.3",
									strokeDasharray: "6 6"
								})
							]
						}),
						ORBITS.map((orbit) => {
							const items = LIFE.filter((item) => item.orbit === orbit.id);
							const step = 360 / items.length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: clsx("ring", orbit.klass),
								style: {
									["--step"]: `${step}deg`,
									["--offset"]: orbit.offset
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: clsx("ring-line", orbit.id === "a" ? "ring-line-a" : orbit.id === "b" ? "ring-line-b" : "ring-line-c") }), items.map((item, i) => {
									const Icon = item.icon;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "node",
										style: {
											["--i"]: i,
											["--reach"]: orbit.reach,
											["--step"]: `${step}deg`
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "chip",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
												size: 14,
												strokeWidth: 1.75,
												"aria-hidden": true
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-muted",
												children: [" ", item.gloss]
											})] })]
										})
									}, item.id);
								})]
							}, orbit.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "core",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-sans text-xs tracking-widest text-muted uppercase",
									children: "Core"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-2 text-center font-display text-lg leading-tight text-fg",
									children: NAME_CALL[nameAt]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-sans text-xs text-ring",
									children: "100,000"
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel relative z-10 mx-3 mb-3 max-h-[46dvh] overflow-y-auto rounded-2xl px-4 py-3 sm:mx-6 sm:px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-sans text-xs tracking-widest text-ring uppercase",
						children: ["The Lord’s Prayer", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [
								" · ",
								prayerCount.toLocaleString(),
								" said"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "line-in mt-1 font-display text-xl leading-snug text-fg sm:text-2xl",
						children: LORDS_PRAYER[clause]
					}, clause),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted",
						children: [
							prayerCount < 1200 ? `${(PRAYER_GOAL - prayerCount).toLocaleString()} still to ${PRAYER_GOAL.toLocaleString()}. The count keeps going after that.` : `${prayerCount.toLocaleString()} said, past ${PRAYER_GOAL.toLocaleString()}, and still going.`,
							" ",
							"This count is prayer. It does not gather the dead at 3 a.m. or any other hour."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "line-in mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-sans text-xs tracking-widest text-muted uppercase",
								children: [line.part, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [" · ", line.mark] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-lg leading-snug text-fg",
								children: line.text
							}),
							line.gloss ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: line.gloss
							}) : null
						]
					}, line.id),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs text-muted",
						children: [
							"Turn ",
							turn,
							". The field keeps moving while this page is open."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex h-11 items-center gap-2 rounded-full bg-ring px-4 text-sm font-medium text-bg transition-transform duration-150 ease-out active:scale-[0.96]",
								onClick: () => setRunning((value) => !value),
								children: [running ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { size: 16 }), running ? "Pause" : "Continue"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex h-11 items-center gap-2 rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]",
								onClick: () => setVoice((value) => !value),
								children: [voice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { size: 16 }), voice ? "Voice on" : "Voice off"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "inline-flex h-11 items-center rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]",
								onClick: () => setFast((value) => !value),
								children: fast ? "Faster" : "Steady"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex h-11 items-center gap-2 rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]",
								onClick: () => void copyHtml(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { size: 16 }), copied ? "Copied" : "Copy HTML"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "/holy-tree.html",
								download: "holy-tree.html",
								className: "inline-flex h-11 items-center gap-2 rounded-full border border-ring bg-bg px-4 text-sm text-fg transition-transform duration-150 ease-out active:scale-[0.96]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 16 }), "Download"]
							})
						]
					})
				]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grove, {});
}
//#endregion
export { Home as component };
