const MOUVEMENT_REDUIT = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SILENCE_GESTE = 140;
const SEUIL_MOLETTE = 4;
const SEUIL_BALAYAGE = 40;
const DUREE_FONDU = 0.6;
const ENTREE_APRES_FONDU = 0.2;
const DUREE_PANORAMIQUE = 1.3;
const ENTREE_PENDANT_PANORAMIQUE = 0.45;
const PART_VERROU = 0.7;
const VERROU_MIN = 0.9;
const VERROU_MAX = 3;
const PANORAMIQUES = {
  vertical: ["ordinateur", "jean", "riz", "burger", "cafe", "total"],
  horizontal: ["compteur", "goutte"]
};
const DUREE_REMPLISSAGE = 3.4;
const DUREE_VIDANGE = 1.1;
const DEPASSEMENT_EAU = 40;
const PAUSE_TITRE = 1.3;
const DELAI_POLICE = 2500;
const VITESSE_GLOBE = 9;
const CARTE_MONDE = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json";
const CARTE_PAYS = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json";
const PAYS_UE = ["040", "056", "100", "191", "196", "203", "208", "233", "246", "250", "276", "300", "348", "372", "380", "428", "440", "442", "470", "528", "616", "620", "642", "703", "705", "724", "752"];
const PAYS_STRESS = ["724", "620", "380", "300", "196", "470", "100", "191", "705"];
const PAYS_EXCLUS = ["643", "792", "398", "268", "051", "031", "760", "422", "376", "275", "400", "368", "364", "504", "012", "788", "434", "818", "304"];
const ROTATION_DEPART = [62, -18];
const ROTATION_EUROPE = [-14, -52];
const ROTATION_FRANCE = [-2.4, -46.4];
const CADRE_EUROPE = [[730, 104], [1430, 796]];
const CADRE_FRANCE = [[420, 4], [1170, 772]];
const DUREE_SURVOL = 0.5;
const GOUTTES_GLACE = 3;
const MONTEE_GLACE = 70;
const MICROBES = ["bacille-1", "coque-1", "bacille-2", "coque-2", "bacille-3", "coque-3", "bacille-4", "coque-4"];
const ROCHES = { depart: 30, ecart: 62, decalage: 0.12, duree: 1.7, rotation: 220 };
const HERBE = { avant: 430, apres: 560 };
const ORIGINE_FERME = "25% 38%";
const FIL = {
  vitesse: 460,
  depasse: 60,
  depart: [960, -320],
  ecart: 150,
  tension: 0.55,
  glisse: { duree: 1.8, ease: "sine.inOut" },
  points: {
    ordinateur: { entree: [800, 195], sortie: [800, 705] },
    jean: { entree: [800, 140], sortie: [690, 770] },
    riz: { entree: [800, 335], sortie: [800, 725] },
    burger: { entree: [800, 240], sortie: [800, 690] },
    cafe: { entree: [745, 365], sortie: [780, 640] },
    total: { entree: [800, 256], ecart: 30 }
  }
};
const GOUTTE_CENTRE = [800, 430];
const CROIX = { duree: 0.7, decalage: 0.45, echelle: 0.92 };
const REPARATION = { attente: 3.4 };
const BURGER = { chute: 90, duree: 0.7, ease: "back.out(0.6)", decalage: 0.14 };
const TELEPHONE = { zoom: 2, apparition: 1, fondu: 1.3 };
const GOUTTE_ZOOM = { point: [1292, 551], chute: 18, echelle: 2.6, duree: 0.75 };
const ECHELLE_SURVOL_BULLE = 1.5;
const ECHELLE_SURVOL_QUIZ = 1.08;
const GLOBE_DEPART = { centre: [800, 450], rayon: 270 };
const RELIEF_FRANCE = 18;
const COULEURS = {
  ocean: ["#B4DDF0", "#86D3DE", "#6C8AD2"],
  terre: ["#A6E9C8", "#4CCBAE", "#3D9A9C"],
  ue: "#4CCBAE",
  horsUe: "#C3CFFB",
  stress: "#E5485D",
  frontiere: "#FFFFFF",
  part: ["#4A5CC0", "#2F3C86"],
  france: ["#FCC9D6", "#F3B4E6", "#A98AE6"],
  flanc: "#7C86EE"
};
const COUCHES_BURGER = [["ombre"], ["pain", "ombre-du-pain"], ["steak"], ["fromage"], ["tomate"], ["salade", "ombre-salade"], ["pain_2", "ombre-du-pain_2"], ["graine"]];
const ROTATION_TELEPHONE = 15;
const CENTRE_TELEPHONE = [1108.5, 421.3];
const VALEUR_COMPTEUR = [1453, 4015];
const DUREE_COMPTEUR = 5.2;
const REPONSE_JEAN = 30000;
const ECART_TOLERE = 5000;
const DELAI_APRES_REPONSE = 3.2;
const CLE_STOCKAGE = "face-cachee-eau-gestes";
const TEXTES = {
  devineProche: "Bien vu ! Il faut environ 30 000 L pour fabriquer un seul jean.",
  devineBas: "C'est bien plus : environ 30 000 L pour un seul jean.",
  devineHaut: "Un peu moins : environ 30 000 L pour un seul jean.",
  aucunGeste: "Coche au moins un geste pour t'engager.",
  gestes: (n) => `Bravo, ${n} geste${n > 1 ? "s" : ""} choisi${n > 1 ? "s" : ""} ! Partage-les autour de toi.`
};

const panneaux = Array.from(document.querySelectorAll(".panneau"));
const navigation = document.querySelector(".navigation");
const liensActes = document.querySelectorAll(".navigation__acte");
const indice = document.querySelector(".indice");
const animationsLottie = new Map();
const cartes = { disponible: false };
const fil = { etat: { longueur: 0 }, total: 0, hauteur: 900, marge: 0, traces: [], bords: [], arrets: [], panneaux: [], tween: null, mesure: null };
let suiteDevine = null;

let actuel = 0;
let enMouvement = false;
let verrouJusqua = 0;
let dernierEvenement = 0;
let entreeEnCours = null;
let dejaDefile = false;
let pret = false;
let signalerPret = () => {};
const attentePret = new Promise((resoudre) => { signalerPret = resoudre; });

const unite = () => Math.min(window.innerWidth / 1600, window.innerHeight / 900);
const u = (valeur) => () => valeur * unite();
const margeX = () => (window.innerWidth - 1600 * unite()) / 2;
const margeY = () => (window.innerHeight - 900 * unite()) / 2;
const acteDe = (panneau) => panneau.closest(".acte").dataset.acte;
const nomDe = (panneau) => panneau.dataset.scene;
const estTitre = (panneau) => panneau.classList.contains("panneau--titre");
const pieces = (s, ...noms) => s(noms.map((nom) => `[id='${nom}']`).join(", "));
const borner = (valeur) => Math.min(1, Math.max(0, valeur));
const melanger = (a, b, t) => a + (b - a) * t;
const adoucir = (t) => t * t * (3 - 2 * t);
const formatNombre = (valeur, decimales) =>
  new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(valeur);

function boiteTexte(element) {
  const plage = document.createRange();
  plage.selectNodeContents(element);
  return plage.getBoundingClientRect();
}

function compter(tl, element, position, options = {}) {
  if (!element) {
    return;
  }
  const cible = parseFloat(element.dataset.compteur);
  const decimales = (element.dataset.compteur.split(".")[1] || "").length;
  const etat = { valeur: options.depart || 0 };
  element.textContent = formatNombre(etat.valeur, decimales);
  tl.to(etat, {
    valeur: cible,
    duration: options.duree || 1.6,
    ease: options.ease || "power2.out",
    onUpdate: () => { element.textContent = formatNombre(etat.valeur, decimales); }
  }, position);
}

function apparaitre(tl, cibles, position, options = {}) {
  tl.from(cibles, { y: u(options.y === undefined ? 34 : options.y), opacity: 0, duration: options.duree || 0.8, ease: "power3.out", stagger: options.decalage || 0.12 }, position);
}

function barrer(tl, croix, position) {
  tl.from(croix, { opacity: 0, scale: CROIX.echelle, transformOrigin: "50% 50%", duration: CROIX.duree * 2, ease: "power2.out" }, position);
  tracer(tl, croix[0].querySelectorAll(".croix__trait"), position, CROIX.duree, CROIX.decalage);
}

function surgir(tl, cibles, position, options = {}) {
  tl.from(cibles, { scale: options.echelle === undefined ? 0.4 : options.echelle, opacity: 0, duration: options.duree || 0.7, ease: options.ease || "back.out(1.6)", stagger: options.decalage || 0.1, transformOrigin: options.origine || "50% 50%" }, position);
}

function grandir(tl, cible, position, options = {}) {
  tl.from(cible, { scale: options.echelle || 0.5, opacity: 0, duration: options.duree || 1.6, ease: options.ease || "power3.out", transformOrigin: options.origine || "0% 70%" }, position);
}

function tracer(tl, cibles, position, duree = 1.4, decalage = 0) {
  tl.fromTo(cibles, { strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: duree, ease: "power2.inOut", stagger: decalage, autoRound: false }, position);
}

function couler(tl, cibles, position, duree = 0.7) {
  tl.fromTo(cibles, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: duree, ease: "power1.in" }, position);
}

function couper(tl, cibles, position, duree = 0.5) {
  tl.to(cibles, { clipPath: "inset(100% 0% 0% 0%)", duration: duree, ease: "power1.in" }, position);
}

function lireLottie(conteneur, lecture) {
  const animation = animationsLottie.get(conteneur);
  if (!animation || MOUVEMENT_REDUIT) {
    return;
  }
  if (lecture) {
    animation.goToAndPlay(0, true);
  } else {
    animation.pause();
  }
}

function cheminVague(debut, fin, longueur, amplitude, profondeur) {
  let chemin = `M${debut} 0`;
  for (let x = debut; x < fin; x += longueur) {
    chemin += ` q ${longueur / 4} ${-amplitude} ${longueur / 2} 0 t ${longueur / 2} 0`;
  }
  return `${chemin} V${profondeur} H${debut} Z`;
}

function filRouge(tl, panneau, contexte) {
  const rang = fil.panneaux.indexOf(panneau);
  const cible = fil.arrets[rang];
  if (MOUVEMENT_REDUIT || contexte.direction < 0) {
    arreterFil();
    dessinerFil(Math.max(fil.etat.longueur, cible));
    return;
  }
  if (!contexte.continu || rang === 0) {
    arreterFil();
    dessinerFil(fil.bords[rang]);
  }
  tracerFil(cible);
}

function tracerFil(cible) {
  arreterFil();
  const reste = cible - fil.etat.longueur;
  if (reste <= 0) {
    return;
  }
  fil.tween = gsap.to(fil.etat, { longueur: cible, duration: reste / FIL.vitesse, ease: "none", onUpdate: () => dessinerFil(fil.etat.longueur) });
}

function arreterFil() {
  if (fil.tween) {
    fil.tween.kill();
    fil.tween = null;
  }
}

function dessinerFil(longueur) {
  fil.etat.longueur = longueur;
  fil.traces.forEach((trace) => {
    trace.style.strokeDashoffset = fil.total - longueur;
  });
}

function niveauxEau() {
  const marge = margeY() / unite();
  return { vide: 900 + marge + DEPASSEMENT_EAU, plein: -marge - DEPASSEMENT_EAU };
}

function placerNiveau(niveau, valeur) {
  niveau.dataset.niveau = valeur;
  niveau.setAttribute("transform", `translate(0 ${valeur})`);
}

function entreeTitre(s, tl, panneau) {
  const niveau = s(".titre__niveau")[0];
  const premier = acteDe(panneau) === "1";
  const limites = niveauxEau();
  const etat = { niveau: limites.vide };
  const maj = () => placerNiveau(niveau, etat.niveau);
  maj();
  tl.to(etat, { niveau: limites.plein, duration: DUREE_REMPLISSAGE, ease: "power1.inOut", onUpdate: maj }, 0.2);
  tl.addLabel("plein");
  if (premier) {
    tl.call(() => {
      if (pret) {
        return;
      }
      tl.pause();
      gsap.to(s(".titre__attente"), { opacity: 1, duration: 0.4 });
      attentePret.then(() => {
        gsap.to(s(".titre__attente"), { opacity: 0, duration: 0.3 });
        if (entreeEnCours === tl) {
          tl.play();
        }
      });
    }, null, "plein");
  }
  apparaitre(tl, s(".titre__site, .titre__acte"), "plein-=0.5", { y: 18 });
  tl.call(() => {
    if (panneaux[actuel] === panneau && !enMouvement) {
      verrouJusqua = 0;
      suivant();
    }
  }, null, `plein+=${PAUSE_TITRE}`);
}

function vidangerTitre(panneau, tl) {
  const niveau = panneau.querySelector(".titre__niveau");
  const etat = { niveau: Number(niveau.dataset.niveau) };
  tl.to(panneau.querySelectorAll(".titre__site, .titre__acte, .titre__attente"), { opacity: 0, y: -12, duration: 0.45, ease: "power2.in" }, 0);
  tl.to(etat, { niveau: niveauxEau().vide, duration: DUREE_VIDANGE, ease: "power2.in", onUpdate: () => placerNiveau(niveau, etat.niveau) }, 0.15);
}

const ENTREES = {
  "titre-1": entreeTitre,
  "titre-2": entreeTitre,
  "titre-3": entreeTitre,

  terre: (s, tl) => {
    const valeur = s(".terre__valeur")[0];
    if (cartes.disponible) {
      const etat = Object.assign(cartes.terre.etat, { rayon: 150, part: 0 });
      tl.to(etat, { rayon: 360, duration: 1.9, ease: "power3.out" }, 0);
      tl.fromTo(s(".globe"), { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.out" }, 0);
      tl.to(etat, { part: 0.71, duration: 2.2, ease: "power2.inOut" }, 1.5);
    } else {
      surgir(tl, s(".globe-secours"), 0, { echelle: 0.4, duree: 1.6, ease: "power3.out" });
    }
    grandir(tl, valeur, 1.5, { echelle: 0.45, duree: 2.2, ease: "power2.inOut" });
    compter(tl, valeur.querySelector("[data-compteur]"), 1.5, { depart: 18, duree: 2.2, ease: "power2.inOut" });
    apparaitre(tl, s(".terre__valeur ~ .texte"), 2.7);
  },

  verre: (s, tl) => {
    const vague = document.getElementById("verre-vague-niveau");
    const bulles = s(".verre__bulle");
    tl.fromTo(vague, { y: 236 }, { y: 7, duration: 2.6, ease: "power1.inOut" }, 0.3);
    tl.fromTo(bulles, { opacity: 0 }, { opacity: 0.7, duration: 0.4, stagger: 0.2 }, 0.4);
    tl.to(bulles, { opacity: 0, duration: 0.6 }, 2.9);
    const textes = s(".texte");
    apparaitre(tl, [textes[0], textes[1]], 0.4);
    compter(tl, textes[0].querySelector("[data-compteur]"), 0.3, { depart: 87.6, duree: 2.6, ease: "power1.inOut" });
    tl.fromTo(pieces(s, "verre-eau-douce-2,5-%"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power2.inOut" }, 3.0);
    grandir(tl, textes[2], 3.1, { echelle: 0.6, duree: 1.2 });
    compter(tl, textes[2].querySelector("[data-compteur]"), 3.1, { depart: 2.4, duree: 1.2 });
    apparaitre(tl, textes[3], 3.4);
  },

  glaces: (s, tl) => {
    const textes = s(".texte");
    const goutte = s(".egouttoir__goutte");
    const onde = s(".egouttoir__onde");
    const gouttes = gsap.timeline({ repeat: GOUTTES_GLACE - 1 });
    gouttes.fromTo(goutte, { opacity: 1, y: 0, scale: 0, transformOrigin: "50% 0%" }, { scale: 1, transformOrigin: "50% 0%", duration: 0.35, ease: "power1.out" }, 0)
      .to(goutte, { y: 120, duration: 0.33, ease: "power2.in" }, 0.45)
      .set(goutte, { opacity: 0 }, 0.78)
      .fromTo(onde, { opacity: 1, scale: 0.3, transformOrigin: "50% 50%" }, { opacity: 0, scale: 1.7, transformOrigin: "50% 50%", duration: 0.6, ease: "power2.out" }, 0.78)
      .to({}, { duration: 0.12 }, 1.18);
    apparaitre(tl, [textes[0], textes[1]], 0.3);
    compter(tl, textes[0].querySelector("[data-compteur]"), 0.3, { depart: 29, duree: 1.8 });
    tl.add(gouttes, 0.5);
    apparaitre(tl, textes[2], 1.7);
    apparaitre(tl, textes[3], 2.1);
    const debit = 0.5 + gouttes.totalDuration();
    couler(tl, s(".deversoir"), debit, 0.6);
    tl.fromTo(s(".eclaboussure"), { opacity: 0 }, { opacity: 1, duration: 0.5 }, debit + 0.45);
    apparaitre(tl, textes[4], debit + 0.2);
    apparaitre(tl, textes[5], debit + 0.6);
    tl.to(s(".ocean, .eclaboussure, .iceberg, .deversoir, .egouttoir"), { y: u(-MONTEE_GLACE), duration: 3.4, ease: "power1.inOut" }, debit + 0.7);
    tl.from(s(".fleche-monte"), { opacity: 0, y: u(60), duration: 0.9, stagger: 0.15, ease: "power2.out" }, debit + 0.9);
  },
  quiz: (s, tl) => {
    apparaitre(tl, s(".texte"), 0);
    tl.from(s(".homme"), { y: u(460), duration: 1.3, ease: "power3.out" }, 0.1);
    tl.from(s(".quiz__signe"), { y: u(24), opacity: 0, scale: 0.4, duration: 0.6, stagger: 0.14, ease: "back.out(2)" }, 1.0);
    surgir(tl, s(".bulle-pensee"), 1.3, { echelle: 0, duree: 0.45, decalage: 0.08, ease: "back.out(2.2)" });
    surgir(tl, s(".quiz__choix"), 1.6, { echelle: 0.55, duree: 0.9, decalage: 0.15, ease: "back.out(1.4)" });
  },

  exploitable: (s, tl, panneau, contexte) => {
    const textes = s(".texte");
    if (!contexte.continu) {
      tl.from(s(".homme"), { y: u(460), duration: 1.2, ease: "power3.out" }, 0);
    }
    grandir(tl, textes[0], 0.1, { echelle: 0.5, duree: 1.9 });
    compter(tl, textes[0].querySelector("[data-compteur]"), 0.1, { depart: 50, duree: 1.9, ease: "power3.out" });
    apparaitre(tl, [textes[1], textes[2]], 1.0);
  },

  agriculture: (s, tl) => {
    const ferme = s(".ferme");
    const textes = s(".texte");
    const roues = pieces(s, "tracteur-roue-arriere", "tracteur-roue-avant");
    tl.to(s(".homme"), { x: u(-760), duration: 1.4, ease: "power2.in" }, 0.15);
    tl.fromTo(ferme, { scale: 2.2, transformOrigin: ORIGINE_FERME }, { scale: 1, transformOrigin: ORIGINE_FERME, duration: 2.8, ease: "power2.inOut" }, 1.1);
    tl.fromTo(s(".prairie, .sol-ferme, .champ, .grange"), { opacity: 0 }, { opacity: 1, duration: 1.1, ease: "power1.inOut" }, 1.2);
    tl.fromTo(s(".convoi"), { x: u(-1600) }, { x: 0, duration: 2.6, ease: "power2.out" }, 0);
    tl.fromTo(roues, { rotation: -900, transformOrigin: "50% 50%" }, { rotation: 0, transformOrigin: "50% 50%", duration: 2.6, ease: "power2.out" }, 0);
    tl.from(textes[0], { opacity: 0, y: u(30), duration: 0.8, ease: "power3.out" }, 3.0);
    compter(tl, textes[0].querySelector("[data-compteur]"), 3.0, { depart: 49, duree: 1.9 });
    surgir(tl, s(".goutte-niveau"), 3.1, { echelle: 0.6, duree: 0.8 });
    tl.fromTo(s(".goutte-niveau__plein"), { clipPath: "inset(51% 0% 0% 0%)" }, { clipPath: "inset(30% 0% 0% 0%)", duration: 1.9, ease: "power2.out" }, 3.0);
    apparaitre(tl, textes[1], 3.5);
  },

  penurie: (s, tl) => {
    const monde = s(".penurie__monde");
    const manque = s(".penurie__manque");
    apparaitre(tl, monde, 0);
    tl.from(s(".homme-gauche, .homme-droite"), { y: u(620), duration: 1.4, ease: "power3.out", stagger: 0.12 }, 0.1);
    tl.to(monde, { opacity: 0, y: u(-24), duration: 0.5, ease: "power2.in", stagger: 0.05 }, 2.1);
    tl.fromTo(manque[0], { opacity: 0, y: u(30) }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 2.5);
    tl.fromTo(manque[1], { opacity: 0, y: u(24) }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 2.7);
    tracer(tl, s(".separateur__trait"), 3.2, 1.1);
    tl.to(s(".homme-gauche, .homme-rose"), { x: u(-50), duration: 1.1, ease: "power3.inOut" }, 3.4);
    tl.to(s(".homme-droite"), { x: u(50), duration: 1.1, ease: "power3.inOut" }, 3.4);
    tl.fromTo(s(".homme-rose"), { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.inOut" }, 4.0);
    surgir(tl, s(".bulle-pensee"), 4.4, { echelle: 0, duree: 0.45, decalage: 0.08, ease: "back.out(2.2)" });
    surgir(tl, s(".nuage"), 4.6, { echelle: 0.55, duree: 0.9, decalage: 0.12, ease: "back.out(1.4)" });
    surgir(tl, s(".flotte"), 4.8, { echelle: 0.3, duree: 0.7, decalage: 0.12 });
    apparaitre(tl, s(".penurie__part"), 4.5);
  },

  potable: (s, tl) => {
    const textes = s(".texte");
    tl.from(textes[0], { opacity: 0, y: u(30), duration: 0.8, ease: "power3.out" }, 0);
    compter(tl, textes[0].querySelector("[data-compteur]"), 0, { depart: 1.7, duree: 1.8 });
    apparaitre(tl, [textes[1], textes[2]], 0.6);
    tl.from(s(".bouteille"), { y: u(900), duration: 1.5, ease: "power3.out" }, 0.3);
    tl.from(pieces(s, ...MICROBES.map((nom) => `bouteille-${nom}`)), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.12, ease: "back.out(2)" }, 1.3);
    surgir(tl, s(".danger"), 2.2, { echelle: 0.2, duree: 0.8, ease: "back.out(1.7)" });
    tl.to(s(".danger"), { keyframes: { rotation: [0, -7, 5, -3, 0] }, transformOrigin: "50% 88%", duration: 1.1, ease: "sine.inOut" }, 2.9);
  },

  nappes: (s, tl) => {
    const textes = s(".texte");
    const etat = { erosion: 0 };
    tl.fromTo(etat, { erosion: 0 }, { erosion: 1, duration: 1.4, ease: "power2.inOut", onUpdate: () => dessinerColline(etat.erosion) }, 3.2);
    dessinerColline(0);
    tl.from(textes[0], { opacity: 0, y: u(30), duration: 0.8, ease: "power3.out" }, 0);
    compter(tl, textes[0].querySelector("[data-compteur]"), 0, { depart: 0.5, duree: 1.8 });
    apparaitre(tl, textes[1], 0.5);
    tl.from(s(".usine"), { y: u(-560), duration: 0.85, ease: "power2.in" }, 0.6);
    tl.to(s(".usine"), { scaleY: 0.95, transformOrigin: "50% 100%", duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.45);
    tl.fromTo(s(".fumee--usine"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.6);
    tl.from(s(".nappe"), { opacity: 0, duration: 0.8 }, 1.4);
    tl.fromTo(s(".forage"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power2.inOut" }, 1.7);
    tl.to(s(".nappe"), { scaleY: 0.4, transformOrigin: "50% 100%", duration: 2.4, ease: "power1.inOut" }, 2.7);
    couler(tl, s(".fissure"), 3.1, 0.9);
    glisserRoches(s, tl, 3.0);
  },
  europe: (s, tl) => {
    const textes = s(".texte");
    if (cartes.disponible) {
      const etat = Object.assign(cartes.europe.etat, { k: 0, rouge: 0, f: 0, apparition: 0 });
      tl.to(etat, { apparition: 1, duration: 0.8, ease: "power2.out" }, 0);
      tl.to(etat, { k: 1, duration: 3.2, ease: "power1.inOut" }, 0.4);
      tl.to(etat, { rouge: PAYS_STRESS.length, duration: 1.8, ease: "none" }, 3.7);
    } else {
      surgir(tl, s(".carte-secours"), 0, { echelle: 0.5, duree: 1.4, ease: "power3.out" });
    }
    grandir(tl, textes[0], 3.3, { echelle: 0.5, duree: 2 });
    compter(tl, textes[0].querySelector("[data-compteur]"), 3.3, { depart: 15, duree: 2 });
    apparaitre(tl, textes[1], 3.8);
  },

  france: (s, tl, panneau, contexte) => {
    const textes = s(".texte");
    if (cartes.disponible) {
      const etat = Object.assign(cartes.france.etat, { autres: contexte.continu ? 0.3 : 0, relief: 0, apparition: contexte.continu ? 1 : 0 });
      tl.to(etat, { apparition: 1, duration: 0.7 }, 0);
      tl.to(etat, { autres: 0, duration: 0.8, ease: "power1.out" }, 0);
      tl.to(etat, { relief: 1, duration: 1.1, ease: "power3.out" }, 0.2);
    } else {
      surgir(tl, s(".carte-secours"), 0, { echelle: 0.6, duree: 1.2, ease: "power3.out" });
    }
    grandir(tl, textes[0], 0.9, { echelle: 0.5, duree: 1.7, origine: "50% 60%" });
    compter(tl, textes[0].querySelector("[data-compteur]"), 0.9, { depart: 12, duree: 1.7 });
    apparaitre(tl, textes[1], 1.5);
    const produits = s(".produit");
    const noms = s(".produit__nom");
    const traits = s(".fleches__trait");
    const pointes = s(".fleches__pointe");
    produits.forEach((produit, i) => {
      const t = 1.8 + i * 0.45;
      surgir(tl, produit, t, { echelle: 0.5, duree: 0.7 });
      apparaitre(tl, noms[i], t + 0.15, { y: 16 });
      tracer(tl, traits[i], t + 0.35, 0.9);
      surgir(tl, pointes[i], t + 1.05, { echelle: 0.2, duree: 0.45, ease: "power2.out" });
    });
    apparaitre(tl, s(".france__legende"), 3.4);
  },

  secteurs: (s, tl) => {
    apparaitre(tl, s(".secteurs__titre"), 0);
    const icones = s(".secteurs__icone");
    const noms = s(".secteurs__nom");
    const barres = s(".barre");
    const valeurs = s(".secteurs__valeur");
    const largeurs = [644, 289, 133, 44];
    barres.forEach((barre, i) => {
      const t = 0.5 + i * 0.5;
      surgir(tl, icones[i], t, { echelle: 0.5, duree: 0.7, ease: "back.out(1.8)" });
      apparaitre(tl, noms[i], t + 0.1, { y: 14 });
      tl.from(barre, { scaleX: 0, duration: 1.2, ease: "power3.out" }, t + 0.2);
      tl.from(valeurs[i], { x: u(-largeurs[i]), opacity: 0, duration: 1.2, ease: "power3.out" }, t + 0.2);
      compter(tl, valeurs[i].querySelector("[data-compteur]"), t + 0.2, { duree: 1.2, ease: "power3.out" });
    });
  },

  robinet: (s, tl) => {
    const textes = s(".texte");
    const poignee = pieces(s, "robinet-croisillon", "robinet-boule", "robinet-ombre-boule");
    tl.from(s(".robinet"), { x: u(-560), duration: 1.3, ease: "power3.out" }, 0.1);
    tl.to(poignee, { scaleX: 0.2, svgOrigin: "99 30", duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.2);
    couler(tl, s(".filet"), 1.75, 0.6);
    apparaitre(tl, textes[0], 0.6);
    grandir(tl, textes[1], 1.9, { echelle: 0.5, duree: 2 });
    compter(tl, textes[1].querySelector("[data-compteur]"), 1.9, { depart: 24, duree: 2 });
    apparaitre(tl, textes[2], 2.5);
    surgir(tl, s(".pastille"), 3.1, { echelle: 0.6, origine: "0% 50%" });
    surgir(tl, s(".verre-boire"), 3.3, { echelle: 0.4 });
  },

  usages: (s, tl, panneau, contexte) => {
    if (!contexte.continu) {
      apparaitre(tl, s(".anneau__total"), 0);
    }
    apparaitre(tl, s(".anneau__legende"), 0.1, { y: 14 });
    s(".anneau__part").forEach((part, i) => {
      tl.fromTo(part, { strokeDasharray: "0 100" }, { strokeDasharray: part.dataset.trait, duration: 0.55, ease: "power2.out" }, 0.2 + i * 0.2);
    });
    surgir(tl, s(".bulle"), 0.5, { echelle: 0.4, duree: 0.7, decalage: 0.1, ease: "back.out(1.7)" });
  },

  fuite: (s, tl) => {
    const textes = s(".travelling .texte:not(.ce-qu-on-voit)");
    tl.fromTo(s(".travelling"), { x: u(-795) }, { x: 0, duration: 1.9, ease: "power2.inOut" }, 0.6);
    tl.fromTo(s(".mur-face"), { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, 0.7);
    tl.to(s(".ce-qu-on-voit"), { opacity: 0, duration: 0.5 }, 0.6);
    gsap.set(s(".jets__arc, .jets__reflet"), { strokeDashoffset: 0 });
    s(".jets")[0].classList.add("jets--coule");
    apparaitre(tl, textes[0], 2.4);
    grandir(tl, textes[1], 2.7, { echelle: 0.5, duree: 1.3 });
    apparaitre(tl, textes[2], 3.1);
  },

  qualite: (s, tl) => {
    const textes = s(".texte:not(.qualite__titre)");
    apparaitre(tl, s(".qualite__titre"), 1.1, { y: 16 });
    tl.fromTo(s(".goutte"), { x: u(GOUTTE_CENTRE[0] - 288.5), y: u(GOUTTE_CENTRE[1] - 406), scale: (40 * GOUTTE_ZOOM.echelle) / 327, transformOrigin: "50% 50%" }, { x: 0, y: 0, scale: 1, duration: 1.4, ease: "power3.out" }, 0);
    surgir(tl, s(".goutte__point"), 2.2, { echelle: 0, duree: 0.4, ease: "back.out(3)" });
    tl.fromTo(s(".loupe__zoom"), { scale: 0, opacity: 0, svgOrigin: "358 492" }, { scale: 1, opacity: 1, svgOrigin: "358 492", duration: 1.3, ease: "power3.out" }, 2.4);
    surgir(tl, s(".molecule__atome"), 3.1, { echelle: 0, duree: 0.5, decalage: 0.12, ease: "back.out(2)" });
    tracer(tl, s(".molecule__liaison"), 3.4, 0.5, 0.08);
    grandir(tl, textes[0], 3.4, { echelle: 0.6, duree: 1.4 });
    compter(tl, textes[0].querySelector("[data-compteur]"), 3.4, { depart: 82, duree: 1.4 });
    apparaitre(tl, textes[1], 3.7);
    grandir(tl, textes[2], 4.1, { echelle: 0.6, duree: 1.4 });
    compter(tl, textes[2].querySelector("[data-compteur]"), 4.1, { depart: 50, duree: 1.4 });
    apparaitre(tl, textes[3], 4.4);
  },

  devine: (s, tl) => {
    apparaitre(tl, s(".texte, .devine"), 0);
    surgir(tl, s(".disque"), 0.1, { echelle: 0.6, duree: 1, ease: "power3.out" });
    tl.from(s(".jean"), { y: u(80), opacity: 0, rotation: -8, duration: 1.1, ease: "power3.out" }, 0.3);
  },

  ordinateur: (s, tl, panneau, contexte) => {
    filRouge(tl, panneau, contexte);
    const ecran = pieces(s, "ordinateur-ecran", "ordinateur-ecran-uni", "ordinateur-ecran_2");
    tl.from(s(".ordinateur"), { y: u(90), opacity: 0, duration: 0.9, ease: "power3.out" }, 0.1);
    tl.from(ecran, { scaleY: 0, svgOrigin: "163 167", duration: 1, ease: "power3.out" }, 0.5);
    grandir(tl, s(".fil__valeur"), 1.0, { echelle: 0.6, duree: 1.6, origine: "50% 60%" });
    compter(tl, s(".fil__valeur [data-compteur]")[0], 1.0, { duree: 1.6 });
    apparaitre(tl, s(".fil__libelle"), 1.4, { y: 14 });
  },

  jean: (s, tl, panneau, contexte) => {
    filRouge(tl, panneau, contexte);
    tl.from(s(".objet-fil"), { y: u(70), opacity: 0, rotation: -6, duration: 1.1, ease: "power3.out" }, 0.1);
    grandir(tl, s(".fil__valeur"), 0.6, { echelle: 0.55, duree: 1.5 });
    compter(tl, s(".fil__valeur [data-compteur]")[0], 0.6, { duree: 1.5 });
    apparaitre(tl, s(".fil__libelle"), 1.0);
  },

  riz: (s, tl, panneau, contexte) => {
    filRouge(tl, panneau, contexte);
    tl.from(s(".bol__vide"), { y: u(60), opacity: 0, duration: 0.8, ease: "power3.out" }, 0.1);
    tl.fromTo(s(".bol__riz"), { clipPath: "inset(43% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.out" }, 0.75);
    tl.from(s(".bol__riz"), { scaleY: 0.86, transformOrigin: "50% 62%", duration: 0.8, ease: "back.out(2.4)" }, 0.75);
    grandir(tl, s(".fil__valeur"), 0.8, { echelle: 0.55, duree: 1.5 });
    compter(tl, s(".fil__valeur [data-compteur]")[0], 0.8, { duree: 1.5 });
    apparaitre(tl, s(".fil__libelle"), 1.2);
  },

  burger: (s, tl, panneau, contexte) => {
    filRouge(tl, panneau, contexte);
    COUCHES_BURGER.forEach((noms, i) => {
      const couche = pieces(s, ...noms.map((nom) => `burger-${nom}`));
      tl.from(couche, { y: u(-BURGER.chute), duration: BURGER.duree, ease: BURGER.ease }, 0.15 + i * BURGER.decalage);
      tl.from(couche, { opacity: 0, duration: 0.25, ease: "none" }, 0.15 + i * BURGER.decalage);
    });
    grandir(tl, s(".fil__valeur"), 0.9, { echelle: 0.55, duree: 1.4 });
    compter(tl, s(".fil__valeur [data-compteur]")[0], 0.9, { duree: 1.4 });
    apparaitre(tl, s(".fil__libelle"), 1.3);
  },

  cafe: (s, tl, panneau, contexte) => {
    filRouge(tl, panneau, contexte);
    tl.from(s(".tasse"), { scale: 0.6, opacity: 0, transformOrigin: "50% 100%", duration: 1, ease: "back.out(1.5)" }, 0.1);
    tl.from(s(".vapeur"), { opacity: 0, y: u(30), duration: 1, ease: "power2.out" }, 0.8);
    grandir(tl, s(".fil__valeur"), 0.8, { echelle: 0.55, duree: 1.3 });
    compter(tl, s(".fil__valeur [data-compteur]")[0], 0.8, { duree: 1.3 });
    apparaitre(tl, s(".fil__libelle"), 1.2);
  },

  total: (s, tl, panneau, contexte) => {
    filRouge(tl, panneau, contexte);
    surgir(tl, s(".fil__bout"), contexte.continu ? 0.2 : 1, { echelle: 0, duree: 0.5, ease: "back.out(3)" });
    const textes = s(".texte");
    apparaitre(tl, textes[0], 0.5);
    grandir(tl, textes[1], 0.8, { echelle: 0.6, duree: 1.2, origine: "50% 60%" });
    apparaitre(tl, [textes[2], textes[3]], 1.4);
  },

  compteur: (s, tl) => {
    const etat = { valeur: VALEUR_COMPTEUR[0] };
    const aiguilles = s("[id='compteur-cadrans'] > path[fill='#E58BB8']");
    const aiguillesBis = s("[id='compteur-cadrans'] > path[fill='#7C86EE']");
    majCompteur(s, VALEUR_COMPTEUR[0]);
    apparaitre(tl, s(".texte")[0], 0);
    tl.from(s(".compteur-image, .compteur"), { scale: 0.9, opacity: 0, transformOrigin: "50% 50%", duration: 0.9, ease: "power3.out" }, 0.1);
    tl.from(s(".tuyaux"), { opacity: 0, duration: 0.6 }, 0.1);
    tl.fromTo(etat, { valeur: VALEUR_COMPTEUR[0] }, { valeur: VALEUR_COMPTEUR[1], duration: DUREE_COMPTEUR, ease: "none", onUpdate: () => majCompteur(s, etat.valeur) }, 0.4);
    tl.fromTo(aiguilles, { rotation: 0, svgOrigin: "155 149" }, { rotation: 1440, svgOrigin: "155 149", duration: DUREE_COMPTEUR, ease: "none" }, 0.4);
    tl.fromTo(aiguillesBis, { rotation: 0, svgOrigin: "227 149" }, { rotation: 360, svgOrigin: "227 149", duration: DUREE_COMPTEUR, ease: "none" }, 0.4);
    surgir(tl, s(".astre--soleil"), 1.0, { echelle: 0.5, duree: 0.8, decalage: 0.1 });
    surgir(tl, s(".astre--lune"), 2.6, { echelle: 0.5, duree: 0.8, decalage: 0.1 });
    apparaitre(tl, s(".verdict-compteur"), 3.7);
  },

  goutte: (s, tl) => {
    const textes = s(".texte:not(.cle__invite)");
    const invite = s(".cle__invite");
    const boite = s(".lottie")[0];
    const cle = s(".cle");
    const reparation = REPARATION.attente;
    cle[0].classList.remove("cle--attente");
    tl.call(() => lireLottie(boite, true), null, 0);
    apparaitre(tl, textes[0], 0.3);
    tl.fromTo(cle, { x: u(950), rotation: -35, transformOrigin: "12% 50%" }, { x: 0, rotation: 0, transformOrigin: "12% 50%", duration: 1.2, ease: "power3.out" }, 1.8);
    apparaitre(tl, invite, 2.7, { y: 16 });
    tl.call(() => cle[0].classList.add("cle--attente"), null, reparation - 0.01);
    if (!MOUVEMENT_REDUIT) {
      tl.addPause(reparation);
    }
    tl.call(() => cle[0].classList.remove("cle--attente"), null, reparation + 0.01);
    tl.to(invite, { opacity: 0, y: u(-12), duration: 0.4, ease: "power2.in" }, reparation);
    tl.to(cle, { keyframes: { rotation: [0, 24, -18, 24, 0] }, duration: 1.4, ease: "sine.inOut" }, reparation + 0.1);
    tl.to(boite, { opacity: 0, duration: 0.4 }, reparation + 0.9);
    tl.call(() => lireLottie(boite, false), null, reparation + 1.3);
    tl.to(cle, { x: u(950), rotation: -25, duration: 1, ease: "power3.in" }, reparation + 1.6);
    tl.from(textes[1], { scale: 0.6, opacity: 0, transformOrigin: "0% 60%", duration: 0.8, ease: "back.out(1.8)" }, reparation + 1.8);
  },

  prevenir: (s, tl, panneau, contexte) => {
    const groupe = s(".groupe-telephone")[0];
    const origine = `${CENTRE_TELEPHONE[0] * unite()}px ${CENTRE_TELEPHONE[1] * unite()}px`;
    const depart = contexte.continu ? departTelephone(panneau) : null;
    const textes = s(".texte");
    if (depart) {
      tl.fromTo(groupe, { ...depart, transformOrigin: origine }, { x: 0, y: 0, scale: 1, rotation: ROTATION_TELEPHONE, transformOrigin: origine, duration: TELEPHONE.zoom, ease: "power2.inOut" }, 0);
      tl.fromTo(s(".telephone"), { opacity: 0 }, { opacity: 1, duration: TELEPHONE.apparition, ease: "sine.inOut" }, 0.15);
    } else {
      tl.fromTo(groupe, { y: u(140), opacity: 0, rotation: ROTATION_TELEPHONE, transformOrigin: origine }, { y: 0, opacity: 1, rotation: ROTATION_TELEPHONE, transformOrigin: origine, duration: 1.1, ease: "power3.out" }, 0);
    }
    const fin = depart ? TELEPHONE.zoom : 1;
    couler(tl, s(".ecran__filet"), 0.15, 0.6);
    tl.to(s(".ecran"), { opacity: 0, duration: TELEPHONE.fondu, ease: "sine.inOut" }, fin - 0.3);
    surgir(tl, s(".ondes"), fin + 0.4, { echelle: 0.6, duree: 0.6 });
    apparaitre(tl, textes[0], fin - 0.2);
    tl.from(textes[1], { scale: 0.6, opacity: 0, transformOrigin: "0% 60%", duration: 0.8, ease: "back.out(1.8)" }, fin + 0.5);
  },

  douche: (s, tl) => {
    const textes = s(".texte");
    const tete = pieces(s, "douche-rotule", "douche-cloche", "douche-ombre-cloche", "douche-plaque", "douche-diffuseur");
    tl.fromTo(s(".baignoire"), { scale: 0.35, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, transformOrigin: "50% 100%", duration: 1, ease: "back.out(1.4)" }, 0);
    apparaitre(tl, textes[0], 0.35);
    tl.from(s(".bulles"), { opacity: 0, duration: 0.6 }, 0.8);
    tracer(tl, s(".biffure__trait"), 1.8, 0.7);
    barrer(tl, s(".croix"), 2.3);
    tl.fromTo(s(".fleche--douche"), { clipPath: "inset(0% 100% 0% 0%)", opacity: 0, x: u(-30) }, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, x: 0, duration: 0.9, ease: "power2.inOut" }, 3.35);
    tl.fromTo(s(".douche"), { opacity: 0, y: u(-60) }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 3.6);
    tl.from(tete, { scale: 0.2, opacity: 0, transformOrigin: "50% 0%", duration: 0.55, ease: "back.out(2)" }, 4.1);
    couler(tl, s(".pluie"), 4.5, 0.7);
    grandir(tl, textes[1], 4.4, { echelle: 0.6, duree: 1.1 });
    compter(tl, textes[1].querySelector("[data-compteur]"), 4.4, { depart: 15, duree: 1.1 });
  },


  gourde: (s, tl) => {
    const textes = s(".texte");
    tl.from(s(".bouteille"), { y: u(220), opacity: 0, duration: 1.1, ease: "power3.out" }, 0);
    tl.from(s(".microplastiques__grain"), { opacity: 0, scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, 0.7);
    apparaitre(tl, [textes[0], textes[1]], 0.6);
    barrer(tl, s(".croix"), 2.2);
    tl.to([textes[0], textes[1]], { opacity: 0, y: u(-24), duration: 0.5, ease: "power2.in", stagger: 0.05 }, 3.4);
    tl.from(s(".gourde"), { y: u(180), opacity: 0, duration: 1.1, ease: "power3.out" }, 3.7);
    apparaitre(tl, [textes[2], textes[3]], 3.9);
    tl.from(s(".mur--ligne"), { scaleY: 0, transformOrigin: "50% 0%", duration: 0.9, ease: "power3.inOut" }, 4.0);
    tl.from(s(".groupe-robinet .robinet"), { x: u(460), duration: 1.1, ease: "power3.out" }, 4.6);
    couler(tl, s(".groupe-robinet .filet"), 5.5, 0.6);
  },

  mousseur: (s, tl) => {
    const textes = s(".texte");
    const aerateur = s("[id='mousseur-bague'], [id='mousseur-strie'], [id^='mousseur-liser'], [id='mousseur-grille']");
    tl.fromTo(aerateur, { y: 130, opacity: 0 }, { y: 130, opacity: 0, duration: 0.01 }, 0);
    couler(tl, s(".filet--fort"), 0.3, 0.5);
    grandir(tl, textes[0], 0.2, { echelle: 0.6, duree: 1.2 });
    couper(tl, s(".filet--fort"), 1.9, 0.4);
    tl.to(aerateur, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" }, 2.2);
    tl.to(s("[id='mousseur-strie']"), { x: 5, duration: 0.12, yoyo: true, repeat: 5, ease: "sine.inOut" }, 3.0);
    couler(tl, s(".filet--mousse"), 3.7, 0.5);
    apparaitre(tl, textes[1], 3.9);
    tl.from(s(".douchette"), { x: u(640), rotation: -12, transformOrigin: "20% 40%", duration: 1.2, ease: "power3.out" }, 4.7);
    couler(tl, s(".pluie--douchette"), 5.7, 0.6);
    apparaitre(tl, textes[2], 5.5);
  },

  engagement: (s, tl) => {
    apparaitre(tl, s(".texte"), 0);
    apparaitre(tl, s(".engagement__choix"), 0.4, { decalage: 0.08 });
    apparaitre(tl, s(".engagement__bouton, .pied"), 0.8);
  }
};

const SUITES = {
  "titre-1": vidangerTitre,
  "titre-2": vidangerTitre,
  "titre-3": vidangerTitre,
  quiz: (panneau, tl) => {
    const s = (selecteur) => panneau.querySelectorAll(selecteur);
    tl.to(s(".quiz__choix, .bulle-pensee, .quiz__doute"), { scale: 0.6, opacity: 0, duration: 0.45, ease: "power2.in", stagger: 0.03 }, 0);
    tl.to(s(".texte"), { opacity: 0, y: u(-20), duration: 0.4, ease: "power2.in" }, 0);
    tl.to(s(".homme"), { x: u(292 - 658), duration: 1.1, ease: "power3.inOut" }, 0.25);
  },

  exploitable: (panneau, tl) => {
    tl.to(panneau.querySelectorAll(".texte"), { opacity: 0, y: u(-24), duration: 0.45, stagger: 0.05, ease: "power2.in" }, 0);
  },

  europe: (panneau, tl) => {
    if (!cartes.disponible) {
      tl.to(panneau.querySelectorAll(".scene > *"), { opacity: 0, duration: 0.5 }, 0);
      return;
    }
    tl.to(panneau.querySelectorAll(".texte"), { opacity: 0, y: u(-20), duration: 0.45, ease: "power2.in" }, 0);
    tl.to(cartes.europe.etat, { f: 1, duration: 1.6, ease: "power2.inOut" }, 0.15);
  },

  robinet: (panneau, tl, arrivee) => {
    const source = panneau.querySelector(".robinet__total");
    const cible = arrivee.querySelector(".anneau__total");
    const element = source.getBoundingClientRect();
    const a = boiteTexte(source);
    const b = boiteTexte(cible);
    const echelle = b.height / a.height;
    const dx = b.left - element.left - echelle * (a.left - element.left);
    const dy = b.top - element.top - echelle * (a.top - element.top);
    tl.to(panneau.querySelectorAll(".scene > :not(.robinet__total)"), { opacity: 0, duration: 0.5, ease: "power1.in" }, 0);
    tl.to(source, { x: dx, y: dy, scale: echelle, transformOrigin: "0 0", duration: 1.1, ease: "power3.inOut" }, 0.15);
  },

  fuite: (panneau, tl) => {
    const s = (selecteur) => panneau.querySelectorAll(selecteur);
    const poignee = pieces(s, "robinet-fuite-croisillon", "robinet-fuite-boule", "robinet-fuite-ombre-boule");
    const goutte = s(".goutte-chute");
    const zoom = GOUTTE_ZOOM;
    tl.to(poignee, { scaleX: 0.2, svgOrigin: "99 30", duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    couper(tl, s(".travelling .filet"), 0.3, 0.55);
    tl.fromTo(goutte, { opacity: 1, scale: 0, transformOrigin: "50% 0%" }, { scale: 1, transformOrigin: "50% 0%", duration: 0.5, ease: "power2.out" }, 1.15);
    tl.to(goutte, { y: u(zoom.chute), duration: 0.3, ease: "power2.in" }, 1.7);
    tl.to(s(".travelling"), {
      x: u(GOUTTE_CENTRE[0] - zoom.point[0]),
      y: u(GOUTTE_CENTRE[1] - zoom.point[1] - zoom.chute * zoom.echelle),
      scale: zoom.echelle,
      transformOrigin: () => `${zoom.point[0] * unite()}px ${zoom.point[1] * unite()}px`,
      duration: zoom.duree,
      ease: "power3.in"
    }, 1.95);
    tl.to(s(".travelling > :not(.goutte-chute)"), { opacity: 0, duration: zoom.duree * 0.7, ease: "power1.in" }, 1.95 + zoom.duree * 0.3);
  },

  goutte: (panneau, tl) => {
    tl.to(panneau.querySelectorAll(".texte, .tuyaux"), { opacity: 0, duration: 0.45, ease: "power1.in" }, 0);
  }
};

function majCompteur(s, valeur) {
  const bandes = Array.from(s(".compteur__bande")).reverse();
  bandes.forEach((bande, i) => {
    const base = 10 ** i;
    let position;
    if (i === 0) {
      position = valeur % 10;
    } else {
      const chiffre = Math.floor(valeur / base) % 10;
      const reste = valeur % base;
      position = chiffre + Math.max(0, reste - (base - 1));
    }
    bande.style.transform = `translateY(${(-position * 100) / 11}%)`;
  });
}

function departTelephone(panneau) {
  const avant = panneaux[panneaux.indexOf(panneau) - 1];
  const grand = avant && avant.querySelector(".robinet--raccord");
  const petit = panneau.querySelector(".ecran__robinet");
  const groupe = panneau.querySelector(".groupe-telephone");
  if (!grand || !petit) {
    return null;
  }
  gsap.set(groupe, { clearProps: "transform" });
  const boiteGroupe = groupe.getBoundingClientRect();
  const a = petit.getBoundingClientRect();
  const b = grand.getBoundingClientRect();
  const echelle = b.width / a.width;
  const ox = boiteGroupe.left + CENTRE_TELEPHONE[0] * unite();
  const oy = boiteGroupe.top + CENTRE_TELEPHONE[1] * unite();
  return {
    x: b.left - ox - echelle * (a.left - ox),
    y: b.top - oy - echelle * (a.top - oy),
    scale: echelle,
    rotation: 0
  };
}

function glisserRoches(s, tl, debut) {
  const guide = s(".colline__guide")[0];
  const longueur = guide.getTotalLength();
  const points = Array.from({ length: 200 }, (_, i) => guide.getPointAtLength((i / 199) * longueur));
  const abscisse = (x) => {
    const index = points.findIndex((point) => point.x <= x);
    return ((index < 0 ? 199 : index) / 199) * longueur;
  };
  s(".roche").forEach((roche, i) => {
    const largeur = Number(roche.style.getPropertyValue("--w"));
    const hauteur = roche.offsetHeight / unite();
    const centre = [Number(roche.style.getPropertyValue("--x")) + largeur / 2, Number(roche.style.getPropertyValue("--y")) + hauteur / 2];
    const depart = ROCHES.depart + i * ROCHES.ecart;
    const arrivee = abscisse(centre[0]);
    const etat = { p: 0 };
    const placer = () => {
      const point = guide.getPointAtLength(melanger(depart, arrivee, etat.p));
      const fondu = 1 - adoucir(borner((etat.p - 0.7) / 0.3));
      gsap.set(roche, { x: (point.x - centre[0]) * fondu * unite(), y: (point.y - hauteur / 2 + 10 - centre[1]) * fondu * unite() });
    };
    const t = debut + i * ROCHES.decalage;
    tl.call(placer, null, t);
    tl.fromTo(roche, { scale: 0, opacity: 1, rotation: 0 }, { scale: 1, duration: 0.45, ease: "back.out(1.8)" }, t);
    tl.to(etat, { p: 1, duration: ROCHES.duree, ease: "power2.inOut", onUpdate: placer }, t + 0.4);
    tl.to(roche, { rotation: -ROCHES.rotation - i * 35, duration: ROCHES.duree, ease: "power2.inOut" }, t + 0.4);
  });
}

function dessinerColline(erosion) {
  const e = adoucir(borner(erosion));
  const pente = [
    [0, 676],
    [170, melanger(668, 676, e), melanger(290, 280, e), melanger(620, 660, e), melanger(390, 380, e), melanger(548, 590, e)],
    [melanger(470, 470, e), melanger(490, 518, e), 540, 438, 660, 436]
  ];
  const haut = `M-1400 686 L ${pente[0][0]} ${pente[0][1]} C ${pente[1].join(" ")} C ${pente[2].join(" ")} L 3000 436`;
  document.querySelectorAll(".colline__forme").forEach((chemin) => chemin.setAttribute("d", `${haut} L 3000 2200 L -1400 2200 Z`));
  document.querySelectorAll(".colline__bord").forEach((chemin) => chemin.setAttribute("d", haut));
  document.querySelectorAll(".colline__zone-herbe").forEach((zone) => zone.setAttribute("x", melanger(HERBE.avant, HERBE.apres, e)));
}

function creerCarte(canvas, pleinEcran) {
  const carte = {
    canvas,
    pleinEcran,
    ctx: canvas.getContext("2d"),
    projection: d3.geoOrthographic().clipAngle(90).precision(0.4),
    etat: {}
  };
  carte.chemin = d3.geoPath(carte.projection, carte.ctx);
  carte.dimensionner = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    const echelle = ratio * unite();
    carte.transformation = pleinEcran ? [echelle, 0, 0, echelle, ratio * margeX(), ratio * margeY()] : [echelle, 0, 0, echelle, 0, 0];
  };
  carte.effacer = () => {
    carte.ctx.setTransform(1, 0, 0, 1, 0, 0);
    carte.ctx.clearRect(0, 0, canvas.width, canvas.height);
    carte.ctx.setTransform(...carte.transformation);
  };
  carte.dimensionner();
  return carte;
}

function dessinerGlobe(carte, opacite = 1) {
  const { ctx, projection, chemin } = carte;
  if (opacite <= 0) {
    return;
  }
  const [cx, cy] = projection.translate();
  const r = projection.scale();
  ctx.globalAlpha = opacite;
  const ocean = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ocean.addColorStop(0, COULEURS.ocean[0]);
  ocean.addColorStop(0.5, COULEURS.ocean[1]);
  ocean.addColorStop(1, COULEURS.ocean[2]);
  ctx.beginPath();
  chemin({ type: "Sphere" });
  ctx.fillStyle = ocean;
  ctx.fill();
  const terre = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.7, cy + r);
  terre.addColorStop(0, COULEURS.terre[0]);
  terre.addColorStop(0.5, COULEURS.terre[1]);
  terre.addColorStop(1, COULEURS.terre[2]);
  ctx.beginPath();
  chemin(cartes.terres);
  ctx.fillStyle = terre;
  ctx.fill();
  const limbe = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.15, cx, cy, r);
  limbe.addColorStop(0, "rgba(255, 255, 255, 0.18)");
  limbe.addColorStop(0.55, "rgba(255, 255, 255, 0)");
  limbe.addColorStop(1, "rgba(80, 90, 200, 0.32)");
  ctx.beginPath();
  chemin({ type: "Sphere" });
  ctx.fillStyle = limbe;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function dessinerTerre() {
  const carte = cartes.terre;
  const { ctx, etat } = carte;
  carte.effacer();
  carte.projection.translate([370, 370]).scale(etat.rayon).rotate([etat.longitude, -12]);
  dessinerGlobe(carte);
  if (etat.part > 0.001) {
    const r = etat.rayon;
    const debut = -Math.PI / 2;
    const fin = debut + etat.part * Math.PI * 2;
    const degrade = ctx.createLinearGradient(370, 370 - r, 370, 370 + r);
    degrade.addColorStop(0, COULEURS.part[0]);
    degrade.addColorStop(1, COULEURS.part[1]);
    ctx.beginPath();
    ctx.moveTo(370, 370);
    ctx.arc(370, 370, r, debut, fin);
    ctx.closePath();
    ctx.globalAlpha = 0.58;
    ctx.fillStyle = degrade;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(370, 370 - r);
    ctx.lineTo(370, 370);
    ctx.lineTo(370 + r * Math.cos(fin), 370 + r * Math.sin(fin));
    ctx.strokeStyle = COULEURS.frontiere;
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

function projectionEurope(etat) {
  const fond = cartes.cadres;
  const k = borner(etat.k || 0);
  const tourner = adoucir(borner(k / 0.6));
  const zoom = borner((k - 0.2) / 0.8);
  const rotation = [melanger(ROTATION_DEPART[0], ROTATION_EUROPE[0], tourner), melanger(ROTATION_DEPART[1], ROTATION_EUROPE[1], tourner)];
  let echelle = GLOBE_DEPART.rayon * (fond.europe.echelle / GLOBE_DEPART.rayon) ** zoom;
  let centre = [melanger(GLOBE_DEPART.centre[0], fond.europe.centre[0], zoom), melanger(GLOBE_DEPART.centre[1], fond.europe.centre[1], zoom)];
  const f = adoucir(borner(etat.f || 0));
  if (f > 0) {
    rotation[0] = melanger(ROTATION_EUROPE[0], ROTATION_FRANCE[0], f);
    rotation[1] = melanger(ROTATION_EUROPE[1], ROTATION_FRANCE[1], f);
    echelle = fond.europe.echelle * (fond.france.echelle / fond.europe.echelle) ** f;
    centre = [melanger(fond.europe.centre[0], fond.france.centre[0], f), melanger(fond.europe.centre[1], fond.france.centre[1], f)];
  }
  return { rotation, echelle, centre, plat: adoucir(borner((zoom - 0.62) / 0.33)), f };
}

function dessinerPays(carte, options) {
  const { ctx, chemin } = carte;
  const { plat, rouges, autres, franceRose } = options;
  ctx.lineJoin = "round";
  cartes.paysEurope.forEach((pays) => {
    const france = pays.id === "250";
    const opacite = france ? 1 : autres;
    if (opacite <= 0.001) {
      return;
    }
    ctx.globalAlpha = plat * opacite;
    ctx.beginPath();
    chemin(france ? cartes.franceMetro : pays);
    ctx.fillStyle = PAYS_UE.includes(pays.id) ? COULEURS.ue : COULEURS.horsUe;
    ctx.fill();
    const rang = PAYS_STRESS.indexOf(pays.id);
    if (rang >= 0 && rouges > rang) {
      ctx.globalAlpha = plat * opacite * borner(rouges - rang);
      ctx.fillStyle = COULEURS.stress;
      ctx.fill();
    }
    if (france && franceRose > 0) {
      ctx.globalAlpha = plat * franceRose;
      ctx.fillStyle = COULEURS.france[1];
      ctx.fill();
    }
    ctx.globalAlpha = plat * opacite;
    ctx.strokeStyle = COULEURS.frontiere;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

function dessinerEurope() {
  const carte = cartes.europe;
  const etat = carte.etat;
  const vue = projectionEurope(etat);
  carte.effacer();
  carte.projection.rotate(vue.rotation).scale(vue.echelle).translate(vue.centre);
  const apparition = borner(etat.apparition === undefined ? 1 : etat.apparition);
  carte.ctx.globalAlpha = 1;
  dessinerGlobe(carte, apparition * (1 - vue.plat));
  dessinerPays(carte, {
    plat: apparition * vue.plat,
    rouges: (etat.rouge || 0) * (1 - vue.f),
    autres: 1 - vue.f * 0.7,
    franceRose: vue.f
  });
}

function dessinerFrance() {
  const carte = cartes.france;
  const { ctx, chemin, etat } = carte;
  carte.effacer();
  carte.projection.rotate(ROTATION_FRANCE).scale(cartes.cadres.france.echelle).translate(cartes.cadres.france.centre);
  const apparition = borner(etat.apparition === undefined ? 1 : etat.apparition);
  const autres = borner(etat.autres || 0);
  if (autres > 0.001) {
    dessinerPays(carte, { plat: apparition, rouges: 0, autres, franceRose: 1 });
  }
  const relief = adoucir(borner(etat.relief || 0));
  const profondeur = RELIEF_FRANCE * relief;
  ctx.globalAlpha = apparition;
  ctx.lineJoin = "round";
  for (let d = profondeur; d > 0; d -= 1.5) {
    ctx.save();
    ctx.translate(0, d);
    ctx.beginPath();
    chemin(cartes.franceMetro);
    ctx.fillStyle = d > profondeur * 0.5 ? "#6B74E6" : COULEURS.flanc;
    ctx.fill();
    ctx.restore();
  }
  const [[x0, y0], [, y1]] = chemin.bounds(cartes.franceMetro);
  const dessus = ctx.createLinearGradient(x0, y0, x0, y1);
  dessus.addColorStop(0, COULEURS.france[0]);
  dessus.addColorStop(0.45, COULEURS.france[1]);
  dessus.addColorStop(1, COULEURS.france[2]);
  ctx.beginPath();
  chemin(cartes.franceMetro);
  ctx.fillStyle = COULEURS.france[1];
  ctx.fill();
  ctx.globalAlpha = apparition * relief;
  ctx.fillStyle = dessus;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function garderPolygones(pays, test) {
  const geometrie = pays.geometry;
  if (!geometrie) {
    return null;
  }
  const polygones = geometrie.type === "Polygon" ? [geometrie.coordinates] : geometrie.type === "MultiPolygon" ? geometrie.coordinates : [];
  const gardes = polygones.filter((polygone) => test(d3.geoCentroid({ type: "Polygon", coordinates: polygone })));
  if (!gardes.length) {
    return null;
  }
  return { type: "Feature", id: pays.id, properties: pays.properties, geometry: { type: "MultiPolygon", coordinates: gardes } };
}

async function chargerCartes() {
  try {
    if (typeof d3 === "undefined" || typeof topojson === "undefined" || MOUVEMENT_REDUIT) {
      throw new Error("cartes indisponibles");
    }
    const [monde, pays] = await Promise.all([
      fetch(CARTE_MONDE).then((reponse) => reponse.json()),
      fetch(CARTE_PAYS).then((reponse) => reponse.json())
    ]);
    cartes.terres = topojson.feature(monde, monde.objects.land);
    cartes.paysEurope = topojson.feature(pays, pays.objects.countries).features
      .filter((element) => !PAYS_EXCLUS.includes(element.id))
      .map((element) => garderPolygones(element, ([lon, lat]) => lon > -25 && lon < 45 && lat > 34.5 && lat < 72))
      .filter(Boolean);
    cartes.franceMetro = garderPolygones(cartes.paysEurope.find((element) => element.id === "250"), ([lon, lat]) => lon > -6 && lon < 10 && lat > 41 && lat < 52);
    const cadrer = (rotation, cadre, objet) => {
      const projection = d3.geoOrthographic().rotate(rotation).fitExtent(cadre, objet);
      return { echelle: projection.scale(), centre: projection.translate() };
    };
    cartes.cadres = {
      europe: cadrer(ROTATION_EUROPE, CADRE_EUROPE, { type: "FeatureCollection", features: cartes.paysEurope }),
      france: cadrer(ROTATION_FRANCE, CADRE_FRANCE, cartes.franceMetro)
    };
    cartes.terre = creerCarte(document.querySelector(".globe"), false);
    cartes.terre.etat = { rayon: 150, part: 0, longitude: -20 };
    cartes.europe = creerCarte(document.querySelector("[data-scene='europe'] .carte"), true);
    cartes.europe.etat = { k: 0, rouge: 0, f: 0, apparition: 0 };
    cartes.france = creerCarte(document.querySelector("[data-scene='france'] .carte"), true);
    cartes.france.etat = { autres: 0, relief: 0, apparition: 0 };
    cartes.disponible = true;
    gsap.ticker.add(animerCartes);
    window.addEventListener("resize", () => {
      [cartes.terre, cartes.europe, cartes.france].forEach((carte) => carte.dimensionner());
    });
  } catch (erreur) {
    document.documentElement.classList.add("sans-carte");
  }
}

function animerCartes(temps, delta) {
  const nom = nomDe(panneaux[actuel]);
  const visible = (scene) => nom === scene || panneaux.some((p) => nomDe(p) === scene && p.classList.contains("panneau--actif"));
  if (visible("terre")) {
    cartes.terre.etat.longitude += (VITESSE_GLOBE * delta) / 1000;
    dessinerTerre();
  }
  if (visible("europe")) {
    dessinerEurope();
  }
  if (visible("france")) {
    dessinerFrance();
  }
}

function orienterPointes() {
  const traits = document.querySelectorAll(".fleches__trait");
  document.querySelectorAll(".fleches__pointe").forEach((pointe, i) => {
    const trait = traits[i];
    const longueur = trait.getTotalLength();
    const fin = trait.getPointAtLength(longueur);
    const avant = trait.getPointAtLength(longueur - 6);
    const angle = (Math.atan2(fin.y - avant.y, fin.x - avant.x) * 180) / Math.PI;
    pointe.setAttribute("transform", `translate(${fin.x} ${fin.y}) rotate(${angle})`);
    pointe.dataset.base = pointe.getAttribute("transform");
  });
}

function preparerVerre() {
  const svg = document.querySelector("svg[data-integre='verre']");
  if (!svg) {
    return;
  }
  const ns = "http://www.w3.org/2000/svg";
  const defs = svg.querySelector("defs") || svg.insertBefore(document.createElementNS(ns, "defs"), svg.firstChild);
  const clip = document.createElementNS(ns, "clipPath");
  clip.id = "verre-niveau";
  const vague = document.createElementNS(ns, "path");
  vague.id = "verre-vague-niveau";
  vague.setAttribute("d", cheminVague(-128, 260, 64, 3.5, 320));
  clip.append(vague);
  defs.append(clip);
  const eau = svg.querySelector("[id='verre-eau']");
  const nuance = svg.querySelector("[id='verre-nuance']");
  [eau, nuance].forEach((element) => element && element.setAttribute("clip-path", "url(#verre-niveau)"));
  const bulles = document.createElementNS(ns, "g");
  bulles.setAttribute("clip-path", "url(#verre-niveau)");
  [[30, 220, 3], [58, 228, 2.2], [84, 214, 2.6], [104, 226, 1.8], [44, 200, 1.6]].forEach(([cx, cy, r]) => {
    const bulle = document.createElementNS(ns, "circle");
    bulle.setAttribute("cx", cx);
    bulle.setAttribute("cy", cy);
    bulle.setAttribute("r", r);
    bulle.setAttribute("class", "verre__bulle");
    bulle.setAttribute("fill", "#FFFFFF");
    bulles.append(bulle);
  });
  (nuance || eau).after(bulles);
}

const ELEMENTS_ANIMES = ".scene > *, .groupe > *, .ecran > *, .fil, .bulle, .engagement__choix, .quiz__signe, .goutte-niveau__plein, .bol__image";
const TRAITS_SVG = ".croix__trait, .biffure__trait, .molecule__liaison, .separateur__trait, .fleches__trait, .jets__arc, .jets__reflet";
const PARTIES_SVG = ".fil__bout, .molecule__atome, .loupe__zoom, .microplastiques__grain, .verre__bulle, svg[data-integre] [id]";

function remettre(panneau) {
  gsap.set(panneau, { clearProps: "clipPath,transform,opacity" });
  panneau.querySelectorAll(ELEMENTS_ANIMES).forEach((element) => {
    gsap.set(element, { clearProps: "transform,opacity,clipPath,visibility,filter" });
    if (element.dataset.rotation) {
      gsap.set(element, { rotation: Number(element.dataset.rotation), transformOrigin: "50% 50%" });
    }
  });
  panneau.querySelectorAll(TRAITS_SVG).forEach((element) => {
    gsap.set(element, { clearProps: "opacity,strokeDashoffset" });
  });
  panneau.querySelectorAll(PARTIES_SVG).forEach((element) => {
    gsap.set(element, { clearProps: "transform,opacity,strokeDashoffset,clipPath" });
  });
  panneau.querySelectorAll(".fleches__pointe").forEach((pointe) => {
    gsap.set(pointe, { clearProps: "transform,opacity" });
    if (pointe.dataset.base) {
      pointe.setAttribute("transform", pointe.dataset.base);
    }
  });
  panneau.querySelectorAll(".jets--coule").forEach((element) => element.classList.remove("jets--coule"));
  panneau.querySelectorAll("[data-lottie]").forEach((boite) => lireLottie(boite, false));
}

function construireEntree(panneau, contexte) {
  const tl = gsap.timeline({ paused: true });
  const s = (selecteur) => panneau.querySelectorAll(selecteur);
  const choregraphie = ENTREES[nomDe(panneau)];
  if (choregraphie) {
    choregraphie(s, tl, panneau, contexte);
  }
  return tl;
}

function jouerEntree(entree) {
  entreeEnCours = entree;
  entree.play();
  const verrou = gsap.utils.clamp(VERROU_MIN, VERROU_MAX, entree.duration() * PART_VERROU);
  verrouJusqua = performance.now() + verrou * 1000;
}

function typeDeTransition(depart, arrivee, direction) {
  if (Math.abs(panneaux.indexOf(arrivee) - panneaux.indexOf(depart)) !== 1) {
    return "fondu";
  }
  const axe = Object.keys(PANORAMIQUES).find((cle) => PANORAMIQUES[cle].includes(nomDe(depart)) && PANORAMIQUES[cle].includes(nomDe(arrivee)));
  if (axe) {
    return axe;
  }
  return direction > 0 && SUITES[nomDe(depart)] ? "suite" : "fondu";
}

function mettreAJourInterface() {
  const panneau = panneaux[actuel];
  const acte = acteDe(panneau);
  navigation.classList.toggle("navigation--cachee", estTitre(panneau));
  navigation.classList.toggle("navigation--claire", panneau.dataset.fond === "sombre");
  liensActes.forEach((lien) => {
    const cible = lien.dataset.cible;
    const duMemeActe = panneaux.filter((p) => acteDe(p) === cible && !estTitre(p));
    let part = Number(cible) < Number(acte) ? 1 : 0;
    if (cible === acte) {
      part = estTitre(panneau) ? 0 : (duMemeActe.indexOf(panneau) + 1) / duMemeActe.length;
      lien.setAttribute("aria-current", "step");
    } else {
      lien.removeAttribute("aria-current");
    }
    lien.classList.toggle("navigation__acte--actif", cible === acte);
    gsap.to(lien.querySelector(".navigation__remplissage"), { scaleY: part, duration: 0.8, ease: "power2.out" });
  });
  gsap.to(indice, { opacity: nomDe(panneau) === "terre" && !dejaDefile ? 1 : 0, duration: 0.5, delay: nomDe(panneau) === "terre" ? 3 : 0, overwrite: true });
}

function afficher(panneau) {
  panneaux.forEach((p) => {
    p.classList.toggle("panneau--actif", p === panneau);
    p.setAttribute("aria-hidden", p === panneau ? "false" : "true");
    p.inert = p !== panneau;
  });
}

function aller(index) {
  if (index < 0 || index >= panneaux.length || index === actuel || enMouvement) {
    return;
  }
  const depart = panneaux[actuel];
  const arrivee = panneaux[index];
  const direction = index > actuel ? 1 : -1;
  const type = typeDeTransition(depart, arrivee, direction);
  if (nomDe(depart) === "terre") {
    dejaDefile = true;
  }
  enMouvement = true;
  actuel = index;
  mettreAJourInterface();
  if (entreeEnCours) {
    if (type === "fondu") {
      entreeEnCours.pause();
    } else {
      entreeEnCours.progress(1);
    }
    entreeEnCours.kill();
    entreeEnCours = null;
  }

  const terminer = () => {
    afficher(arrivee);
    remettre(depart);
    enMouvement = false;
  };

  if (type === "suite") {
    remettre(arrivee);
    const sortie = gsap.timeline();
    SUITES[nomDe(depart)](depart, sortie, arrivee);
    sortie.call(() => {
      remettre(arrivee);
      const entree = construireEntree(arrivee, { continu: true, direction });
      terminer();
      jouerEntree(entree);
    });
    return;
  }

  remettre(arrivee);
  const entree = construireEntree(arrivee, { continu: type !== "fondu", direction });
  arrivee.classList.add("panneau--actif");

  if (type === "fondu") {
    gsap.timeline({ onComplete: terminer })
      .fromTo(arrivee, { opacity: 0 }, { opacity: 1, duration: DUREE_FONDU, ease: "power1.inOut" }, 0)
      .to(depart, { opacity: 0, duration: DUREE_FONDU, ease: "power1.inOut" }, 0)
      .call(() => jouerEntree(entree), null, ENTREE_APRES_FONDU);
    return;
  }

  const vertical = type === "vertical";
  const propriete = vertical ? "yPercent" : "xPercent";
  const duree = vertical ? FIL.glisse.duree : DUREE_PANORAMIQUE;
  const courbe = vertical ? FIL.glisse.ease : "power2.inOut";
  gsap.timeline({ onComplete: terminer })
    .fromTo(arrivee, { [propriete]: 100 * direction }, { [propriete]: 0, duration: duree, ease: courbe }, 0)
    .to(depart, { [propriete]: -100 * direction, duration: duree, ease: courbe }, 0)
    .call(() => jouerEntree(entree), null, duree * ENTREE_PENDANT_PANORAMIQUE);
}

function suivant() {
  aller(actuel + 1);
}

function precedent() {
  let index = actuel - 1;
  while (index >= 0 && estTitre(panneaux[index])) {
    index -= 1;
  }
  aller(index);
}

function geste(direction) {
  const maintenant = performance.now();
  const silence = maintenant - dernierEvenement;
  dernierEvenement = maintenant;
  if (enMouvement || estTitre(panneaux[actuel]) || maintenant < verrouJusqua || silence < SILENCE_GESTE) {
    return;
  }
  if (direction > 0) {
    suivant();
  } else {
    precedent();
  }
}

function brancherGestes() {
  window.addEventListener("wheel", (evenement) => {
    evenement.preventDefault();
    if (Math.abs(evenement.deltaY) < SEUIL_MOLETTE && Math.abs(evenement.deltaX) < SEUIL_MOLETTE) {
      return;
    }
    const delta = Math.abs(evenement.deltaY) >= Math.abs(evenement.deltaX) ? evenement.deltaY : evenement.deltaX;
    geste(delta > 0 ? 1 : -1);
  }, { passive: false });

  let departTouche = null;
  window.addEventListener("touchstart", (evenement) => {
    departTouche = evenement.target.closest("input") ? null : { x: evenement.touches[0].clientX, y: evenement.touches[0].clientY };
  }, { passive: true });
  window.addEventListener("touchend", (evenement) => {
    if (!departTouche) {
      return;
    }
    const dx = departTouche.x - evenement.changedTouches[0].clientX;
    const dy = departTouche.y - evenement.changedTouches[0].clientY;
    departTouche = null;
    const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    if (Math.abs(delta) > SEUIL_BALAYAGE) {
      dernierEvenement = 0;
      geste(delta > 0 ? 1 : -1);
    }
  });

  window.addEventListener("keydown", (evenement) => {
    const cible = evenement.target instanceof Element ? evenement.target : document.body;
    if (cible.closest("input, textarea, select") || estTitre(panneaux[actuel])) {
      return;
    }
    const surBouton = cible.closest("button, a, label");
    const avancer = ["ArrowDown", "ArrowRight", "PageDown"].includes(evenement.key) || (evenement.key === " " && !surBouton);
    const reculer = ["ArrowUp", "ArrowLeft", "PageUp"].includes(evenement.key);
    if (avancer || reculer || evenement.key === "Home" || evenement.key === "End") {
      evenement.preventDefault();
      dernierEvenement = 0;
      verrouJusqua = 0;
      if (avancer) {
        suivant();
      } else if (reculer) {
        precedent();
      } else if (evenement.key === "Home") {
        aller(0);
      } else {
        aller(panneaux.length - 1);
      }
    }
  });
}

function brancherNavigation() {
  document.querySelectorAll("[data-cible]").forEach((lien) => {
    lien.addEventListener("click", (evenement) => {
      evenement.preventDefault();
      const index = panneaux.findIndex((p) => acteDe(p) === lien.dataset.cible);
      verrouJusqua = 0;
      aller(index);
    });
  });
}

function preparerDecor() {
  document.querySelectorAll(".pose[style*='--r']").forEach((element) => {
    element.dataset.rotation = parseFloat(element.style.getPropertyValue("--r"));
  });
  document.querySelectorAll(".anneau__part").forEach((part) => {
    const valeur = Math.max(Number(part.dataset.part) - 0.6, 0.4);
    part.dataset.trait = `${valeur} ${100 - valeur}`;
    part.style.strokeDasharray = part.dataset.trait;
    part.style.strokeDashoffset = -Number(part.dataset.depart);
  });
  preparerVerre();
  orienterPointes();
  dessinerColline(0);
  panneaux.forEach((panneau) => {
    if (panneau !== panneaux[actuel]) {
      remettre(panneau);
    }
  });
}

function preparerVagues() {
  document.querySelectorAll(".titre__eau").forEach((vague) => {
    vague.setAttribute("d", cheminVague(-1600, 3400, 200, 14, 3200));
  });
}

async function integrerSvg(image) {
  const nom = image.dataset.integrer;
  try {
    const reponse = await fetch(image.getAttribute("src"));
    const conteneur = document.createElement("div");
    conteneur.innerHTML = await reponse.text();
    const svg = conteneur.querySelector("svg");
    const identifiants = new Map();
    svg.querySelectorAll("[id]").forEach((element) => {
      const nouveau = `${nom}-${element.id.replace(/\s+/g, "-")}`;
      identifiants.set(element.id, nouveau);
      element.id = nouveau;
    });
    svg.querySelectorAll("*").forEach((element) => {
      Array.from(element.attributes).forEach((attribut) => {
        if (attribut.value.includes("#")) {
          attribut.value = attribut.value.replace(/#([\w-]+)/g, (tout, id) => (identifiants.has(id) ? `#${identifiants.get(id)}` : tout));
        }
      });
    });
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.setAttribute("class", image.className);
    svg.setAttribute("style", image.getAttribute("style"));
    svg.dataset.integre = nom;
    if (image.alt) {
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", image.alt);
    } else {
      svg.setAttribute("aria-hidden", "true");
    }
    image.replaceWith(svg);
  } catch (erreur) {
    image.dataset.integre = "non";
  }
}

function lancerLottie() {
  if (typeof lottie === "undefined") {
    return;
  }
  document.querySelectorAll("[data-lottie]").forEach((conteneur) => {
    const animation = lottie.loadAnimation({
      container: conteneur,
      renderer: "svg",
      loop: true,
      autoplay: false,
      path: conteneur.dataset.lottie
    });
    animationsLottie.set(conteneur, animation);
  });
}

function courbeFil(depuis, vers, cote, ecart = FIL.ecart) {
  const milieu = [(depuis[0] + vers[0]) / 2 + cote * ecart, (depuis[1] + vers[1]) / 2];
  const pente = [(vers[0] - depuis[0]) / 4, (vers[1] - depuis[1]) / 4];
  const avant = (milieu[1] - depuis[1]) * FIL.tension;
  const apres = (vers[1] - milieu[1]) * FIL.tension;
  const texte = (x, y) => `${Math.round(x)} ${Math.round(y)}`;
  return `C${texte(depuis[0], depuis[1] + avant)} ${texte(milieu[0] - pente[0], milieu[1] - pente[1])} ${texte(...milieu)} C${texte(milieu[0] + pente[0], milieu[1] + pente[1])} ${texte(vers[0], vers[1] - apres)} ${texte(...vers)}`;
}
function traverseeFil(depuis, vers) {
  const k = (vers[1] - depuis[1]) / 2;
  return `C${depuis[0]} ${depuis[1] + k} ${vers[0]} ${vers[1] - k} ${vers[0]} ${vers[1]}`;
}

function longueurFil(y) {
  let bas = 0;
  let haut = fil.total;
  while (haut - bas > 1) {
    const milieu = (bas + haut) / 2;
    if (fil.mesure.getPointAtLength(milieu).y < y) {
      bas = milieu;
    } else {
      haut = milieu;
    }
  }
  return haut;
}

function preparerFil() {
  fil.panneaux = panneaux.filter((panneau) => panneau.querySelector(".fil"));
  fil.hauteur = Math.max(900, window.innerHeight / unite());
  fil.marge = (fil.hauteur - 900) / 2;
  if (!fil.mesure) {
    fil.mesure = document.createElementNS("http://www.w3.org/2000/svg", "path");
    fil.mesure.setAttribute("fill", "none");
    fil.mesure.setAttribute("visibility", "hidden");
    fil.panneaux[0].querySelector(".fil").appendChild(fil.mesure);
  }
  let d = `M${FIL.depart[0]} ${FIL.depart[1]}`;
  let precedent = FIL.depart;
  fil.panneaux.forEach((panneau, rang) => {
    const points = FIL.points[nomDe(panneau)];
    const decaler = (point) => [point[0], point[1] + rang * fil.hauteur];
    const entree = decaler(points.entree);
    d += ` ${courbeFil(precedent, entree, rang % 2 === 0 ? -1 : 1, points.ecart)}`;
    if (points.sortie) {
      const sortie = decaler(points.sortie);
      d += ` ${traverseeFil(entree, sortie)}`;
      precedent = sortie;
    }
  });
  fil.mesure.setAttribute("d", d);
  fil.total = fil.mesure.getTotalLength();
  const dernier = fil.panneaux.length - 1;
  fil.bords = fil.panneaux.map((panneau, rang) => (rang === 0 ? 0 : longueurFil(rang * fil.hauteur - fil.marge)));
  fil.arrets = fil.panneaux.map((panneau, rang) => (rang === dernier ? fil.total : longueurFil((rang + 1) * fil.hauteur - fil.marge + FIL.depasse)));
  fil.traces = fil.panneaux.map((panneau, rang) => {
    const trace = panneau.querySelector(".fil__trace");
    trace.setAttribute("d", d);
    trace.setAttribute("transform", `translate(0 ${-rang * fil.hauteur})`);
    trace.style.strokeDasharray = `${fil.total} ${fil.total + 100}`;
    return trace;
  });
}

function redimensionnerFil() {
  const pointe = fil.mesure.getPointAtLength(fil.etat.longueur);
  const rang = Math.max(0, Math.floor((pointe.y + fil.marge) / fil.hauteur));
  const decalage = pointe.y - rang * fil.hauteur;
  const enCours = Boolean(fil.tween);
  arreterFil();
  preparerFil();
  dessinerFil(fil.etat.longueur === 0 ? 0 : longueurFil(rang * fil.hauteur + decalage));
  const ici = fil.panneaux.indexOf(panneaux[actuel]);
  if (enCours && ici >= 0) {
    tracerFil(fil.arrets[ici]);
  }
}

function lancerAmbiance() {
  gsap.to(".flotte", { yPercent: -7, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.3 });
  gsap.to(".fleche-monte", { yPercent: -22, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.2 });
  gsap.to(".quiz__signe:nth-child(2)", { yPercent: -16, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
  gsap.to(".fil__bout", { attr: { r: 22 }, duration: 0.8, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".titre__eau", { x: -200, duration: 1.8, ease: "none", repeat: -1 });
  gsap.to("#verre-vague-niveau", { x: -64, duration: 1.4, ease: "none", repeat: -1 });
  document.querySelectorAll(".titre__bulle").forEach((bulle, i) => {
    gsap.fromTo(bulle, { y: 0, opacity: 0 }, { keyframes: { y: [0, -90, -190], opacity: [0, 0.8, 0] }, duration: 2.4, ease: "none", repeat: -1, delay: (i % 6) * 0.4 });
  });
  document.querySelectorAll(".verre__bulle").forEach((bulle, i) => {
    gsap.to(bulle, { attr: { cy: `-=${120 + i * 14}` }, duration: 2 + i * 0.3, ease: "none", repeat: -1, delay: i * 0.4 });
  });
  MICROBES.forEach((nom, i) => {
    gsap.to(`[id='bouteille-${nom}']`, { x: gsap.utils.random(-14, 14), y: gsap.utils.random(-18, 18), rotation: gsap.utils.random(-14, 14), transformOrigin: "50% 50%", duration: gsap.utils.random(1.8, 2.8), ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.15 });
  });
  document.querySelectorAll(".microplastiques__grain").forEach((grain, i) => {
    gsap.to(grain, { x: gsap.utils.random(-120, 160), y: gsap.utils.random(-90, 90), duration: gsap.utils.random(2.6, 4.2), ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.1 });
  });
}

function survoler(elements, echelle, garder = () => false) {
  elements.forEach((element) => {
    const grossir = () => gsap.to(element, { scale: echelle, duration: DUREE_SURVOL, ease: "power3.out", overwrite: "auto" });
    const reduire = () => {
      if (!garder(element)) {
        gsap.to(element, { scale: 1, duration: DUREE_SURVOL, ease: "power3.out", overwrite: "auto" });
      }
    };
    element.addEventListener("mouseenter", grossir);
    element.addEventListener("focus", grossir);
    element.addEventListener("mouseleave", reduire);
    element.addEventListener("blur", reduire);
    element.reduire = reduire;
  });
}

function brancherReparation() {
  const cle = document.querySelector("[data-scene='goutte'] .cle");
  const reparer = () => {
    if (!cle.classList.contains("cle--attente") || !entreeEnCours) {
      return;
    }
    verrouJusqua = 0;
    entreeEnCours.play();
  };
  cle.addEventListener("click", reparer);
  cle.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      reparer();
    }
  });
}

function brancherQuiz() {
  survoler(document.querySelectorAll("[data-quiz]"), ECHELLE_SURVOL_QUIZ);
  document.querySelectorAll("[data-quiz]").forEach((choix) => {
    choix.addEventListener("click", () => {
      verrouJusqua = 0;
      dernierEvenement = 0;
      suivant();
    });
  });
}

function brancherAnneau() {
  const anneau = document.querySelector(".anneau");
  const total = document.querySelector(".anneau__total");
  const legende = document.querySelector(".anneau__legende");
  const parts = anneau.querySelectorAll(".anneau__part");
  const montrer = (bulle) => {
    anneau.classList.add("anneau--survol");
    parts.forEach((part) => part.classList.toggle("anneau__part--actif", part.dataset.usage === bulle.dataset.usage));
    total.textContent = bulle.querySelector(".bulle__valeur").textContent;
    legende.textContent = bulle.querySelector(".bulle__nom").textContent;
  };
  const cacher = () => {
    anneau.classList.remove("anneau--survol");
    total.textContent = "145 L";
    legende.textContent = "par jour";
  };
  survoler(document.querySelectorAll(".bulle"), ECHELLE_SURVOL_BULLE, (bulle) => bulle.classList.contains("bulle--active"));
  document.querySelectorAll(".bulle").forEach((bulle) => {
    bulle.addEventListener("mouseenter", () => montrer(bulle));
    bulle.addEventListener("focus", () => montrer(bulle));
    bulle.addEventListener("mouseleave", cacher);
    bulle.addEventListener("blur", cacher);
    bulle.addEventListener("click", () => {
      const active = bulle.classList.toggle("bulle--active");
      document.querySelectorAll(".bulle").forEach((autre) => {
        if (autre !== bulle && autre.classList.contains("bulle--active")) {
          autre.classList.remove("bulle--active");
          autre.reduire();
        }
      });
      if (active) {
        montrer(bulle);
      } else {
        cacher();
      }
    });
  });
}

function brancherDevine() {
  const bloc = document.querySelector(".devine");
  const curseur = bloc.querySelector(".devine__curseur");
  const bulle = bloc.querySelector(".devine__bulle");
  const verdict = bloc.querySelector(".devine__verdict");
  const majCurseur = () => {
    bloc.style.setProperty("--pct", (Number(curseur.value) / Number(curseur.max)) * 100);
    bulle.textContent = `${formatNombre(Number(curseur.value), 0)} L`;
  };
  curseur.addEventListener("input", () => {
    verdict.textContent = "";
    majCurseur();
  });
  curseur.addEventListener("wheel", (evenement) => {
    evenement.preventDefault();
    evenement.stopPropagation();
    const pas = Number(curseur.step) * (evenement.deltaY > 0 ? -1 : 1);
    curseur.value = Number(curseur.value) + pas;
    majCurseur();
  }, { passive: false });
  bloc.querySelector(".devine__bouton").addEventListener("click", () => {
    const estimation = Number(curseur.value);
    const ecart = estimation - REPONSE_JEAN;
    verdict.textContent = Math.abs(ecart) <= ECART_TOLERE ? TEXTES.devineProche : ecart < 0 ? TEXTES.devineBas : TEXTES.devineHaut;
    const etat = { valeur: estimation };
    gsap.to(etat, {
      valeur: REPONSE_JEAN,
      duration: MOUVEMENT_REDUIT ? 0 : 1.2,
      ease: "power2.inOut",
      onUpdate: () => {
        curseur.value = Math.round(etat.valeur);
        majCurseur();
      }
    });
    if (suiteDevine) {
      suiteDevine.kill();
    }
    suiteDevine = gsap.delayedCall(DELAI_APRES_REPONSE, () => {
      if (nomDe(panneaux[actuel]) === "devine" && !enMouvement) {
        verrouJusqua = 0;
        suivant();
      }
    });
  });
  majCurseur();
}

function brancherEngagement() {
  const formulaire = document.querySelector(".engagement");
  const message = formulaire.querySelector(".engagement__message");
  const cases = formulaire.querySelectorAll(".engagement__case");
  const memoire = JSON.parse(localStorage.getItem(CLE_STOCKAGE) || "[]");
  cases.forEach((caseGeste) => {
    caseGeste.checked = memoire.includes(caseGeste.value);
  });
  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const choisis = Array.from(cases).filter((caseGeste) => caseGeste.checked).map((caseGeste) => caseGeste.value);
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(choisis));
    message.textContent = choisis.length ? TEXTES.gestes(choisis.length) : TEXTES.aucunGeste;
  });
}

function attendrePolice() {
  if (!document.fonts || !document.fonts.load) {
    return Promise.resolve();
  }
  return Promise.race([
    document.fonts.load("900 230px Roboto"),
    new Promise((resoudre) => { setTimeout(resoudre, DELAI_POLICE); })
  ]);
}

async function demarrer() {
  if (MOUVEMENT_REDUIT || typeof gsap === "undefined") {
    document.documentElement.classList.add("sans-anim", "sans-carte");
    await Promise.all(Array.from(document.querySelectorAll("img[data-integrer]")).map(integrerSvg));
    brancherAnneau();
    brancherDevine();
    brancherEngagement();
    return;
  }

  gsap.config({ nullTargetWarn: false });
  await attendrePolice();
  preparerVagues();
  preparerFil();
  dessinerFil(MOUVEMENT_REDUIT ? fil.total : 0);
  window.addEventListener("resize", redimensionnerFil);
  afficher(panneaux[0]);
  mettreAJourInterface();
  brancherGestes();
  jouerEntree(construireEntree(panneaux[0], { continu: false, direction: 1 }));

  await Promise.all([
    Promise.all(Array.from(document.querySelectorAll("img[data-integrer]")).map(integrerSvg)),
    chargerCartes()
  ]);
  preparerDecor();
  lancerLottie();
  lancerAmbiance();
  brancherNavigation();
  brancherQuiz();
  brancherReparation();
  brancherAnneau();
  brancherDevine();
  brancherEngagement();
  pret = true;
  signalerPret();
}

demarrer();
