import Animated, { useSharedValue, useAnimatedStyle, withTiming, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from '../../../shared/theme/theme';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import { favoriteDemoService } from '../api/favoriteDemoService';
import { toggleFavorite } from '../model/favoriteCommand';
import { selectIsFavorite } from '../model/selectors';
export function FavoriteButton({ id, title }: { id:string; title:string }) {
  const selected = useAppSelector(s => selectIsFavorite(s,id));
  const pending = useAppSelector(s => !!s.favorites.pending[id]);
  const error = useAppSelector(s => s.favorites.errors[id]);
  const dispatch = useAppDispatch();
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(()=>{scale.value=withTiming(selected&&!reduced?1.06:1,{duration:160,reduceMotion:ReduceMotion.System});},[selected,reduced,scale]);
  const motion=useAnimatedStyle(()=>({transform:[{scale:scale.value}]}));
  const [armed,setArmed] = useState(false);
  return <View style={{gap:5, marginTop:8}}>
    <Pressable accessibilityRole="button" accessibilityLabel={(selected ? 'Убрать из избранного: ' : 'Добавить в избранное: ') + title}
      accessibilityState={{disabled:pending,selected}} disabled={pending}
      onPress={() => {setArmed(false); void dispatch(toggleFavorite(id));}}
      style={{padding:8,borderRadius:8,borderWidth:1,borderColor:'#1565c0',backgroundColor:selected?'#1565c0':'transparent',opacity:pending?0.65:1}}>
      <Animated.View style={motion}><Text style={{color:selected?'#fff':'#1565c0',fontWeight:'600'}}>{pending?'Подтверждение…':selected?'★ Убрать из избранного':'☆ В избранное'}</Text></Animated.View>
    </Pressable>
    {__DEV__ && <Pressable disabled={pending} accessibilityRole="button" onPress={() => {favoriteDemoService.failNext(id);setArmed(true);}}>
      <Text style={{color:'#1565c0'}}>{armed?'Отказ включён':'Ошибка следующего изменения'}</Text>
    </Pressable>}
    {!!error && <Text accessibilityLiveRegion="polite" style={{color:'#be3434'}}>{error}</Text>}
  </View>;
}
