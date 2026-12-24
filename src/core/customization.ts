export const BRICK_SHAPES=['brick','plate','slope','wedge','round','tile','stud'] as const;
export type BrickShape=typeof BRICK_SHAPES[number];
export type Rotation=0|90|180|270;
export type BuildTarget='car'|'driver';
export interface CustomBrick {id:string;shape:BrickShape;x:number;y:number;z:number;w:number;h:number;d:number;rotation:Rotation;color:string;sticker?:StickerId}
export interface CustomBuild {car:CustomBrick[];driver:CustomBrick[]}
export const BUILD_LIMIT=96;
export const STICKERS=['none','bolt','star','flame','checkered','number7','rocket','duck','skull','mountain','crown','wave','shield','pixel','comet','paw','stripe'] as const;
export type StickerId=typeof STICKERS[number];
/** Draw a transparent original motorsport decal centered in a square. */
export function drawSticker(ctx:CanvasRenderingContext2D,id:StickerId,size:number){
  if(id==='none')return;
  ctx.save();ctx.scale(size/100,size/100);
  const poly=(coords:number[][],fill:string,stroke='#14243f',sw=3)=>{ctx.beginPath();coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.lineJoin='round';ctx.stroke();};
  const disk=(x:number,y:number,r:number,fill:string)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#152943';ctx.lineWidth=3;ctx.stroke();};
  if(id==='bolt')poly([[53,5],[19,53],[43,53],[32,95],[86,39],[59,39],[70,5]],'#ffe253');
  if(id==='star'){const a=Array.from({length:10},(_,i)=>[50+Math.cos(-Math.PI/2+i*Math.PI/5)*(i%2?19:43),50+Math.sin(-Math.PI/2+i*Math.PI/5)*(i%2?19:43)]);poly(a,'#ffb85a');}
  if(id==='flame'){poly([[50,4],[70,24],[64,41],[86,33],[91,62],[76,86],[53,97],[20,84],[12,64],[27,42],[32,61],[42,43]],'#ff543f');poly([[48,42],[63,60],[57,73],[70,72],[58,92],[43,91],[32,72]],'#ffe663','#ec8925',1);}
  if(id==='checkered'){poly([[10,19],[88,5],[88,72],[10,87]],'#f8f8e5');for(let y=0;y<4;y++)for(let x=0;x<5;x++)if((x+y)%2===0){const a=10+x*15.6,b=19+y*15.8-x*2.8;poly([[a,b],[a+15.6,b-2.8],[a+15.6,b+13],[a,b+15.8]],'#19283f','#19283f',.25)}}
  if(id==='number7'){disk(50,50,45,'#f1eee5');ctx.fillStyle='#13253f';ctx.font='900 72px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('7',50,50);}
  if(id==='rocket'){poly([[36,60],[24,87],[46,74],[58,74],[77,88],[66,61],[59,31],[51,5],[40,29]],'#ef6656');poly([[38,61],[31,36],[49,7],[66,37],[61,61]],'#fbf4db');disk(50,41,10,'#55cfd2');poly([[40,73],[50,96],[60,73]],'#fddd5f');}
  if(id==='duck'){disk(47,68,29,'#ffdf49');disk(61,31,21,'#ffdf49');poly([[73,25],[94,33],[74,42]],'#ff893b');disk(65,26,3,'#14243f');}
  if(id==='skull'){disk(50,43,36,'#f5ead7');poly([[28,63],[72,63],[67,87],[33,87]],'#f5ead7');disk(37,41,9,'#16253b');disk(63,41,9,'#16253b');poly([[50,51],[43,65],[57,65]],'#16253b');for(const x of [44,55]){ctx.fillStyle='#16253b';ctx.fillRect(x,74,4,13)}}
  if(id==='mountain'){poly([[5,83],[28,31],[42,56],[65,13],[95,83]],'#2cc96d');poly([[51,40],[65,13],[80,46],[66,39],[58,47]],'#fff8e6','#17314c',2);}
  if(id==='crown'){poly([[10,29],[30,52],[49,11],[72,52],[93,29],[80,81],[20,81]],'#ffd329');disk(49,68,8,'#f05060');}
  if(id==='wave'){poly([[5,70],[20,38],[45,20],[73,21],[91,42],[72,39],[61,48],[76,64],[95,60],[84,84],[10,84]],'#07d0ee');poly([[40,23],[56,20],[74,21],[91,42],[76,36],[57,36]],'#ffffff','#1a6885',2);}
  if(id==='shield'){poly([[10,14],[50,4],[90,14],[83,61],[50,96],[17,61]],'#ed334c');poly([[33,28],[64,28],[64,43],[52,43],[52,70],[40,70],[40,43],[33,43]],'#fff7de','#18334e',1);}
  if(id==='pixel'){poly([[17,9],[83,9],[83,24],[96,24],[96,76],[83,76],[83,93],[17,93],[17,76],[4,76],[4,24],[17,24]],'#9e5bfa');for(const x of [24,61]){ctx.fillStyle='#f8f5f4';ctx.fillRect(x,35,14,18)}ctx.fillStyle='#132b43';ctx.fillRect(34,66,31,8);}
  if(id==='comet'){poly([[2,83],[45,44],[42,63],[75,35],[92,42],[77,67],[9,94]],'#ff8741');disk(69,30,22,'#fff072');}
  if(id==='paw'){disk(50,65,25,'#f7f0d8');for(const [x,y] of [[17,40],[34,22],[66,22],[83,40]])disk(x,y,12,'#f7f0d8');}
  if(id==='stripe'){poly([[8,7],[40,7],[93,60],[93,91],[67,91],[8,33]],'#ef3551');poly([[53,3],[73,3],[98,28],[98,49]],'#ffcf38');}
  ctx.restore();
}
