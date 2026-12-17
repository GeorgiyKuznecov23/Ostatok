export type Photo = { name:string; width:number; height:number; timestamp:number };
export type Geo = { latitude:number; longitude:number; accuracy:number|null; timestamp:number };
export type Reminder = { id:string; timestamp:number };
export type Metadata = { version:1; cardId:string; photo?:Photo; location?:Geo; reminder?:Reminder };
export const emptyMetadata = (cardId:string):Metadata => ({version:1,cardId});
const obj = (v:unknown): v is Record<string,unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const finite = (v:unknown):v is number => typeof v==='number' && Number.isFinite(v);
export function parseMetadata(raw:string|null,id:string):Metadata {
  if (raw===null) return emptyMetadata(id);
  const x:unknown=JSON.parse(raw);
  if (!obj(x)||x.version!==1||x.cardId!==id) throw new Error('Повреждённая запись карточки');
  const p=x.photo, g=x.location, r=x.reminder;
  if (p!==undefined && (!obj(p)||typeof p.name!=='string'||!/^photo-[a-zA-Z0-9-]+\.(jpg|png|heic|webp|gif|jpeg)$/.test(p.name)||!finite(p.width)||p.width<=0||!finite(p.height)||p.height<=0||!finite(p.timestamp))) throw new Error('Некорректное фото');
  if (g!==undefined && (!obj(g)||!finite(g.latitude)||Math.abs(g.latitude)>90||!finite(g.longitude)||Math.abs(g.longitude)>180||!(g.accuracy===null||finite(g.accuracy))||!finite(g.timestamp))) throw new Error('Некорректная геометка');
  if (r!==undefined && (!obj(r)||typeof r.id!=='string'||!r.id||!finite(r.timestamp))) throw new Error('Некорректное напоминание');
  return x as Metadata;
}
export function parseReminderPayload(data:unknown) {
  if (!obj(data)||data.kind!=='card-reminder'||typeof data.cardId!=='string') return null;
  const match=/^(demo:)?([1-9]\d*)$/.exec(data.cardId);
  return match ? {id:match[2],demo:!!match[1]} : null;
}
