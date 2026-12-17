/* eslint-disable import/namespace -- Expo Notifications exports these enums via TypeScript re-exports. */
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { locked, readCard, writeCard, storedCardIds } from './repository';
import { parseReminderPayload } from './metadata';
const channel='reminders';
export const nativeSupported=Platform.OS==='android'||Platform.OS==='ios';
if(nativeSupported) Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:false,shouldSetBadge:false})});
function checkPermission(p:{granted:boolean;canAskAgain:boolean},label:string) {
  if(!p.granted)throw new Error(label+(p.canAskAgain?' — доступ отклонён. Повторите по кнопке.':' — доступ закрыт. Откройте настройки.'));
}
export async function pickPhoto(camera:boolean) {
  if(camera){
    let permission=await ImagePicker.getCameraPermissionsAsync();
    if(!permission.granted&&permission.canAskAgain)permission=await ImagePicker.requestCameraPermissionsAsync();
    checkPermission(permission,'Камера');
  }
  const opts:ImagePicker.ImagePickerOptions={mediaTypes:['images'],allowsMultipleSelection:false,quality:0.8};
  const result=await (camera?ImagePicker.launchCameraAsync(opts):ImagePicker.launchImageLibraryAsync(opts));
  return result.canceled?null:result.assets[0]??null;
}
export async function getGeo() {
  let p=await Location.getForegroundPermissionsAsync();
  if(!p.granted&&p.canAskAgain)p=await Location.requestForegroundPermissionsAsync();
  checkPermission(p,'Геолокация');
  if(!await Location.hasServicesEnabledAsync())throw new Error('Включите службы геолокации в настройках.');
  const {coords,timestamp}=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});
  return {latitude:coords.latitude,longitude:coords.longitude,accuracy:coords.accuracy,timestamp};
}
export function notificationAllowed(p:Notifications.NotificationPermissionsStatus) {
  return p.granted||p.ios?.status===Notifications.IosAuthorizationStatus.PROVISIONAL||p.ios?.status===Notifications.IosAuthorizationStatus.EPHEMERAL;
}
export async function readPermissions() {
  const [camera,location,notifications]=await Promise.all([ImagePicker.getCameraPermissionsAsync(),Location.getForegroundPermissionsAsync(),Notifications.getPermissionsAsync()]);
  const describe=(p:{granted:boolean;canAskAgain:boolean;status:string})=>p.granted?'разрешено':p.canAskAgain?p.status:'закрыто — настройки';
  return {camera:describe(camera),location:describe(location),notifications:notifications.ios?.status===Notifications.IosAuthorizationStatus.PROVISIONAL?'тихая доставка':notificationAllowed(notifications)?'разрешено':describe(notifications)};
}
function matches(n:Notifications.NotificationRequest,id:string){return n.content.data?.kind==='card-reminder'&&n.content.data.cardId===id;}
export function syncReminder(id:string) {
  return locked(id,async()=>{
    const record=await readCard(id);
    const matchesId=(await Notifications.getAllScheduledNotificationsAsync()).filter(n=>matches(n,id));
    for(const n of matchesId.slice(1))await Notifications.cancelScheduledNotificationAsync(n.identifier);
    const current=matchesId[0];
    const reminder=current?{id:current.identifier,timestamp:typeof current.content.data?.timestamp==='number'?current.content.data.timestamp:record.reminder?.timestamp??Date.now()}:undefined;
    return writeCard({...record,reminder});
  });
}
export async function reconcileAll() {
  const ids=new Set(await storedCardIds());
  for(const n of await Notifications.getAllScheduledNotificationsAsync()){
    if(parseReminderPayload(n.content.data))ids.add(String(n.content.data?.cardId));
  }
  await Promise.allSettled([...ids].map(syncReminder));
}
export function schedule(id:string,title:string){
  return locked(id,async()=>{
    const old=await readCard(id);
    const existing=(await Notifications.getAllScheduledNotificationsAsync()).filter(n=>matches(n,id));
    for(const n of existing.slice(1))await Notifications.cancelScheduledNotificationAsync(n.identifier);
    if(existing[0])return writeCard({...old,reminder:{id:existing[0].identifier,timestamp:Number(existing[0].content.data?.timestamp)||Date.now()}});
    if(Platform.OS==='android'){
      await Notifications.setNotificationChannelAsync(channel,{name:'Напоминания',importance:Notifications.AndroidImportance.DEFAULT});
      const c=await Notifications.getNotificationChannelAsync(channel);
      if(c?.importance===Notifications.AndroidImportance.NONE)throw new Error('Канал уведомлений отключён. Откройте настройки.');
    }
    let p=await Notifications.getPermissionsAsync();
    if(!notificationAllowed(p)&&p.canAskAgain)p=await Notifications.requestPermissionsAsync();
    checkPermission({...p,granted:notificationAllowed(p)},'Уведомления');
    const timestamp=Date.now()+30000;
    const identifier=await Notifications.scheduleNotificationAsync({content:{title:'Напоминание о карточке',body:title,data:{kind:'card-reminder',cardId:id,timestamp}},trigger:{type:Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,seconds:30,channelId:Platform.OS==='android'?channel:undefined}});
    try{return await writeCard({...old,reminder:{id:identifier,timestamp}});}
    catch(e){await Notifications.cancelScheduledNotificationAsync(identifier).catch(()=>undefined);throw e;}
  });
}
export function cancelReminder(id:string) {
  return locked(id,async()=>{
    const old=await readCard(id);
    for(const n of await Notifications.getAllScheduledNotificationsAsync())if(matches(n,id))await Notifications.cancelScheduledNotificationAsync(n.identifier);
    return writeCard({...old,reminder:undefined});
  });
}
