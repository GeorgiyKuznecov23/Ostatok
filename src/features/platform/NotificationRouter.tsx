import { useEffect, useRef } from 'react';
import { router, useRootNavigationState } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { nativeSupported, reconcileAll } from './platformApi';
import { parseReminderPayload } from './metadata';
export function NotificationRouter() {
  const ready=useRootNavigationState()?.key;
  const seen=useRef(new Set<string>());
  useEffect(()=>{
    if(!ready||!nativeSupported)return;
    const consume=(response:Notifications.NotificationResponse|null)=>{
      if(!response)return;
      const request=response.notification.request;
      const key=request.identifier+':'+response.actionIdentifier;
      const payload=parseReminderPayload(request.content.data);
      if(!payload||seen.current.has(key))return;
      seen.current.add(key);
      router.push({pathname:'/topic/[id]',params:payload.demo?{id:payload.id,demo:'1'}:{id:payload.id}});
      void Notifications.clearLastNotificationResponseAsync().catch(()=>undefined);
    };
    const sub=Notifications.addNotificationResponseReceivedListener(consume);
    void Notifications.getLastNotificationResponseAsync().then(consume).catch(()=>undefined);
    void reconcileAll().catch(()=>undefined);
    return()=>sub.remove();
  },[ready]);
  return null;
}
