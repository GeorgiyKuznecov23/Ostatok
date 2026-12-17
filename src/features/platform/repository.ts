import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';
import { parseMetadata, type Metadata } from './metadata';
import { nanoid } from '@reduxjs/toolkit';
const prefix='card-platform:v1:';
const queues=new Map<string,Promise<unknown>>();
export async function locked<T>(id:string, task:()=>Promise<T>):Promise<T> {
  const prior=queues.get(id)??Promise.resolve();
  const next=prior.catch(()=>undefined).then(task);
  queues.set(id,next);
  try {return await next;} finally {if(queues.get(id)===next) queues.delete(id);}
}
export async function readCard(id:string) {return parseMetadata(await AsyncStorage.getItem(prefix+id),id);}
export async function writeCard(value:Metadata) {await AsyncStorage.setItem(prefix+value.cardId,JSON.stringify(value));return value;}
export function updateCard(id:string,patch:Partial<Omit<Metadata,'version'|'cardId'>>) {
  return locked(id,async()=>writeCard({...await readCard(id),...patch}));
}
const folder=()=>new Directory(Paths.document,'card-photos');
const file=(name:string)=>new File(folder(),name);
export function photoUri(name:string) {const f=file(name);return f.exists?f.uri:null;}
function safeDelete(name?:string) {if(name)try {const f=file(name);if(f.exists) f.delete();} catch { /* cleanup best effort */ }}
export function savePhoto(id:string,asset:ImagePickerAsset) {
  return locked(id,async()=>{
    const old=await readCard(id);
    folder().create({idempotent:true,intermediates:true});
    const ext=asset.uri.split('.').pop()?.toLowerCase();
    const name='photo-'+nanoid().replace(/_/g,'-')+'.'+(ext&&/^(jpg|jpeg|png|heic|webp|gif)$/.test(ext)?ext:'jpg');
    try {
      new File(asset.uri).copy(file(name));
      const next=await writeCard({...old,photo:{name,width:asset.width,height:asset.height,timestamp:Date.now()}});
      safeDelete(old.photo?.name);return next;
    } catch(e) {safeDelete(name);throw e;}
  });
}
export function deletePhoto(id:string) {
  return locked(id,async()=>{const old=await readCard(id); const next=await writeCard({...old,photo:undefined});safeDelete(old.photo?.name);return next;});
}
export async function storedCardIds(){return (await AsyncStorage.getAllKeys()).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length));}
