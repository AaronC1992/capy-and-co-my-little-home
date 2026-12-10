import { useId } from 'react'
import { isDrink } from '../game/home'
import { secretRecipe } from '../game/discoveries'
import type { Drink, ServedSnack, Snack } from '../game/home'
import { bakedPieces, bakingFlavors, blenderOnly, drinkBandColors, drinkColor, isPortionedBake } from '../game/kitchen'
import type { BakeStyle, BakedServing, DrinkServing, Ingredient, PortionedBake, PreparedServing, Recipe } from '../game/kitchen'
import type { WarmBrew } from '../game/kitchen'
import { CookieOutline, SunStamp } from './BakingToolArt'
import { PlayDrawing } from './DiscoveryArt'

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
    case 'gelatin':
      return <g stroke="#a86176">
        <path d="M-19-29h38l-2 7 2 36h-38l2-36Z" fill="#eca7b9" />
        <path d="M-18-23h36m-36 31h36" fill="none" stroke="#ffdfd7" />
        <path d="M-11 2q3-3 5-12 6 2 12 0 2 9 5 12-11 6-22 0Z" fill="#d86a8a" strokeWidth="1.5" />
        <path d="M-4-6-6 0m6-7v8m4-7 2 6" stroke="#f4aabe" strokeWidth="1.5" />
      </g>
    case 'egg':
      return <><path d="M0-29c-9 0-17 16-17 29s7 17 17 17S17 11 17 0 9-29 0-29Z" fill="#efc49c" stroke="#b28666" />
        <path d="M-10-4q0-9 6-15" stroke="#ffe9ce" fill="none" /><path d="M6 5h.1m3-8h.1m-5 11h.1" stroke="#cf996f" /></>
    case 'butter':
      return <><path d="M-26 9-5-4 26 4 12 16Z" fill="#fff2df" stroke="#bd9b75" /><path d="m-20-13 18-7 21 7v17L1 12-20 4Z" fill="#f8d67a" stroke="#b68a4d" />
        <path d="m-20-13 21 8 18-8M1-5v17m-13-24 12 4 11-4" fill="none" stroke="#efd197" /></>
    case 'chocolate':
      return <>
        <path d="M-24-15h44l5 4v25l-5 4h-44Z" fill="#663e31" stroke="#56372c" />
        <rect x="-24" y="-15" width="44" height="29" rx="4" fill="#89523c" stroke="#56372c" />
        <path d="M-9-14v23M5-14V9m-28-9h42" stroke="#633c2f" />
        <path d="M-19-10h5m10 0h5m9 0h5m-34 14h5m10 0h5m9 0h5" stroke="#b87e5b" />
        <path d="m-27 9 9 1 8-2 11 2 10-2 10 1 5-2v11l-5 2h-47Z" fill="#e1ae72" stroke="#a37351" />
        <path d="M-21 15h34" stroke="#f7d2a0" />
      </>
    case 'frozen-blueberries': case 'frozen-strawberries':
      return <><IngredientShape ingredient={ingredient === 'frozen-blueberries' ? 'blueberries' : 'strawberry'} /><Frost /></>
    case 'frozen-mango':
      return <><g fill="#ffcd6a" stroke="#bc8547"><path d="m-22-8 13-8 13 7v14l-13 8-13-6Z" /><path d="m1-16 12-8 12 7v15L13 6 1-1Z" /><path d="m-22-8 13 7 13-8M-9-1v14m10-29 12 7 12-8M13-9V6" fill="none" /></g><Frost /></>
  }
}

function Frost() {
  return <path d="M19 1v14m-6-11 12 8m0-8-12 8M-18-22v8m-4-4h8" fill="none" stroke="#e4fcff" strokeWidth="2.2" strokeLinecap="round" />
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
    case 'chocolate':
      return <g fill="#89523c" stroke="#56372c"><path d="m-21-2 12-5 6 11-12 6Z" /><path d="m2-10 13-2 2 9L5 0Z" />
        <path d="m5 7 13-5 4 9-12 6Z" /></g>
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
  return <svg viewBox="0 0 190 41" aria-hidden="true"><g transform="scale(1 .56)">
    <ellipse cx="94" cy="60" rx="88" ry="8" fill="#775338" opacity=".2" />
    <path d="M18 10h145q9 0 12 8l9 25q5 14-9 15H14Q1 58 5 44l6-26q2-8 7-8Z" fill="#c99569" stroke="#96704f" strokeWidth="2" />
    <path d="M22 14h138q8 0 10 7l8 22q4 9-6 9H17Q7 52 10 43l7-22q2-7 5-7Z" fill="#e7bc8e" />
    <path d="M27 23q25-3 44 0h62m-106 15h73q18 0 31-2m-111 9h42m37 0h34" fill="none" stroke="#d6a477" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="157" cy="33" rx="9" ry="5" fill="#b98760" /><ellipse cx="157" cy="34" rx="6" ry="3" fill="#f1d1ac" />
  </g></svg>
}

export function KnifeArt({ resting = false }: { resting?: boolean }) {
  if (resting) return <svg viewBox="0 0 48 43" aria-hidden="true">
    <ellipse cx="25" cy="34.5" rx="10" ry="2.3" fill="#775338" opacity=".23" />
    <g transform="translate(0 5) scale(1 .8)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M17 12q8 2 10 11l1 7-12 1q-3-8 1-19Z" fill="#dcebe9" stroke="#627d77" />
      <path d="M17 16q-2 7 0 12m4-11q3 2 4 8" fill="none" stroke="#fffdf3" />
      <path d="m19 29 10-1 3 8q1 3-2 4l-6 1q-3 0-4-3Z" fill="#76a085" stroke="#527765" />
      <path d="m23 32 4-1m-2 6 4-1" stroke="#f8ebc7" />
    </g>
  </svg>
  return <svg viewBox="0 0 90 51" aria-hidden="true">
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 15h34q11 0 19 7-14 14-37 16H34V27h-2Z" fill="#dcebe9" stroke="#627d77" strokeWidth="2.5" />
      <path d="M37 34h11q20-1 34-12M41 20h25" fill="none" stroke="#fffdf3" strokeWidth="2.2" />
      <path d="M7 13h26v16H7q-3 0-3-4v-8q0-4 3-4Z" fill="#76a085" stroke="#527765" strokeWidth="2.5" />
      <path d="M10 17h18m-14 6h.1m9 0h.1" stroke="#f8ebc7" strokeWidth="2.4" />
    </g>
  </svg>
}

export const HEART_CAKE_OUTLINE = 'M0-10C-10-24-26-17-25-6c1 8 15 15 25 21C10 9 24 2 25-6c1-11-15-18-25-4Z'

function BakedBase({ recipe, chocolate }: { recipe: 'cake' | 'heart-cake' | 'bread'; chocolate: boolean }) {
  switch (recipe) {
    case 'cake': return <g strokeWidth="1.7" strokeLinejoin="round">
      <path d="M-21-11 5-22 23-13v19L1 14-21 6Z" fill="#f4cf8b" stroke="#ac795a" />
      <path d="M-21 0 1 7 23-1v6L1 13-21 6Z" fill={chocolate ? '#ac755b' : '#ecc095'} />
      <path d="M-21-11 5-22 23-13 1-4Z" fill={chocolate ? '#b37f65' : '#fff0d7'} stroke="#b6836d" />
      <path d="M1-4v17" stroke="#bc8671" />
    </g>
    case 'heart-cake': return <g stroke="#ad726a" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-25-9h50v10C24 10 11 15 0 20-11 15-24 10-25 1Z" fill={chocolate ? '#ae725a' : '#e8a392'} />
      <path d="M-24 2Q-17 10 0 16 17 10 24 2" fill="none" stroke={chocolate ? '#d59a80' : '#fbd0ae'} />
      <path d={HEART_CAKE_OUTLINE} transform="translate(0 -6)" fill={chocolate ? '#c78c73' : '#ffe2df'} />
      <path d="M-20-10q1 5 9 9m31-9q-1 5-9 9" fill="none" stroke={chocolate ? '#e0aa91' : '#fff3e4'} strokeLinecap="round" />
    </g>
    case 'bread': return <g stroke="#a6724f" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M-24-2q-2-10 4-15 10-7 28-4 14 2 15 13l1 12Q11 15-18 10Z" fill="#c58759" />
      <path d="M-11-4Q-12-15-2-17 12-20 20-11l2 14Q12 12-8 10Z" fill="#f1c582" />
      <path d="m-18-14 7-3m12 6 2 2m10 4 2 2M1 4l2 1" stroke="#b48855" strokeLinecap="round" />
    </g>
  }
}

const TOPPINGS = {
  cake: [[-7, -14], [5, -19], [15, -14], [2, -9], [-14, -10], [8, -15], [-7, -10], [2, -14], [-2, -17], [9, -11]],
  bread: [[-7, -15], [8, -12], [16, -5], [-2, -5], [7, 3], [3, -15], [14, -11], [0, -12], [11, -3], [3, 0]],
  'heart-cake': [[-11, -13], [11, -13], [0, -4], [-16, -15], [16, -15], [-7, -7], [7, -7], [-10, -17], [10, -17], [0, 3]],
}

function BakedPieceShape({ snack, piece }: { snack: PortionedBake; piece: number }) {
  const flavors = bakingFlavors(snack.ingredients)
  const secret = secretRecipe(snack.recipe, snack.ingredients)
  const chocolate = flavors.includes('chocolate')
  const toppings = flavors.filter((_, index) => index % 4 === piece)
  if (toppings.length === 0 && flavors.length) toppings.push(flavors[piece % flavors.length])
  const cookie = snack.recipe === 'cookies'
  const shape = snack.cookieShape ?? (secret === 'heart' ? 'heart' : 'round')
  const markX = shape === 'moon' && cookie ? -7 : 0
  const marks = cookie ? [[markX, -1], [markX - 2, 4], [markX + 2, 1]] : [[-7, -4], [7, -5], [6, 0]]
  return <g data-cookie-shape={cookie ? shape : undefined} data-muffin-stamp={snack.muffinStamp}>
    {cookie ? <>
      <g transform="translate(0 2)"><CookieOutline shape={shape} fill={chocolate ? '#a16b4e' : '#cd8953'} stroke="#986549" /></g>
      <CookieOutline shape={shape} fill={chocolate ? '#bc8567' : '#f2bd78'} stroke="#a77450" />
      <path d={`M${markX - 2} -4h.1m3 8h.1`} stroke="#9e6948" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
    </> : <g strokeWidth="1.5" strokeLinejoin="round">
      <path d="M-12 0h24l-4 13H-8Z" fill={piece % 2 ? '#dab4b9' : '#adc1d8'} stroke={piece % 2 ? '#a7747a' : '#7186a5'} />
      <path d="m-7 5 1 5m6-5v5m7-5-1 5" fill="none" stroke="#fff5e8" opacity=".65" />
      {secret === 'bunny' && <path d="M-6-9Q-15-26-7-23-3-21-2-10M2-10Q4-27 9-23 13-20 7-9" fill="#efba82" stroke="#b98156" />}
      <path d="M-14 0q-4-5 3-8 3-8 11-8t11 8q7 3 3 8-15 4-28 0Z" fill={chocolate ? '#bd8869' : '#f0bc7d'} stroke="#b57d55" />
      {secret === 'bunny' && <path d="M-5-6h.1m9 0h.1m-5 3h1" stroke="#9b634b" strokeWidth="1.8" strokeLinecap="round" />}
      {snack.muffinStamp && <g transform="translate(0 -6) scale(.7)"><SunStamp /></g>}
    </g>}
    {toppings.map((flavor, index) => <g key={index} data-bake-flavor={flavor} strokeWidth="2.6" strokeLinejoin="round"
      transform={`translate(${marks[index][0]} ${marks[index][1]}) scale(${toppings.length === 1 ? .28 : .19})`}><SliceShape ingredient={flavor} /></g>)}
  </g>
}

export function BakedPieceArt({ snack, piece }: { snack: PortionedBake; piece: number }) {
  return <svg viewBox="-21 -24 42 43" aria-hidden="true"><g data-secret-recipe={secretRecipe(snack.recipe, snack.ingredients)}>
    <BakedPieceShape snack={snack} piece={piece} />
  </g></svg>
}

export function BakedPlatterArt() {
  return <svg viewBox="0 0 106 69" aria-hidden="true">
    <ellipse cx="53" cy="60" rx="46" ry="6" fill="#80664c" opacity=".17" />
    <path d="M4 38h98v7c-3 13-22 20-49 20S7 58 4 45Z" fill="#bdcbb7" stroke="#829b89" strokeWidth="2" />
    <ellipse cx="53" cy="36" rx="49" ry="29" fill="#f2f4e3" stroke="#90a895" strokeWidth="2" />
    <ellipse cx="53" cy="36" rx="42" ry="23" fill="#dfe8d7" stroke="#cad9c4" strokeWidth="1.5" />
  </svg>
}

export function BakedShape({ recipe, ingredients = [], bakeStyle, pieces }: {
  recipe: Recipe; ingredients?: readonly Ingredient[]; bakeStyle?: BakeStyle; pieces?: readonly number[]
}) {
  const snack: BakedServing = { kind: 'baked', recipe, ingredients, ...bakeStyle, pieces }
  if (isPortionedBake(snack)) {
    const available = bakedPieces(snack)
    return <g data-secret-recipe={secretRecipe(recipe, ingredients)}>
      {available.map(piece => <g key={piece} transform={available.length === 1 ? undefined
        : `translate(${piece % 2 ? 13 : -13} ${piece < 2 ? -12 : 3}) scale(.83)`}>
        <BakedPieceShape snack={snack} piece={piece} />
      </g>)}
    </g>
  }
  if (recipe === 'cookies' || recipe === 'muffins') return null
  const flavors = bakingFlavors(ingredients)
  const toppingScale = flavors.length >= 7 ? .16 : flavors.length >= 4 ? .22 : .32
  return <>
    <BakedBase recipe={recipe} chocolate={flavors.includes('chocolate')} />
    <g strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      {flavors.slice(0, TOPPINGS[recipe].length).map((flavor, index) => {
        const [x, y] = TOPPINGS[recipe][index]
        return <g key={index} data-bake-flavor={flavor} transform={`translate(${x} ${y}) scale(${toppingScale})`}>
          <SliceShape ingredient={flavor} />
        </g>
      })}
    </g>
  </>
}

export function BakedArt({ recipe, ingredients, bakeStyle, pieces }: Parameters<typeof BakedShape>[0]) {
  return <svg viewBox="-36 -32 72 52" aria-hidden="true">
    <ellipse cy="11" rx="31" ry="6" fill="#eaf0e2" stroke="#a69d84" strokeWidth="1.8" />
    <BakedShape recipe={recipe} ingredients={ingredients} bakeStyle={bakeStyle} pieces={pieces} />
  </svg>
}

const PLATE_SLOTS = [[0, 1], [-16, 1], [16, 1], [-9, -7], [9, -7]] as const

function PlateContents({ ingredients, whole }: { ingredients: readonly Ingredient[]; whole?: readonly number[] }) {
  return <g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {ingredients.map((ingredient, index) => {
      const layer = Math.floor(index / PLATE_SLOTS.length)
      const [x, y] = PLATE_SLOTS[index % PLATE_SLOTS.length]
      const uncut = whole?.includes(index) === true
      return <g key={`${ingredient}-${index}`} data-stack-layer={layer} data-whole={uncut} transform={`translate(${x + layer * 1.5} ${y - layer * 6}) scale(.42)`}>
        {uncut ? <IngredientShape ingredient={ingredient} /> : <SliceShape ingredient={ingredient} />}
      </g>
    })}
  </g>
}

export function PlateArt({ ingredients, whole }: { ingredients: readonly Ingredient[]; whole?: readonly number[] }) {
  return <svg viewBox="-39 -31 78 50" aria-hidden="true">
    <ellipse cy="10" rx="34" ry="6" fill="#7e664a" opacity=".16" />
    <ellipse cy="3" rx="36" ry="13" fill="#fff8e9" stroke="#a29d80" strokeWidth="2" />
    <ellipse cy="2" rx="29" ry="8" fill="#e9eee1" stroke="#bccbb3" strokeWidth="1.3" />
    <g transform="translate(0 -2)"><PlateContents ingredients={ingredients} whole={whole} /></g>
  </svg>
}

function HotCup({ brew, filled }: { brew: WarmBrew; filled?: boolean }) {
  const tea = brew === 'tea'
  return <g stroke={tea ? '#a46a77' : '#638879'} strokeWidth="1.8" strokeLinejoin="round">
    {tea && <ellipse cy="15" rx="23" ry="5" fill="#f5dfd5" />}
    <path d="M14-7q16-4 13 7-2 6-13 7" strokeWidth="4" fill="none" />
    <path d={tea ? 'M-18-10h36q-1 24-18 24T-18-10Z' : 'M-18-14h36l-2 25q-1 5-6 5h-20q-5 0-6-5Z'} fill={tea ? '#e9adbc' : '#a9cbbb'} />
    <ellipse cy={tea ? -10 : -14} rx="18" ry="4.8" fill="#f7eee0" />
    {filled && <ellipse className="cup-liquid" cy={tea ? -10 : -14} rx="15" ry="3" fill={tea ? '#c28152' : '#825641'} stroke="none" />}
    <path d={tea ? 'M-10-2q1 8 7 10' : 'M-11-5v12m5-11v13'} stroke={tea ? '#f9d5d5' : '#e1edda'} strokeLinecap="round" fill="none" />
    {filled && <path className="hot-cup-steam" d="M-7-20q-5-4 0-9 5-4 0-8m9 15q5-4 0-9" fill="none" stroke="#f9eee0" strokeLinecap="round" />}
  </g>
}

export function HotCupArt({ brew, filled }: { brew: WarmBrew; filled?: boolean }) {
  return <svg viewBox="-28 -39 56 57" aria-hidden="true"><HotCup brew={brew} filled={filled} /></svg>
}

export function DrinkArt({ drink }: { drink: DrinkServing }) {
  if (drink.brew) return <HotCupArt brew={drink.brew} filled />
  return <svg viewBox="-35 -49 70 83" aria-hidden="true" data-drink-color={drinkColor(drink.ingredients)} data-mix={drink.mix ?? 1}>
    <ellipse cy="31" rx="22" ry="3" fill="#7e664a" opacity=".16" />
    <Cup drink={drink} garnish={drink.ingredients.includes('strawberry') ? 'strawberry-smoothie' : undefined} />
    {drink.warm && <g className="cup-rainbow-steam" fill="none" strokeWidth="2.2" strokeLinecap="round">
      <path d="M-10-24q-8-11 0-17 5-5 0-8" stroke="#e6aabc" /><path d="M1-24q10-10 1-17-5-4 0-8" stroke="#a7c2d0" /><path d="M9-24q-4-7 4-13" stroke="#d1b8dc" />
      <path className="steam-shape steam-heart" d="M1-30q-13-8-9-13 4-4 9 2 5-6 9-2 4 5-9 13Z" stroke="#da9cae" />
      <path className="steam-shape steam-cloud" d="M-10-33q-6-3 0-8 4-1 5-6 9-4 12 4 10-1 11 5t-13 5Z" stroke="#a0b4cd" />
      <path className="steam-shape steam-bunny" d="M-9-34q-3-6 3-8-4-11 1-10 3 1 5 9 1-11 5-9 3 2 1 10 6 2 4 7-9 8-19 1Z" stroke="#bba4cb" />
    </g>}
  </svg>
}

function JellyShape({ ingredients }: { ingredients: readonly Ingredient[] }) {
  const fruit = ingredients[0]
  return <g stroke="#936d70" strokeWidth="1.7" strokeLinejoin="round">
    <PlayDrawing kind="jelly" tone={fruit ? drinkColor(ingredients) : undefined} />
    {fruit && [-10, 3, 12].map((x, index) => <g key={x} transform={`translate(${x} ${index === 1 ? 3 : 8}) scale(.27)`}>
      <SliceShape ingredient={fruit} />
    </g>)}
  </g>
}

export function PreparedArt({ snack, jiggle = 0 }: { snack: PreparedServing; jiggle?: number }) {
  if (snack.kind === 'drink') return <DrinkArt drink={snack} />
  if (snack.kind === 'baked') return <BakedArt recipe={snack.recipe} ingredients={snack.ingredients} bakeStyle={snack} pieces={snack.pieces} />
  if (snack.kind === 'plate') return <PlateArt ingredients={snack.ingredients} whole={snack.whole} />
  return <svg viewBox="-32 -30 64 60" aria-hidden="true"><g key={jiggle} className={jiggle ? 'jelly-jiggle' : undefined}><JellyShape ingredients={snack.ingredients} /></g></svg>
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
    <g className="sip-cup">{snack.brew ? <HotCup brew={snack.brew} filled />
      : <Cup drink={snack} garnish={snack.ingredients.includes('strawberry') ? 'strawberry-smoothie' : undefined} />}</g>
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
            ? <g transform="scale(.65)"><BakedShape recipe={snack.recipe} ingredients={snack.ingredients} bakeStyle={snack} pieces={snack.pieces} /></g>
            : snack.kind === 'jelly' ? <g transform="scale(.62)"><JellyShape ingredients={snack.ingredients} /></g>
              : <PlateContents ingredients={snack.ingredients} whole={snack.whole} />}
        </g>
      </g>
    </g>
    <g className="munch-crumbs" fill="#edc486">
      <circle cx="263" cy="325" r="3" /><circle cx="242" cy="329" r="2.5" /><circle cx="275" cy="332" r="2" />
    </g>
  </>
}
