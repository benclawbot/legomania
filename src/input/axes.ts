/** Sensor axis projected onto screen-right, so neutral survives portrait/landscape. */
export function tiltDegrees(beta:number,gamma:number,screenAngle:number):number {
  if(!Number.isFinite(beta)||!Number.isFinite(gamma))return 0;
  const rad=Math.PI/180,a=screenAngle*rad;
  const x=Math.cos(beta*rad)*Math.sin(gamma*rad),y=Math.sin(beta*rad);
  return Math.asin(Math.min(1,Math.max(-1,x*Math.cos(a)+y*Math.sin(a))))/rad;
}
export function deadzone(n:number,d=.125){
  if(!Number.isFinite(n))return 0;const a=Math.abs(n);
  return a<=d?0:Math.sign(n)*Math.min(1,(a-d)/(1-d));
}
export function tiltSteer(angle:number,neutral:number,sensitivity:number){
  const normalized=(angle-neutral)/29*Math.max(.2,Math.min(4,sensitivity||1));
  return deadzone(Math.max(-1,Math.min(1,normalized)),.055);
}
