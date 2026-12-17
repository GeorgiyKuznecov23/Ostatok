import { useEffect, useRef, type ReactNode } from 'react';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { FadeIn, FadeOut, ReduceMotion } from 'react-native-reanimated';
import { Pressable, Text } from '../../../shared/theme/theme';
import { useAppDispatch,useAppSelector } from '../../../state/hooks';
import { toggleFavorite } from '../model/favoriteCommand';
let opened:SwipeableMethods|null=null;
export function SwipeRow({id,title,animate,children}:{id:string;title:string;animate:boolean;children:ReactNode}) {
  const own=useRef<SwipeableMethods>(null);
  const pending=useAppSelector(s=>!!s.favorites.pending[id]);
  const dispatch=useAppDispatch();
  useEffect(()=>{const row=own.current;return()=>{if(opened===row)opened=null;row?.reset();};},[id]);
  return <Animated.View entering={animate?FadeIn.duration(140).reduceMotion(ReduceMotion.System):undefined} exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}>
    <Swipeable ref={own} overshootRight={false}
      onSwipeableWillOpen={()=>{if(opened!==own.current)opened?.close();opened=own.current;}}
      onSwipeableClose={()=>{if(opened===own.current)opened=null;}}
      renderRightActions={()=><Pressable accessibilityRole="button" accessibilityLabel={'Убрать из избранного: '+title} accessibilityState={{disabled:pending}} disabled={pending}
        style={{backgroundColor:'#b71c1c',padding:12,width:125,justifyContent:'center',borderRadius:10}}
        onPress={()=>{own.current?.close();void dispatch(toggleFavorite(id));}}><Text style={{color:'#fff'}}>Убрать из избранного</Text></Pressable>}>
      {children}
    </Swipeable>
  </Animated.View>;
}
