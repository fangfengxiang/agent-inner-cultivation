export const ROUND_NUMBERS=[1,2,3];
export function parseRound(id){const m=/^round-([123])$/.exec(id||'');return m?Number(m[1]):null}
export function roundChapters(chapters,round){return chapters.filter(c=>c.round===round)}
export function roundRoute(view,round){return '#'+view+'/round-'+round}
export function resolveRoundRoute(chapters,id,activeRound=1){
 const explicit=parseRound(id),chapter=chapters.find(c=>c.id===id);
 const round=explicit||chapter?.round||(ROUND_NUMBERS.includes(activeRound)?activeRound:1);
 return {round,chapter:chapter||(!id||explicit?roundChapters(chapters,round)[0]:undefined)};
}
