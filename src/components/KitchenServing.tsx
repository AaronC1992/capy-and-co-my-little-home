import { useId } from 'react'
import { isDrink } from '../game/home'
import type { Drink, ServedSnack, Snack } from '../game/home'
import { blenderOnly, drinkBandColors, drinkColor } from '../game/kitchen'
import type { DrinkServing, Ingredient, Recipe } from '../game/kitchen'

function Bite({ food }: { food: Exclude<Snack, Drink> }) {
  switch (food) {
    case 'apple-slices':
      return <><path d="M-19-9Q0 3 19-9C15 16-14 17-19-9Z" fill="#ed766a" stroke="#ad514a" /><path d="M-16-8Q0 1 16-8Q3 13-12 3Z" fill="#fff1c8" /><ellipse cx="1" cy="-2" rx="2" ry="3" fill="#795441" /></>
    case 'berry-bowl':
      return <g stroke="#4d6486"><circle cx="-10" cy="0" r="8" fill="#687db4" /><circle cx="2" cy="-7" r="9" fill="#8496ca" /><circle cx="12" cy="2" r="8" fill="#596fa5" /><path d="m-13-3 4-2m8-5 4-2m7 11 4-2" stroke="#dce8f6" /></g>
    case 'oat-bites':
      return <g stroke="#a47c4d"><circle cx="-7" cy="0" r="10" fill="#e8c78d" /><circle cx="8" cy="-4" r="10" fill="#f1d8a4" /><path d="m-13-2 4 2m4 2 3-3m6-4 3-3m3 8 3-2" fill="none" /></g>
    case 'watermelon':
      return <><path d="M-22 0 2-19 20 2Q2 23-22 0Z" fill="#f28a8e" stroke="#ba6367" /><path d="M-22 0Q0 14 20 2Q2 23-22 0Z" fill="#9dc783" stroke="#719a60" /><path d="m-7-2 1 2m9-9 1 2m5 5 1 2" stroke="#805557" strokeWidth="2.5" /></>
    case 'carrot-sticks':
      return <g stroke="#b87746"><path d="m-19 2 27-16 5 7-27 17Z" fill="#ed9d52" /><path d="M-15 3 18-6l3 8-33 10Z" fill="#ffb965" /><path d="m-5 2 2 4m9-7 2 4" /></g>
    case 'cucumber-rounds':
      return <g stroke="#68956b"><ellipse cx="-8" cy="-4" rx="14" ry="9" fill="#aad291" /><ellipse cx="7" cy="3" rx="14" ry="10" fill="#d4e8ac" strokeWidth="3" /><path d="m1 3 3-2m5 5 1-3m2-3 3 1" stroke="#94b781" /></g>
  }
}

const LIQUID: Record<Drink, string> = { water: '#a7dbeb', 'apple-juice': '#f2bb64', 'strawberry-smoothie': '#e89bae' }

function DrinkLiquid({ ingredients, mix, bands, x, y, width, height }: {
  ingredients: readonly Ingredient[]; mix: number; bands?: DrinkServing['bands']; x: number; y: number; width: number; height: number
}) {
  const clip = useId()
  const colors = drinkBandColors(ingredients, mix, bands)
  const wave = (9 + 23 * Math.sin(Math.PI * mix)) * (1 - mix * .5)
  const phase = mix * Math.PI * 9
  return <svg x={x} y={y} width={width} height={height} viewBox="0 0 60 48" preserveAspectRatio="none">
    <defs><clipPath id={clip}><rect width="60" height="48" rx="4" /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      <rect width="60" height="48" fill={colors[0]} />
      {mix < 1 && colors.slice(1).map((color, index) => {
        const level = (index + 1) * 48 / colors.length
        const curl = wave * Math.cos(phase + index * .7)
        const lift = wave * Math.sin(phase + index * .7) * .48
        const edge = `M-4 ${level + lift}C8 ${level + curl} 19 ${level - wave} 31 ${level - lift}S50 ${level + wave} 64 ${level - lift}`
        return <g key={index} className="drink-swirl">
          <path d={`${edge}V53H-4Z`} fill={color} />
          <path d={edge} fill="none" stroke={colors[index]} strokeWidth="2" strokeOpacity={.46 * (1 - mix)} />
        </g>
      })}
    </g>
  </svg>
}

function Cup({ color, garnish, drink }: { color?: string; garnish?: Drink; drink?: DrinkServing }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
      <rect x="-18" y="-13" width="36" height="44" rx="7" fill="#f4fbfb" stroke="#759798" strokeWidth="2.5" />
      {drink ? <g className="cup-liquid">
        <DrinkLiquid ingredients={drink.ingredients} mix={drink.mix ?? 1} bands={drink.bands} x={-15} y={-6} width={30} height={34} />
        {drink.ingredients.includes('ice') && <path d="M-10 1h.1m6 4h.1m11-3h.1m-21 15h.1m24 3h.1" stroke="#fffaff" strokeWidth="2" opacity=".65" />}
      </g> : <rect className="cup-liquid" x="-15" y="-6" width="30" height="34" rx="4" fill={color} />}
      <path d="M1 22v-45l-19-8" fill="none" stroke="#a26c77" strokeWidth="5" /><path d="M1 21v-44l-18-8" fill="none" stroke="#ffe3e8" strokeWidth="2" />
      <path d="M-18-12h36m-30 6v12" fill="none" stroke="#adc8c8" strokeWidth="2" />
      {garnish === 'strawberry-smoothie' && <g><path d="M8-14q9-9 16-2 1 8-10 14Z" fill="#e68289" /><path d="m13-16 1-6 4 5 6-2-4 6Z" fill="#86ac7a" /></g>}
      {garnish === 'apple-juice' && <path d="M8-13q5-17 16-11-3 12-16 11Z" fill="#98b877" />}
      {drink?.ingredients.includes('ice') && <path d="m-15-11 4-5 7 2-1 6-7 1Z" fill="#e6f6fb" stroke="#adccd9" strokeWidth="1.4" />}
  </g>
}

function IngredientShape({ ingredient }: { ingredient: Ingredient }) {
  switch (ingredient) {
    case 'apple':
      return <><path d="M0-17q-21-13-23 10-1 19 16 23 4 1 7-2 4 4 9 2 17-7 15-25Q20-28 0-17Z" fill="#e48074" stroke="#ad574c" />
        <path d="M0-16q2-12-3-15m5 11Q11-33 21-27q-6 11-19 7Z" fill="#92ad75" stroke="#708554" /><path d="M-16-7q0-6 5-9" fill="none" stroke="#ffd4c5" strokeWidth="3" /></>
    case 'blueberries':
      return <><Bite food="berry-bowl" /><path d="M-2-18q7-12 18-7-3 8-18 7Z" fill="#93aa76" stroke="#718654" /></>
    case 'strawberry':
      return <><path d="M-19-15q4-9 19-5 15-4 20 5 7 14-20 33-24-14-19-33Z" fill="#e87987" stroke="#ae5561" />
        <path d="m-2-19-11-5 11 1 4-7 4 8 10-3-10 7-6-2Z" fill="#95b97f" stroke="#688b60" />
        <path d="m-11-9 2 2m16-2 2 2m-10 3 2 2m-6 6 2 2m8-2 2 2m-5 5 2 2" stroke="#fff0b2" /></>
    case 'watermelon':
      return <Bite food="watermelon" />
    case 'carrot':
      return <><path d="M9-18q18 2 12 12-11 14-41 21 7-15 29-33Z" fill="#f1a55c" stroke="#bc784e" />
        <path d="M15-16q-4-14 4-14l2 12q5-15 11-11-1 9-13 15Z" fill="#8eba81" stroke="#6a9b61" />
        <path d="m5-13 5 5m-14 1 4 5m-12 2 4 4" stroke="#c98755" /></>
    case 'cucumber':
      return <><path d="M-22-3Q-1-23 20-16c9 3 8 12 0 17Q-2 16-20 12c-7-2-9-9-2-15Z" fill="#8eb77c" stroke="#62895f" />
        <path d="M-20 4Q-4-10 17-11M-9 9Q3 5 19-2" fill="none" stroke="#c1db9b" /></>
    case 'oats':
      return <><path d="M-17-24q17 6 34 0l-3 14q12 20 6 27-20 7-40 0-6-7 6-27Z" fill="#e3c38c" stroke="#ab895e" />
        <path d="M-15-17q15 4 29 0" fill="none" stroke="#9c7654" strokeWidth="3" /><path d="M0 10v-13m0 7q-10 0-9-5 6-1 9 5Zm0 2q8-7 10-3-1 5-10 3Z" fill="#fff0bd" stroke="#a98359" /></>
    case 'water':
      return <><path d="M12-14h10q10 2 8 14-2 12-14 12" fill="none" stroke="#7c9e9f" strokeWidth="3" />
        <path d="M-23-24h35l10 8-5 30q-1 6-7 6h-21q-6 0-7-6l-4-27-6-11Z" fill="#ddf3f0" stroke="#769e9c" />
        <path d="M-18-5q8-4 17 0t18 0l-3 18q0 4-5 4h-19q-4 0-5-4Z" fill="#99cddd" /><path d="M-14-15l4 24" stroke="#fffaf2" strokeWidth="3" opacity=".8" /></>
    case 'banana':
      return <><path d="M-20-14q8 23 34 15l8-10 4 4-5 12q-14 17-32 5-10-6-14-23Z" fill="#f7d77c" stroke="#b48950" />
        <path d="M-19-10q12 21 35 11" fill="none" stroke="#fff0b4" strokeWidth="3" /><path d="m-25-11 5-3m41 6 4-5" stroke="#9c8661" strokeWidth="4" /></>
    case 'orange':
      return <><circle cy="-2" r="21" fill="#f6a64d" stroke="#c07b42" /><path d="M0-21q3-7 11-6-3 7-11 6Z" fill="#8eac71" stroke="#688752" />
        <path d="M-14-7q3-7 10-9m-10 23h.1m5 4h.1m17-2h.1" fill="none" stroke="#ffdc9c" strokeWidth="2.6" /></>
    case 'grapes':
      return <><path d="M0-14q2-12 12-15M1-20Q-12-31-20-23q6 9 20 3Z" fill="#a2b87e" stroke="#6d8b5c" />
        <g fill="#a47bc0" stroke="#775892"><circle cx="-10" cy="-9" r="9" /><circle cx="6" cy="-10" r="10" /><circle cx="13" cy="2" r="9" /><circle cx="-8" cy="5" r="10" /><circle cx="4" cy="13" r="9" /></g>
        <path d="m-14-11 3-2m13 1 3-2m-3 25 3-2" stroke="#eee0f8" /></>
    case 'pineapple':
      return <><path d="M-9-15q-12-13-6-18l9 10q-3-12 4-15l4 14 9-12q5 7-4 17 8-10 15-6-5 10-17 13Z" fill="#8bb37b" stroke="#63875b" />
        <rect x="-18" y="-20" width="36" height="38" rx="16" fill="#efd16e" stroke="#ae914f" />
        <path d="m-13-7 19 19m-10-26 19 19m-30 4L7-13m-13 27L15-6" stroke="#c09953" opacity=".85" /></>
    case 'milk':
      return <><path d="M-15-21 0-32h12l6 10v37l-16 5-17-6Z" fill="#fffaeb" stroke="#8195a4" />
        <path d="M-15-21 2-17l16-5m-16 5v37M0-32l2 15" fill="none" stroke="#a2b5be" />
        <path d="M-14-3 1 1l16-4v12L2 13l-16-5Z" fill="#a0c8df" /><path d="M-9 4v-5l3 4 3-2v5" fill="none" stroke="#fcf9ed" /></>
    case 'ice':
      return <g fill="#dff3fc" stroke="#8db8ca"><path d="m-22-6 13-8 15 5v17l-14 7-14-5Z" /><path d="m1-15 14-8 12 7v15L14 7 1 0Z" />
        <path d="M-21-6-8 0 6-9m-14 9v15m10-30 13 6 12-7m-12 7V7" fill="none" /><path d="m-17 1 5 2m17-14 5 2" stroke="#fff" /></g>
    case 'flour':
      return <><path d="M-15-33h28l4 13 3 32q-20 6-40 0l3-32Z" fill="#fff0d8" stroke="#b38b62" />
        <path d="M-16-24h31M-18 8h36M0 4v-18m0 11-7-5m7 5 7-5m-7 1-5-7m5 7 5-7" fill="none" stroke="#bfa06e" /></>
    case 'sugar':
      return <><path d="M-16-25h32l3 38q-19 7-38 0Z" fill="#efb5b5" stroke="#a96e70" />
        <path d="M-18-26q18-5 36 0v7h-36Z" fill="#fff0e4" stroke="#a96e70" />
        <path d="m-9-1 9-5 9 5v9l-9 5-9-5Z" fill="#fff1e8" stroke="#cb9297" /><path d="m-9-1 9 5 9-5M0 4v9" fill="none" stroke="#cb9297" /></>
    case 'egg':
      return <><path d="M0-29c-9 0-17 16-17 29s7 17 17 17S17 11 17 0 9-29 0-29Z" fill="#efc49c" stroke="#b28666" />
        <path d="M-10-4q0-9 6-15" stroke="#ffe9ce" fill="none" /><path d="M6 5h.1m3-8h.1m-5 11h.1" stroke="#cf996f" /></>
    case 'butter':
      return <><path d="M-26 9-5-4 26 4 12 16Z" fill="#fff2df" stroke="#bd9b75" /><path d="m-20-13 18-7 21 7v17L1 12-20 4Z" fill="#f8d67a" stroke="#b68a4d" />
        <path d="m-20-13 21 8 18-8M1-5v17m-13-24 12 4 11-4" fill="none" stroke="#efd197" /></>
    case 'chocolate':
      return <g fill="#9c6a54" stroke="#765241"><path d="M-23 8q0-8 5-15l7 5q8 9-3 14Z" /><path d="M-8-6q2-8 10-13l7 10Q9 1 0 2Z" /><path d="M2 13q0-10 8-16l9 7q5 9-8 12Z" />
        <path d="m-19 4 3-4M0-9l3-4m7 22 3-5" stroke="#d29877" /></g>
  }
}

export function IngredientArt({ ingredient }: { ingredient: Ingredient }) {
  return <svg viewBox="-34 -40 68 62" aria-hidden="true">
    <ellipse cy="19" rx="24" ry="3" fill="#7e664a" opacity=".15" />
    <g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><IngredientShape ingredient={ingredient} /></g>
  </svg>
}

function SliceShape({ ingredient }: { ingredient: Ingredient }) {
  switch (ingredient) {
    case 'apple': return <Bite food="apple-slices" />
    case 'blueberries': return <Bite food="berry-bowl" />
    case 'oats': return <Bite food="oat-bites" />
    case 'watermelon': return <Bite food="watermelon" />
    case 'carrot': return <Bite food="carrot-sticks" />
    case 'cucumber': return <Bite food="cucumber-rounds" />
    case 'banana':
      return <g fill="#fff0ad" stroke="#c6a25e"><ellipse cx="-8" cy="1" rx="13" ry="10" /><ellipse cx="8" cy="-4" rx="13" ry="10" />
        <path d="m3-4 5 3 4-4m-24 7 4 3 4-3" fill="none" stroke="#d3aa76" /></g>
    case 'orange':
      return <><path d="M-23-7h46Q17 18 0 18T-23-7Z" fill="#f5a749" stroke="#bb793b" />
        <path d="M-17-5h34Q11 11 0 12T-17-5Z" fill="#ffcd72" stroke="#fff1b6" /><path d="M0 11V-4m-9 11 6-10m12 10-6-10" stroke="#fff1b6" /></>
    case 'strawberry':
      return <><path d="M-19-8q3-7 19-3 16-4 19 3 5 10-19 24-23-13-19-24Z" fill="#e77987" stroke="#ae5561" />
        <path d="M-11-5Q0 1 11-5 8 3 0 9-8 3-11-5Z" fill="#f6b5ad" /><path d="m-12 2 2 2m20-2 2-2" stroke="#fff0c0" /></>
    case 'grapes':
      return <g fill="#c2a0de" stroke="#825b9c"><ellipse cx="-9" cy="2" rx="12" ry="8" /><ellipse cx="8" cy="-4" rx="12" ry="8" />
        <path d="m2-5 6 3 5-2m-27 7 5 2 3-2" fill="none" stroke="#ead8f7" /></g>
    case 'pineapple':
      return <><path d="M-23-6h46q-5 23-23 23T-23-6Z" fill="#f1d36f" stroke="#ba9550" />
        <path d="M-7-6h14q-1 6-7 6t-7-6Z" fill="#fff5cb" stroke="#d0a950" /><path d="m-14 4 3 4m24-4-3 4" stroke="#fff1a7" /></>
    default: return <IngredientShape ingredient={ingredient} />
  }
}

export function SliceArt({ ingredient }: { ingredient: Ingredient }) {
  return <svg viewBox="-30 -24 60 46" aria-hidden="true">
    <ellipse cy="15" rx="23" ry="4" fill="#7e664a" opacity=".14" />
    <g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><SliceShape ingredient={ingredient} /></g>
  </svg>
}

export function CuttingBoardArt() {
  return <svg viewBox="0 0 190 72" aria-hidden="true">
    <ellipse cx="94" cy="60" rx="88" ry="8" fill="#775338" opacity=".2" />
    <path d="M18 10h145q9 0 12 8l9 25q5 14-9 15H14Q1 58 5 44l6-26q2-8 7-8Z" fill="#c99569" stroke="#96704f" strokeWidth="2" />
    <path d="M22 14h138q8 0 10 7l8 22q4 9-6 9H17Q7 52 10 43l7-22q2-7 5-7Z" fill="#e7bc8e" />
    <path d="M27 23q25-3 44 0h62m-106 15h73q18 0 31-2m-111 9h42m37 0h34" fill="none" stroke="#d6a477" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="157" cy="33" rx="9" ry="5" fill="#b98760" /><ellipse cx="157" cy="34" rx="6" ry="3" fill="#f1d1ac" />
  </svg>
}

export function KnifeArt() {
  return <svg viewBox="0 0 90 51" aria-hidden="true">
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 15h34q11 0 19 7-14 14-37 16H34V27h-2Z" fill="#dcebe9" stroke="#627d77" strokeWidth="2.5" />
      <path d="M37 34h11q20-1 34-12M41 20h25" fill="none" stroke="#fffdf3" strokeWidth="2.2" />
      <path d="M7 13h26v16H7q-3 0-3-4v-8q0-4 3-4Z" fill="#76a085" stroke="#527765" strokeWidth="2.5" />
      <path d="M10 17h18m-14 6h.1m9 0h.1" stroke="#f8ebc7" strokeWidth="2.4" />
    </g>
  </svg>
}

export function BakedShape({ recipe }: { recipe: Recipe }) {
  switch (recipe) {
    case 'cake': return <g strokeWidth="1.7" strokeLinejoin="round">
      <path d="M-21-11 5-22 23-13v19L1 14-21 6Z" fill="#f4cf8b" stroke="#ac795a" />
      <path d="M-21 0 1 7 23-1v6L1 13-21 6Z" fill="#eaa2ab" /><path d="M-21-11 5-22 23-13 1-4Z" fill="#ffbed0" stroke="#b87788" />
      <path d="M1-4v17" stroke="#bc8671" /><path d="M0-20q-7-8-11-3-3 7 8 11 11-4 7-9Z" fill="#dd6e76" stroke="#a95a63" /><path d="m-5-23 2-4 4 2" fill="none" stroke="#72946f" />
    </g>
    case 'cookies': return <g stroke="#aa744f" strokeWidth="1.7">
      <ellipse cx="-10" cy="-1" rx="14" ry="12" fill="#e4a967" /><ellipse cx="10" cy="2" rx="15" ry="12" fill="#f0bb77" />
      <path d="M-18-4h.1m10-3h.1m-3 12h.1m9-7h.1m13-2h.1m7 7h.1m-16 3h.1m8 3h.1" stroke="#805644" strokeLinecap="round" strokeWidth="3.6" />
    </g>
    case 'muffins': return <g strokeWidth="1.7" strokeLinejoin="round">
      <path d="M-24-4h21L-6 11h-15Zm24 0h24l-4 17H4Z" fill="#a9bad9" stroke="#697caa" />
      <path d="M-26-4q-2-5 4-9 3-7 9-7 9-1 13 10 4 5 0 7Zm24 1q-2-9 4-12 4-7 12-6 9 1 11 11 6 4 0 8Z" fill="#efb975" stroke="#b57d55" />
      <path d="M-17-12h.1m8 3h.1m19-5h.1m9 6h.1M7-7h.1" stroke="#6974a8" strokeLinecap="round" strokeWidth="3.6" />
    </g>
    case 'bread': return <g stroke="#a6724f" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M-24-2q-2-10 4-15 10-7 28-4 14 2 15 13l1 12Q11 15-18 10Z" fill="#c58759" />
      <path d="M-11-4Q-12-15-2-17 12-20 20-11l2 14Q12 12-8 10Z" fill="#f1c582" />
      <path d="m-18-14 7-3m12 6 2 2m10 4 2 2M1 4l2 1" stroke="#b48855" strokeLinecap="round" />
    </g>
  }
}

export function BakedArt({ recipe }: { recipe: Recipe }) {
  return <svg viewBox="-36 -32 72 52" aria-hidden="true">
    <ellipse cy="11" rx="31" ry="6" fill="#eaf0e2" stroke="#a69d84" strokeWidth="1.8" />
    <BakedShape recipe={recipe} />
  </svg>
}

const PLATE_SLOTS = [[0, 1], [-16, 1], [16, 1], [-9, -7], [9, -7]] as const

function PlateContents({ ingredients }: { ingredients: readonly Ingredient[] }) {
  return <g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {ingredients.map((ingredient, index) => {
      const layer = Math.floor(index / PLATE_SLOTS.length)
      const [x, y] = PLATE_SLOTS[index % PLATE_SLOTS.length]
      return <g key={`${ingredient}-${index}`} data-stack-layer={layer} transform={`translate(${x + layer * 1.5} ${y - layer * 6}) scale(.42)`}>
        <SliceShape ingredient={ingredient} />
      </g>
    })}
  </g>
}

export function PlateArt({ ingredients }: { ingredients: readonly Ingredient[] }) {
  return <svg viewBox="-39 -31 78 50" aria-hidden="true">
    <ellipse cy="10" rx="34" ry="6" fill="#7e664a" opacity=".16" />
    <ellipse cy="3" rx="36" ry="13" fill="#fff8e9" stroke="#a29d80" strokeWidth="2" />
    <ellipse cy="2" rx="29" ry="8" fill="#e9eee1" stroke="#bccbb3" strokeWidth="1.3" />
    <g transform="translate(0 -2)"><PlateContents ingredients={ingredients} /></g>
  </svg>
}

export function DrinkArt({ drink }: { drink: DrinkServing }) {
  return <svg viewBox="-35 -49 70 83" aria-hidden="true" data-drink-color={drinkColor(drink.ingredients)} data-mix={drink.mix ?? 1}>
    <ellipse cy="31" rx="22" ry="3" fill="#7e664a" opacity=".16" />
    <Cup drink={drink} garnish={drink.ingredients.includes('strawberry') ? 'strawberry-smoothie' : undefined} />
  </svg>
}

export function EmptyCupArt() {
  return <svg viewBox="-32 -46 64 69" aria-hidden="true">
    <ellipse cy="18" rx="26" ry="4" fill="#7e664a" opacity=".14" />
    <path d="M-22-18h30l-3 32q-1 4-5 4h-13q-4 0-5-4Z" fill="#cce1e2" stroke="#85a4a2" strokeWidth="2" />
    <path d="M-6-29h30l-3 43q-1 4-5 4H2q-4 0-5-4Z" fill="#ecf7f3" stroke="#85a4a2" strokeWidth="2" />
    <ellipse cx="9" cy="-29" rx="15" ry="4.5" fill="#daeae6" stroke="#85a4a2" strokeWidth="2" />
    <path d="M-1-21l3 29" stroke="#fffaf2" strokeWidth="3" strokeLinecap="round" />
  </svg>
}

export function BlenderArt({ ingredients, ready, mix = null, bands }: { ingredients: readonly Ingredient[]; ready?: boolean; mix?: number | null; bands?: DrinkServing['bands'] }) {
  const visiblePieces = ingredients.filter(item => !blenderOnly(item) || item === 'ice').slice(-6)
  return <svg viewBox="0 0 80 112" aria-hidden="true">
    <ellipse cx="38" cy="107" rx="32" ry="4" fill="#7a654c" opacity=".2" />
    <g className="blender-jar">
      <path d="M54 28h11q10 0 9 13l-4 15q-2 8-12 9" fill="none" stroke="#799e9c" strokeWidth="5" />
      <path d="M14 17h48l-7 54q-1 6-7 6H28q-6 0-7-6l-6-42-9-9Z" fill="#e0f3ef" stroke="#799e9c" strokeWidth="2" />
      {mix === null ? <>
        {ingredients.some(item => item === 'water' || item === 'milk') && <path d="M22 57q9-3 17 0 8 3 17 0l-3 14q-1 4-5 4H28q-4 0-5-4Z" fill={ingredients.includes('milk') ? '#fff4dd' : '#a6d5e3'} />}
      <g strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {visiblePieces.map((item, index) => <g key={`${item}-${index}`} transform={`translate(${30 + (index % 3) * 8} ${65 - Math.floor(index / 3) * 9}) scale(.21)`}>
          <IngredientShape ingredient={item} />
        </g>)}
      </g>
      </> : <g className="blender-liquid"><DrinkLiquid ingredients={ingredients} mix={mix} bands={bands} x={22} y={32} width={34} height={42} /></g>}
      <path d="M24 33l3 24m24-16h8m-10 9h8m-9 9h8" stroke="#8cb7b4" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 16q0-5 5-5h41q5 0 6 5v7H12Z" fill="#9bb6a5" stroke="#668c80" strokeWidth="2" />
      <path d="M28 11V6h19v5" fill="#fff7dd" stroke="#9c9c80" strokeWidth="2" />
    </g>
    <path d="M22 77h33l10 25q1 6-5 6H17q-6 0-5-6Z" fill="#a8c1ab" stroke="#668c80" strokeWidth="2" />
    <circle cx="38" cy="93" r="9.5" fill={ready ? '#fde393' : '#f8f1dc'} stroke="#658675" strokeWidth="2" />
    <path d="M38 88v5l3 2" fill="none" stroke="#597d6b" strokeWidth="2" strokeLinecap="round" />
  </svg>
}

export function KitchenServing({ snack }: { snack: ServedSnack }) {
  if (typeof snack === 'string' && isDrink(snack)) return <g transform="translate(303 381)"><g className="sip-cup"><Cup color={LIQUID[snack]} garnish={snack} /></g></g>
  if (typeof snack !== 'string' && snack.kind === 'drink') return <g transform="translate(303 381)">
    <g className="sip-cup"><Cup drink={snack} garnish={snack.ingredients.includes('strawberry') ? 'strawberry-smoothie' : undefined} /></g>
  </g>
  return <>
    <g transform="translate(295 378)" stroke="#a78769" strokeWidth="2">
      <ellipse rx="33" ry="8" fill="#fffaf0" />
      <path d="M-33 0q33 13 66 0-5 19-33 20T-33 0Z" fill="#f6dfbd" />
    </g>
    <g transform="translate(300 369)">
      <g className="feeding-spoon">
        <path d="m8 4 33 9" stroke="#789794" strokeWidth="7" strokeLinecap="round" />
        <ellipse cy="5" rx="20" ry="7" fill="#d9e8e1" stroke="#789794" strokeWidth="2" />
        <g className="mouthful" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {typeof snack === 'string' ? <Bite food={snack} /> : snack.kind === 'baked'
            ? <g transform="scale(.65)"><BakedShape recipe={snack.recipe} /></g> : <PlateContents ingredients={snack.ingredients} />}
        </g>
      </g>
    </g>
    <g className="munch-crumbs" fill="#edc486">
      <circle cx="263" cy="325" r="3" /><circle cx="242" cy="329" r="2.5" /><circle cx="275" cy="332" r="2" />
    </g>
  </>
}
