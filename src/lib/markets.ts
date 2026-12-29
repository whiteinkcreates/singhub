/** Market definitions for phased expansion. No production data-source changes. */
export type MarketConfig = {
  id: string;
  name: string;
  timeZone: string;
  status: 'live' | 'staging';
};
export const MARKETS: Readonly<Record<string, MarketConfig>> = {
  'san-diego': { id: 'san-diego', name: 'San Diego', timeZone: 'America/Los_Angeles', status: 'live' },
  phoenix: { id: 'phoenix', name: 'Phoenix', timeZone: 'America/Phoenix', status: 'staging' },
  boston: { id: 'boston', name: 'Boston', timeZone: 'America/New_York', status: 'staging' },
  maine: { id: 'maine', name: 'Maine', timeZone: 'America/New_York', status: 'staging' },
  redlands: { id: 'redlands', name: 'Redlands', timeZone: 'America/Los_Angeles', status: 'staging' },
};
export function getMarketConfig(id: string): MarketConfig | undefined {
  return MARKETS[id.trim().toLowerCase()];
}
export function marketLocalDate(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const value = (key: string) => parts.find(part => part.type === key)?.value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export const SAN_DIEGO_REGION_CITIES = new Set([
  "san diego",
  "la mesa",
  "chula vista",
  "bonita",
  "national city",
  "imperial beach",
  "santee",
  "el cajon",
  "lakeside",
  "poway",
  "oceanside",
  "vista",
  "escondido",
  "carlsbad",
  "encinitas",
  "san marcos",
  "spring valley",
  "lemon grove",
  "coronado",
  "solana beach",
  "del mar",
  "alpine",
  "ramona",
  "valley center", "fallbrook",
]);

// The caller supplies one market's inventory. Never infer a state from a venue ID.
const areas: Record<string,{state:string; cities:ReadonlySet<string>; canonical?:string}> = {
  'san-diego': {state:'ca',cities:SAN_DIEGO_REGION_CITIES,canonical:'/san-diego-karaoke'},
  phoenix: {state:'az',cities:new Set(['phoenix','glendale','scottsdale','tempe','mesa','chandler'])}
};

export function metroPage(id:string) {
  const market=getMarketConfig(id);
  const area=market && areas[market.id];
  if(!area) return undefined;
  return {
    path:area.canonical ?? '/karaoke/'+area.state+'/'+market.id,
    title:'Karaoke in '+market.name+' Metro | SingHUB',
    // A staging reservation must never automatically publish a page.
    indexable:market.status==='live' && Boolean(area.canonical)
  };
}

export function marketSearch(id:string,query:string) {
  const market=getMarketConfig(id);
  const area=market && areas[market.id];
  const term=query.toLowerCase().trim().replace(/\s+/g,' ');
  if(area){
    const name=market.name.toLowerCase();
    const place=term.replace(new RegExp(',? '+area.state+'$'),'');
    const metro=[name,name+' metro','metro '+name,name+' area'].includes(place);
    const city=place==='city of '+name || place===name+' city' ? name : place;
    if(metro || area.cities.has(city)){
      return (value:string)=>metro ? area.cities.has(value.trim().toLowerCase()) : value.trim().toLowerCase()===city;
    }
  }
  return (_city:string,search:string)=>search.toLowerCase().includes(term);
}
