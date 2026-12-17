import { useEffect, useRef, useState } from 'react';
import { AppState, Image, Linking, Share } from 'react-native';
import { Pressable, Text, View } from '../../shared/theme/theme';
import { createURL } from 'expo-linking';
import { emptyMetadata, type Metadata } from './metadata';
import { deletePhoto, photoUri, readCard, savePhoto, updateCard } from './repository';
import { cancelReminder, getGeo, nativeSupported, pickPhoto, readPermissions, schedule, syncReminder } from './platformApi';
function ActionButton({label,onPress,disabled}:{label:string;onPress:()=>void;disabled:boolean}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={{padding:10,borderWidth:1,borderColor:"#1565c0",borderRadius:8,opacity:disabled?0.6:1}}><Text style={{color:"#1565c0"}}>{label}</Text></Pressable>;
}
export function PlatformPanel({id,title,demo}:{id:string;title:string;demo:boolean}) {
  const key=demo?'demo:'+id:id;
  const [data,setData]=useState<Metadata>(()=>emptyMetadata(key));
  const [message,setMessage]=useState('');
  const [permissions,setPermissions]=useState<Awaited<ReturnType<typeof readPermissions>>>();
  const [busy,setBusy]=useState('');
  const running=useRef(false);
  const alive=useRef(false);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{
    alive.current=true;
    const refresh=async()=>{
      try{if(nativeSupported){const p=await readPermissions();if(alive.current)setPermissions(p);}
        const value=nativeSupported?await syncReminder(key):await readCard(key);
        if(alive.current){setData(value);setLoaded(true);}
      }catch(e){if(alive.current)setMessage('Ошибка восстановления: '+String(e));}
    };
    void refresh();
    const sub=AppState.addEventListener('change',s=>{if(s==='active'&&!running.current)void refresh();});
    return()=>{alive.current=false;sub.remove();};
  },[key]);
  const run=async(label:string,task:()=>Promise<Metadata|void>)=>{
    if(running.current)return;running.current=true;setBusy(label);setMessage('');
    try{const result=await task();if(alive.current){if(result)setData(result);setMessage('Готово');}}
    catch(e){if(alive.current)setMessage(e instanceof Error?e.message:String(e));}
    finally{running.current=false;if(alive.current){setBusy('');if(nativeSupported)void readPermissions().then(p=>{if(alive.current)setPermissions(p);}).catch(()=>undefined);}}
  };

  const photo=async(camera:boolean)=>{const asset=await pickPhoto(camera);if(!asset||!alive.current)return;return savePhoto(key,asset);};
  const uri=data.photo?photoUri(data.photo.name):null;
  return <View style={{gap:8,marginTop:20}}>
    <Text style={{fontWeight:'700',fontSize:18}}>Фото и геометка</Text>
    {!nativeSupported&&<Text>Камера, геометка и уведомления доступны в мобильной сборке.</Text>}
    <Text>Камера: {permissions?.camera??'—'} · Геопозиция: {permissions?.location??'—'}</Text>
    {uri?<Image source={{uri}} style={{width:180,height:180,borderRadius:8}}/>:<Text>{data.photo?'Файл недоступен. Выберите фото повторно.':'Нет прикреплённого фото'}</Text>}
    <ActionButton label="Сделать фото" disabled={!!busy||!nativeSupported||!loaded} onPress={()=>void run("Сделать фото",()=>photo(true))}/>
    <ActionButton label="Выбрать фото" disabled={!!busy||!nativeSupported||!loaded} onPress={()=>void run("Выбрать фото",()=>photo(false))}/>
    <ActionButton label="Удалить фото" disabled={!!busy||!data.photo} onPress={()=>void run("Удалить фото",()=>deletePhoto(key))}/>
    {data.location?<Text>Широта: {data.location.latitude.toFixed(5)} | Долгота: {data.location.longitude.toFixed(5)}\nТочность: {data.location.accuracy??'—'} м · {new Date(data.location.timestamp).toLocaleString()}</Text>:<Text>Геометка не добавлена</Text>}
    <ActionButton label="Добавить геометку" disabled={!!busy||!nativeSupported||!loaded} onPress={()=>void run("Добавить геометку",async()=>{const location=await getGeo();if(alive.current)return updateCard(key,{location});})}/>
    <ActionButton label="Удалить геометку" disabled={!!busy||!data.location} onPress={()=>void run("Удалить геометку",()=>updateCard(key,{location:undefined}))}/>
    <Text style={{fontWeight:'700'}}>Напоминание</Text>
    <Text>Уведомления: {permissions?.notifications??'—'}</Text>
    <Text>{data.reminder?'Запланировано на '+new Date(data.reminder.timestamp).toLocaleString():'Нет активного расписания'}</Text>
    <ActionButton label="Напомнить через 30 секунд" disabled={!!busy||!nativeSupported||!loaded} onPress={()=>void run("Напомнить через 30 секунд",()=>schedule(key,title))}/>
    <ActionButton label="Отменить напоминание" disabled={!!busy||!data.reminder} onPress={()=>void run("Отменить напоминание",()=>cancelReminder(key))}/>
    <ActionButton label="Открыть настройки" disabled={!!busy||!nativeSupported} onPress={()=>void run("Открыть настройки",async()=>{await Linking.openSettings();})}/>
    <ActionButton label="Поделиться" disabled={!!busy||false} onPress={()=>void run("Поделиться",async()=>{await Share.share({message:title+'\n'+createURL('topic/'+encodeURIComponent(id),demo?{queryParams:{demo:'1'}}:{})});})}/>
    {!!busy&&<Text accessibilityLiveRegion="polite">Выполняется: {busy}</Text>}
    {!!message&&<Text accessibilityLiveRegion="polite">{message}</Text>}
  </View>;
}
