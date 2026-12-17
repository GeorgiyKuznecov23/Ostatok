import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AppState, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Text, View, Pressable } from '../../shared/theme/theme';
import { canPlay, subscribeAdded } from './feedbackEvents';
type Settings={enabled:boolean;ready:boolean;error:string};
let settings:Settings={enabled:false,ready:false,error:''};
const listeners=new Set<()=>void>();
const subscribe=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};};
const publish=(next:Settings)=>{settings=next;for(const fn of listeners)fn();};
const snapshot=()=>settings;
const key='rmp-settings:v1';
let writes=Promise.resolve();
async function load(){
  try{const raw=await AsyncStorage.getItem(key);const data=raw?JSON.parse(raw):{soundEnabled:false};
    if(typeof data.soundEnabled!=='boolean')throw new Error('Invalid settings');
    publish({enabled:data.soundEnabled,ready:true,error:''});
  }catch{publish({enabled:false,ready:true,error:'Не удалось прочитать настройку звука. Звук выключен.'});}
}
function toggle(enabled:boolean){
  publish({enabled,ready:true,error:''});
  writes=writes.catch(()=>undefined).then(()=>AsyncStorage.setItem(key,JSON.stringify({soundEnabled:enabled}))).catch(()=>{publish({...settings,error:'Не удалось сохранить настройку.'});});
}
let preview:()=>void=()=>undefined;
export function SoundController(){
  const player=useAudioPlayer(require('../../../assets/audio/favorite-added.wav'));
  const last=useRef(-Infinity);
  const event=useRef('');
  useEffect(()=>{
    void load();
    void setAudioModeAsync({playsInSilentMode:false,shouldPlayInBackground:false}).catch(()=>undefined);
    let active=AppState.currentState==='active';
    const play=async(force=false)=>{
      if(!canPlay(force||settings.enabled,active,last.current,Date.now()))return;
      last.current=Date.now();
      try{player.pause();await player.seekTo(0);if(active&&(force||settings.enabled))player.play();}catch{/* Audio does not affect favorites */}
    };
    preview=()=>void play(true);
    const unsub=subscribeAdded(id=>{if(id===event.current)return;event.current=id;void play();});
    const app=AppState.addEventListener('change',s=>{active=s==='active';if(!active)try{player.pause();}catch{/* no-op */}});
    return()=>{unsub();app.remove();preview=()=>undefined;};
  },[player]);
  return null;
}
export function SoundSettings(){
  const value=useSyncExternalStore(subscribe,snapshot,snapshot);
  return <View style={{gap:8,marginTop:16}}>
    <Text style={{fontWeight:'700',fontSize:18}}>Звуковые эффекты</Text>
    <Switch accessibilityLabel="Звуковые эффекты" value={value.enabled} disabled={!value.ready} onValueChange={toggle}/>
    <Pressable accessibilityRole="button" onPress={()=>preview()}><Text style={{color:'#1565c0'}}>Проверить звук</Text></Pressable>
    {!!value.error&&<Text accessibilityLiveRegion="polite">{value.error}</Text>}
  </View>;
}
