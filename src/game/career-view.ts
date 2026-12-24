import {campaign} from '../track';
import {btn,esc,head,test,top} from '../ui/components';
import {CUPS,careerLevel,careerTitle,cupById,cupStandings,type CareerStore} from './career';
import {LEVEL_NAMES,ordinal,type RivalLevel} from './rivals';
import './career.css';

const courseName=(id:string)=>campaign.find(t=>t.id===id)?.name??id;
const badges=['','🏆','🥈','🥉'] as const;
function podium(rank:number){return rank<=3?badges[rank]+' '+ordinal(rank):ordinal(rank);}
function standings(store:CareerStore){
  const active=store.progress.active;
  if(!active||!active.rounds.length)return '';
  return '<ol class="lm-scoreboard lm-cup-board" data-testid="cup-standings" aria-label="Championship standings">'+cupStandings(active).map(r=>'<li class="'+(r.player?'is-you':'')+'" data-racer="'+r.id+'"><span class="lm-rank">'+r.rank+'</span><i style="--driver-color:'+r.color+'"></i><strong>'+esc(r.name)+'</strong><b>'+r.points+' pts</b></li>').join('')+'</ol>';
}
function activeCard(store:CareerStore){
  const next=store.nextRound();
  if(!next)return '';
  const cup=cupById(next.cupId)!;
  return '<aside class="lm-panel lm-cup-active" data-testid="active-cup"><span class="lm-kicker">Championship saved · '+esc(LEVEL_NAMES[next.level])+'</span><h2>'+esc(cup.name)+'</h2><p>Round '+(next.round+1)+' of '+cup.tracks.length+' · '+esc(courseName(next.trackId))+' · 1 lap</p>'+standings(store)+'<div class="lm-btnrow">'+btn('career-next','Continue cup','race','primary',test('cup-continue'))+'</div><p class="lm-cup-restart-note">Returning to the menu keeps all completed rounds.</p><button type="button" class="lm-textbutton" data-action="career-abandon">Abandon current cup</button></aside>';
}
/** Shared by the menu and local save resume flow. Only the cup’s actual
 * next-round descriptor is used to start a race. */
export function careerView(store:CareerStore,selectedLevel:RivalLevel='easy'){
  const {xp,best}=store.progress,level=careerLevel(xp),floor=70*(level-1)**2,ceil=70*level**2,progress=(xp-floor)/(ceil-floor);
  const active=store.nextRound();
  return '<section class="lm-ui lm-career">'+top('home','Main menu')+'<div class="lm-wrap">'+head('Miniature Motor Club','Championships','Five cups. Race every round to unlock the next one. Positional points decide the champion.')+
    '<div class="lm-panel lm-cup-profile"><div><span class="lm-kicker">Driver level '+level+'</span><h2>'+esc(careerTitle(xp))+'</h2><progress value="'+progress+'" max="1" aria-label="XP toward next driver level"></progress><span>'+xp+' XP · '+Math.max(0,ceil-xp)+' to next level</span></div><div><strong>'+CUPS.filter(c=>best[c.id]).length+' / '+CUPS.length+'</strong><span>Cups completed</span></div>'+(!store.persistent?'<p role="status">Progress is available only for this session.</p>':'')+'</div>'+
    activeCard(store)+
    '<fieldset class="lm-panel lm-cup-difficulty"><legend>Difficulty for a new cup</legend><div class="lm-tabs">'+(['easy','sport','expert'] as const).map(id=>'<button type="button" data-action="career-level:'+id+'" aria-pressed="'+(selectedLevel===id)+'" class="'+(selectedLevel===id?'selected':'')+'">'+LEVEL_NAMES[id]+'</button>').join('')+'</div><small>Harder cups award more XP. A new cup always starts on round 1.</small></fieldset>'+
    '<div class="lm-cup-grid">'+CUPS.map((cup,i)=>{
      const open=store.unlocked(cup.id),record=best[cup.id],lockedLabel=i>0?'Complete '+CUPS[i-1].name:'';
      return '<article class="lm-panel lm-cup-tile" style="--cup-color:'+cup.color+'" data-cup="'+cup.id+'"><span class="lm-kicker">Cup '+(i+1)+' · '+esc(cup.subtitle)+'</span><h2>'+esc(cup.name)+'</h2><p>'+cup.tracks.length+' rounds · '+cup.count+' rivals · 1 lap each</p><ol>'+cup.tracks.map(id=>'<li>'+esc(courseName(id))+'</li>').join('')+'</ol>'+(record?'<strong class="lm-cup-record">'+podium(record.rank)+' · '+record.points+' pts · '+LEVEL_NAMES[record.level]+'</strong>':'')+
      (open?'<button class="lm-btn primary" type="button" data-action="career-start:'+cup.id+'" '+(active?'disabled':'')+'>'+esc(record?'Race again':'Start cup')+'</button>':'<span class="lm-cup-lock" aria-label="'+esc(lockedLabel)+'">'+esc(lockedLabel)+' to unlock</span>')+'</article>';
    }).join('')+'</div><p class="lm-cup-rules">Points from 1st to 6th: 15, 12, 10, 8, 6, 4. A DNF earns zero. Ties use finish positions, then total race time. XP, trophies and cup progress stay on this device.</p></div></section>';
}
export function careerRoundView(store:CareerStore){
  const active=store.progress.active;
  if(!active)return careerView(store);
  const cup=cupById(active.cupId)!,round=active.rounds.at(-1),next=store.nextRound(),result=store.lastResult(),you=round?.finishers.find(r=>r.id===0);
  const title=result?(result.rank===1?'Cup champion!':'Cup complete!'):'Round complete';
  return '<div class="lm-center"><section class="lm-dialog lm-cup-result" aria-label="Cup result"><span class="lm-kicker">'+esc(cup.name)+' · '+active.rounds.length+' / '+cup.tracks.length+' rounds</span><h1>'+title+'</h1>'+
    (you?'<p>'+esc(courseName(round!.trackId))+' · '+ordinal(you.rank)+' place · +'+you.points+' pts</p>':'')+
    (result?'<p data-testid="cup-final"><strong>'+podium(result.rank)+' overall · '+result.points+' pts</strong></p>':'')+
    '<h2>Championship standings</h2>'+standings(store)+'<p>Driver level '+careerLevel(store.progress.xp)+' · '+store.progress.xp+' XP'+(store.persistent?' · Progress saved':' · Session only')+'</p><div class="lm-btnrow">'+
    (next?btn('career-next','Next: '+courseName(next.trackId),'race','primary',test('cup-next')):'')+btn('career','All cups','home',next?'':'primary',test('cups-back'))+'</div></section></div>';
}
