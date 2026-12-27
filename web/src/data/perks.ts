export type PerkKind = 'positive' | 'negative';

export interface Perk {
  id: string;
  kind: PerkKind;
  name: string;
  /** Positivos: valor negativo (restan). Negativos: valor positivo (suman). */
  points: number;
  effects: string[];
  icon: string;
}

export const PERKS: Perk[] = [
  {
    "id": "p1",
    "kind": "positive",
    "name": "Lockpicker",
    "points": -1,
    "effects": [
      "Unlock the ability to pick padlocks on doors and containers using a multitool"
    ],
    "icon": "/perks/p1.png"
  },
  {
    "id": "p2",
    "kind": "positive",
    "name": "Introvert",
    "points": -1,
    "effects": [
      "Skill progression speed is increased by 30% when playing solo"
    ],
    "icon": "/perks/p2.png"
  },
  {
    "id": "p3",
    "kind": "positive",
    "name": "Tap, Rack, Roll",
    "points": -1,
    "effects": [
      "Start with the Troubleshooting skill at level 40",
      "Malfunction clearing no longer requires inspection"
    ],
    "icon": "/perks/p3.png"
  },
  {
    "id": "p4",
    "kind": "positive",
    "name": "Juice Time",
    "points": -1,
    "effects": [
      "Consuming a juice drink grants the Painkiller effect for 240 seconds"
    ],
    "icon": "/perks/p4.png"
  },
  {
    "id": "p5",
    "kind": "positive",
    "name": "Diet",
    "points": -1,
    "effects": [
      "All provisions consume 50% less resource"
    ],
    "icon": "/perks/p5.png"
  },
  {
    "id": "p6",
    "kind": "positive",
    "name": "Lucky",
    "points": -1,
    "effects": [
      "Audentes fortuna iuvat!"
    ],
    "icon": "/perks/p6.png"
  },
  {
    "id": "p7",
    "kind": "positive",
    "name": "Enhanced Secure Container",
    "points": -2,
    "effects": [
      "Start with Secure Container Epsilon X with the ability to retain the FIR status of items inside even after death"
    ],
    "icon": "/perks/p7.png"
  },
  {
    "id": "p8",
    "kind": "positive",
    "name": "Fast Crafting",
    "points": -2,
    "effects": [
      "Start with the Crafting skill at level 40",
      "This skill's progression speed is increased by 100%"
    ],
    "icon": "/perks/p8.png"
  },
  {
    "id": "p9",
    "kind": "positive",
    "name": "Ref's Builders",
    "points": -2,
    "effects": [
      "Build Hideout zones with GP coins and Lega Medals"
    ],
    "icon": "/perks/p9.png"
  },
  {
    "id": "p10",
    "kind": "positive",
    "name": "Kleptomaniac",
    "points": -2,
    "effects": [
      "Start with the Search skill at level 40",
      "This skill's progression speed is increased by 100%"
    ],
    "icon": "/perks/p10.png"
  },
  {
    "id": "p11",
    "kind": "positive",
    "name": "Friend's Extract",
    "points": -2,
    "effects": [
      "One additional Scav extract is available in every PMC raid (if the location has them)"
    ],
    "icon": "/perks/p11.png"
  },
  {
    "id": "p12",
    "kind": "positive",
    "name": "Heavyweight",
    "points": -2,
    "effects": [
      "Movement speed is reduced by 5%",
      "Maximum carry weight is increased by 30 kg (overweight threshold increased by 5 kg)"
    ],
    "icon": "/perks/p12.png"
  },
  {
    "id": "p13",
    "kind": "positive",
    "name": "Sailor's Nostalgia",
    "points": -2,
    "effects": [
      "Consuming canned fish grants the Health Regeneration (+1) effect for 600 seconds"
    ],
    "icon": "/perks/p13.png"
  },
  {
    "id": "p14",
    "kind": "positive",
    "name": "Street Tax",
    "points": -2,
    "effects": [
      "Once per week, some Scavs pay you for protection"
    ],
    "icon": "/perks/p14.png"
  },
  {
    "id": "p15",
    "kind": "positive",
    "name": "The Tarkov Shooter",
    "points": -2,
    "effects": [
      "Start with the Bolt-action Rifles skill at level 51"
    ],
    "icon": "/perks/p15.png"
  },
  {
    "id": "p16",
    "kind": "positive",
    "name": "Hypodipsia",
    "points": -2,
    "effects": [
      "Hydration is consumed 50% slower"
    ],
    "icon": "/perks/p16.png"
  },
  {
    "id": "p17",
    "kind": "positive",
    "name": "Polyphagia",
    "points": -2,
    "effects": [
      "Energy is consumed 45% slower"
    ],
    "icon": "/perks/p17.png"
  },
  {
    "id": "p18",
    "kind": "positive",
    "name": "Sturdy Bones",
    "points": -2,
    "effects": [
      "Limb fracture chance is decreased by 50%",
      "Falling from heights deals 30% less damage"
    ],
    "icon": "/perks/p18.png"
  },
  {
    "id": "p19",
    "kind": "positive",
    "name": "Cold-Blooded",
    "points": -2,
    "effects": [
      "Your in-raid body temperature is lower, making you significantly harder to see with thermal optics"
    ],
    "icon": "/perks/p19.png"
  },
  {
    "id": "p20",
    "kind": "positive",
    "name": "Advanced Hideout",
    "points": -4,
    "effects": [
      "Start with pre-built Hideout zones: Bitcoin Farm, Gym, Scav Case, and more"
    ],
    "icon": "/perks/p20.png"
  },
  {
    "id": "p21",
    "kind": "positive",
    "name": "Peacekeeper's Insurance",
    "points": -3,
    "effects": [
      "Peacekeeper provides gear insurance service for Euros"
    ],
    "icon": "/perks/p21.png"
  },
  {
    "id": "p22",
    "kind": "positive",
    "name": "Safecracker",
    "points": -4,
    "effects": [
      "Mechanical keys and keycards have a 40% chance not to lose durability when used"
    ],
    "icon": "/perks/p22.png"
  },
  {
    "id": "p23",
    "kind": "positive",
    "name": "Bushborne",
    "points": -4,
    "effects": [
      "Walking in vegetation generates 75% less noise and doesn't inflict movement slowdown"
    ],
    "icon": "/perks/p23.png"
  },
  {
    "id": "p24",
    "kind": "positive",
    "name": "Sprinter",
    "points": -4,
    "effects": [
      "Running speed is increased by 15%"
    ],
    "icon": "/perks/p24.png"
  },
  {
    "id": "p25",
    "kind": "positive",
    "name": "Prodigy",
    "points": -3,
    "effects": [
      "Skill progression speed is increased by 20%"
    ],
    "icon": "/perks/p25.png"
  },
  {
    "id": "p26",
    "kind": "positive",
    "name": "Marathon Runner",
    "points": -5,
    "effects": [
      "Arm and leg stamina is consumed 25% slower"
    ],
    "icon": "/perks/p26.png"
  },
  {
    "id": "p27",
    "kind": "positive",
    "name": "Youth",
    "points": -6,
    "effects": [
      "Energy is consumed 20% slower",
      "Arm and leg stamina is increased by 25 points"
    ],
    "icon": "/perks/p27.png"
  },
  {
    "id": "p28",
    "kind": "positive",
    "name": "Hercules",
    "points": -6,
    "effects": [
      "Start with the Strength and Endurance skills at level 20"
    ],
    "icon": "/perks/p28.png"
  },
  {
    "id": "p29",
    "kind": "positive",
    "name": "Thrombophilia",
    "points": -6,
    "effects": [
      "Bleeding chance is decreased by 100%"
    ],
    "icon": "/perks/p29.png"
  },
  {
    "id": "p30",
    "kind": "positive",
    "name": "Average",
    "points": -8,
    "effects": [
      "All character skills are set to level 30 but cannot be leveled further"
    ],
    "icon": "/perks/p30.png"
  },
  {
    "id": "p31",
    "kind": "positive",
    "name": "Kappa Protocol",
    "points": -8,
    "effects": [
      "Start with Secure container Kappa"
    ],
    "icon": "/perks/p31.png"
  },
  {
    "id": "n1",
    "kind": "negative",
    "name": "Well That Hurt!",
    "points": 1,
    "effects": [
      "All medkit uses consume 33% more resource"
    ],
    "icon": "/perks/n1.png"
  },
  {
    "id": "n2",
    "kind": "negative",
    "name": "Polydipsia",
    "points": 1,
    "effects": [
      "Hydration is consumed 25% faster"
    ],
    "icon": "/perks/n2.png"
  },
  {
    "id": "n3",
    "kind": "negative",
    "name": "Chronic Fatigue Syndrome",
    "points": 1,
    "effects": [
      "Energy is consumed 20% faster"
    ],
    "icon": "/perks/n3.png"
  },
  {
    "id": "n4",
    "kind": "negative",
    "name": "Third Leg",
    "points": 1,
    "effects": [
      "Movement speed is decreased by 2%",
      "Buying items at Therapist is 5% cheaper"
    ],
    "icon": "/perks/n4.png"
  },
  {
    "id": "n5",
    "kind": "negative",
    "name": "Unlucky",
    "points": 1,
    "effects": [
      "Your bad luck can sometimes have dire consequences"
    ],
    "icon": "/perks/n5.png"
  },
  {
    "id": "n6",
    "kind": "negative",
    "name": "Schizo",
    "points": 2,
    "effects": [
      "Your character occasionally hears phantom sounds"
    ],
    "icon": "/perks/n6.png"
  },
  {
    "id": "n7",
    "kind": "negative",
    "name": "No Repairs",
    "points": 2,
    "effects": [
      "Items cannot be repaired through traders"
    ],
    "icon": "/perks/n7.png"
  },
  {
    "id": "n8",
    "kind": "negative",
    "name": "Loose Tongue",
    "points": 2,
    "effects": [
      "Your character occasionally does a voice line after performing any action"
    ],
    "icon": "/perks/n8.png"
  },
  {
    "id": "n9",
    "kind": "negative",
    "name": "Three-Fingered",
    "points": 2,
    "effects": [
      "15% chance of dropping a magazine when reloading"
    ],
    "icon": "/perks/n9.png"
  },
  {
    "id": "n10",
    "kind": "negative",
    "name": "No Love From Fence",
    "points": 2,
    "effects": [
      "Start with Fence reputation at -70"
    ],
    "icon": "/perks/n10.png"
  },
  {
    "id": "n11",
    "kind": "negative",
    "name": "Zero to Hero",
    "points": 2,
    "effects": [
      "Start with a completely empty character, no bonus items"
    ],
    "icon": "/perks/n11.png"
  },
  {
    "id": "n12",
    "kind": "negative",
    "name": "Hemophilia",
    "points": 2,
    "effects": [
      "Bleeding chance is increased by 70%"
    ],
    "icon": "/perks/n12.png"
  },
  {
    "id": "n13",
    "kind": "negative",
    "name": "Osteoporosis",
    "points": 2,
    "effects": [
      "Limb fracture chance is increased by 50%",
      "Falling from heights deals 50% more damage"
    ],
    "icon": "/perks/n13.png"
  },
  {
    "id": "n14",
    "kind": "negative",
    "name": "Dr. Jekyll",
    "points": 2,
    "effects": [
      "After gaining the Fresh Wound status, it cannot be removed until the end of the raid"
    ],
    "icon": "/perks/n14.png"
  },
  {
    "id": "n15",
    "kind": "negative",
    "name": "Allergic",
    "points": 2,
    "effects": [
      "Become allergic to 4 random items from the Provisions or Medication category"
    ],
    "icon": "/perks/n15.png"
  },
  {
    "id": "n16",
    "kind": "negative",
    "name": "Extrovert",
    "points": 1,
    "effects": [
      "Skill progression speed is decreased by 30% when playing solo in raids"
    ],
    "icon": "/perks/n16.png"
  },
  {
    "id": "n17",
    "kind": "negative",
    "name": "Shaky Aim",
    "points": 3,
    "effects": [
      "Aiming for more than 3 seconds causes hand tremors, pain, and tunnel vision"
    ],
    "icon": "/perks/n17.png"
  },
  {
    "id": "n18",
    "kind": "negative",
    "name": "No Scav Runs",
    "points": 3,
    "effects": [
      "Unable to play as a Scav"
    ],
    "icon": "/perks/n18.png"
  },
  {
    "id": "n19",
    "kind": "negative",
    "name": "Coagulopathy",
    "points": 3,
    "effects": [
      "Any bleeding immediately becomes a Heavy Bleeding"
    ],
    "icon": "/perks/n19.png"
  },
  {
    "id": "n20",
    "kind": "negative",
    "name": "Deadline",
    "points": 3,
    "effects": [
      "You must reach any ending within 30 days. Failure to meet the deadline results in a wipe for the seasonal character"
    ],
    "icon": "/perks/n20.png"
  },
  {
    "id": "n21",
    "kind": "negative",
    "name": "Exhaustion",
    "points": 4,
    "effects": [
      "Arm and leg stamina is reduced by 20 points"
    ],
    "icon": "/perks/n21.png"
  },
  {
    "id": "n22",
    "kind": "negative",
    "name": "Personality Vacuum",
    "points": 5,
    "effects": [
      "Charisma skill cannot be increased",
      "All trader items and services cost 50% more"
    ],
    "icon": "/perks/n22.png"
  },
  {
    "id": "n23",
    "kind": "negative",
    "name": "Broken Secure Container",
    "points": 6,
    "effects": [
      "Secure container can only be filled with cash, keys, dogtags, stimulants, special equipment, certain containers, and Battle Pass documents"
    ],
    "icon": "/perks/n23.png"
  },
  {
    "id": "n24",
    "kind": "negative",
    "name": "Incompetent",
    "points": 8,
    "effects": [
      "Skill progression speed is decreased by 100%"
    ],
    "icon": "/perks/n24.png"
  },
  {
    "id": "n25",
    "kind": "negative",
    "name": "No Flea Market",
    "points": 8,
    "effects": [
      "Trading with players on the Flea Market is disabled"
    ],
    "icon": "/perks/n25.png"
  }
];

export interface PerkText {
  name: string;
  effects: string[];
}

/**
 * Traducciones al español tomadas de la página en español de Tarkov Market
 * para UNTAR Control (https://tarkov-market.com/es/season-2/perks).
 */
export const PERKS_ES: Record<string, PerkText> = {
  p1: {
    name: 'Ganzúa',
    effects: ['Abre candados de puertas y contenedores con una multiherramienta.'],
  },
  p2: {
    name: 'Introvertido',
    effects: ['Las habilidades progresan un 30% más rápido en solitario.'],
  },
  p3: {
    name: 'Experto en averías',
    effects: ['Resolución de problemas empieza en 40; elimina fallos sin inspeccionar el arma.'],
  },
  p4: {
    name: 'Hora del zumo',
    effects: ['Los zumos dan analgesia durante 240 segundos.'],
  },
  p5: {
    name: 'Dieta',
    effects: ['Las provisiones gastan un 50% menos de su recurso.'],
  },
  p6: {
    name: 'Afortunado',
    effects: ['La fortuna favorece a los valientes; el efecto exacto no se explica.'],
  },
  p7: {
    name: 'Contenedor seguro mejorado',
    effects: ['Empiezas con Epsilon X; su contenido mantiene Encontrado en incursión tras morir.'],
  },
  p8: {
    name: 'Fabricación rápida',
    effects: ['Artesanía empieza en 40 y progresa un 100% más rápido.'],
  },
  p9: {
    name: 'Constructores de Ref',
    effects: ['Construye módulos del Refugio con monedas GP y medallas Lega.'],
  },
  p10: {
    name: 'Cleptómano',
    effects: ['Búsqueda empieza en 40 y progresa un 100% más rápido.'],
  },
  p11: {
    name: 'Extracción de un amigo',
    effects: ['Una extracción Scav adicional por raid PMC, si el mapa dispone de ellas.'],
  },
  p12: {
    name: 'Peso pesado',
    effects: ['Velocidad −5%; carga máxima +30 kg, umbral de sobrepeso +5 kg.'],
  },
  p13: {
    name: 'Nostalgia marinera',
    effects: ['El pescado enlatado da regeneración +1 durante 600 segundos.'],
  },
  p14: {
    name: 'Impuesto callejero',
    effects: ['Recibe dinero de protección de Scavs una vez por semana.'],
  },
  p15: {
    name: 'El tirador de Tarkov',
    effects: ['Fusiles de cerrojo empieza en 51.'],
  },
  p16: {
    name: 'Hipodipsia',
    effects: ['Consumo de hidratación −50%.'],
  },
  p17: {
    name: 'Polifagia',
    effects: ['Consumo de energía −45%.'],
  },
  p18: {
    name: 'Huesos fuertes',
    effects: ['Probabilidad de fractura −50%; daño por caída −30%.'],
  },
  p19: {
    name: 'Sangre fría',
    effects: ['La menor temperatura corporal dificulta detectarte con ópticas térmicas.'],
  },
  p20: {
    name: 'Refugio avanzado',
    effects: ['Empiezas con módulos construidos, incluidos granja de bitcoins, gimnasio y Buzón Scav.'],
  },
  p21: {
    name: 'Seguro de Peacekeeper',
    effects: ['Peacekeeper asegura tu equipo a cambio de euros.'],
  },
  p22: {
    name: 'Abrecajas',
    effects: ['Las llaves y tarjetas tienen un 50% de probabilidad de no gastar un uso.'],
  },
  p23: {
    name: 'Nacido entre arbustos',
    effects: ['Ruido de vegetación −75%; sin ralentización por vegetación.'],
  },
  p24: {
    name: 'Velocista',
    effects: ['Velocidad al correr +15%.'],
  },
  p25: {
    name: 'Prodigio',
    effects: ['Las habilidades progresan un 20% más rápido.'],
  },
  p26: {
    name: 'Maratoniano',
    effects: ['Consumo de resistencia de brazos y piernas −25%.'],
  },
  p27: {
    name: 'Juventud',
    effects: ['Consumo de energía −20%; resistencia de brazos y piernas +25.'],
  },
  p28: {
    name: 'Hércules',
    effects: ['Fuerza y Resistencia empiezan en 20.'],
  },
  p29: {
    name: 'Trombofilia',
    effects: ['Probabilidad de sangrado −100%.'],
  },
  p30: {
    name: 'Promedio',
    effects: ['Todas las habilidades empiezan en 30 y no pueden seguir mejorando.'],
  },
  p31: {
    name: 'Protocolo Kappa',
    effects: ['Empiezas con el contenedor seguro Kappa.'],
  },
  n1: {
    name: '¡Eso dolió!',
    effects: ['Los botiquines consumen un 33% más de recurso.'],
  },
  n2: {
    name: 'Polidipsia',
    effects: ['Consumo de hidratación +25%.'],
  },
  n3: {
    name: 'Fatiga crónica',
    effects: ['Consumo de energía +20%.'],
  },
  n4: {
    name: 'Tercera pierna',
    effects: ['Velocidad −2%; artículos de Therapist un 5% más baratos.'],
  },
  n5: {
    name: 'Desafortunado',
    effects: ['La mala suerte puede tener consecuencias graves; el avance no da más detalles.'],
  },
  n6: {
    name: 'Esquizo',
    effects: ['A veces oyes sonidos fantasma.'],
  },
  n7: {
    name: 'Sin reparaciones',
    effects: ['Los comerciantes no pueden reparar tu equipo.'],
  },
  n8: {
    name: 'Lengua suelta',
    effects: ['El personaje a veces habla tras realizar una acción.'],
  },
  n9: {
    name: 'Tres dedos',
    effects: ['15% de probabilidad de soltar el cargador al recargar.'],
  },
  n10: {
    name: 'Sin cariño de Fence',
    effects: ['Reputación inicial con Fence: −7,0.'],
  },
  n11: {
    name: 'De cero a héroe',
    effects: ['Empiezas sin equipo ni objetos de bonificación.'],
  },
  n12: {
    name: 'Hemofilia',
    effects: ['Probabilidad de sangrado +70%.'],
  },
  n13: {
    name: 'Osteoporosis',
    effects: ['Probabilidad de fractura +50%; daño por caída +50%.'],
  },
  n14: {
    name: 'Dr. Jekyll',
    effects: ['La herida reciente dura hasta el final del raid.'],
  },
  n15: {
    name: 'Alérgico',
    effects: ['Alergia a 4 objetos aleatorios de comida o medicina.'],
  },
  n16: {
    name: 'Extrovertido',
    effects: ['Las habilidades progresan un 30% más lento en solitario.'],
  },
  n17: {
    name: 'Pulso tembloroso',
    effects: ['Apuntar más de 3 segundos causa temblores, dolor y visión de túnel.'],
  },
  n18: {
    name: 'Sin raids Scav',
    effects: ['No puedes jugar como Scav.'],
  },
  n19: {
    name: 'Coagulopatía',
    effects: ['Cualquier sangrado se convierte de inmediato en hemorragia grave.'],
  },
  n20: {
    name: 'Fecha límite',
    effects: ['Alcanza cualquier final en 30 días o se reiniciará tu personaje de temporada.'],
  },
  n21: {
    name: 'Agotamiento',
    effects: ['Resistencia de brazos y piernas −20.'],
  },
  n22: {
    name: 'Vacío de personalidad',
    effects: ['Carisma no mejora; bienes y servicios de comerciantes cuestan un 50% más.'],
  },
  n23: {
    name: 'Contenedor seguro roto',
    effects: ['Solo admite dinero, llaves, chapas, estimulantes, equipo especial, ciertos contenedores y documentos del pase.'],
  },
  n24: {
    name: 'Incompetente',
    effects: ['Progresión de habilidades −100%.'],
  },
  n25: {
    name: 'Sin Mercadillo',
    effects: ['No puedes comerciar con jugadores en el Mercadillo.'],
  },
};

export function getPerkText(perk: Perk, lang: 'es' | 'en'): PerkText {
  if (lang === 'es') {
    const translated = PERKS_ES[perk.id];
    if (translated) return translated;
  }
  return { name: perk.name, effects: perk.effects };
}

export const POSITIVE_PERKS = PERKS.filter((perk) => perk.kind === 'positive');
export const NEGATIVE_PERKS = PERKS.filter((perk) => perk.kind === 'negative');
