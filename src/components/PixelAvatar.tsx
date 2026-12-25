import { AVATARS } from '../data/store';

export function PixelAvatar({id,fallback}:{id?:string;fallback:string}){
 const art=id?AVATARS[id]:undefined;
 if(!art)return <>{fallback}</>;
 return <svg viewBox="0 0 8 8" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
  {art.rows.flatMap((row,y)=>[...row].map((key,x)=>art.colors[key]?<rect key={x+'-'+y} x={x} y={y} width={1} height={1} fill={art.colors[key]}/>:null))}
 </svg>;
}
