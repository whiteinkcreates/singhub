import 'server-only';
import oregon from '@/app/oregon/schedule.json';
import {MARKETS} from './markets';

// Only directories with actual public routes belong here. The independent beta
// uses a separate schedule and must never inherit San Diego's "tonight" filter.
export function publicGuides(rows: ReadonlyArray<{venue:{slug:string}}>) {
  return [
    {
      name:MARKETS['san-diego'].name,
      href:'/discover#lineup',
      count:new Set(rows.map(row=>row.venue.slug)).size,
      areas:'Central San Diego, Coastal, North County, East County, South Bay',
      beta:false
    },
    {
      name:'Central Oregon',
      href:'/oregon',
      count:new Set(oregon.venues.map(venue=>venue.id)).size,
      areas:[...new Set(oregon.venues.map(venue=>venue.city))].join(', '),
      beta:true
    }
  ].filter(guide=>guide.count && (guide.beta || MARKETS['san-diego'].status==='live'));
}
