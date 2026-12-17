import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import { useGetTopicsQuery } from '../../products/api/catalogApi';
import { TopicCard } from '../../products/ui/TopicCard';
import { selectFavoriteRows, selectFavoriteCount } from '../model/selectors';
import { toggleFavorite } from '../model/favoriteCommand';
import { FavoriteButton } from './FavoriteButton';
export function FavoritesScreen() {
  const query = useGetTopicsQuery();
  const rows = useAppSelector(selectFavoriteRows);
  const count = useAppSelector(selectFavoriteCount);
  const pending = useAppSelector(s => s.favorites.pending);
  const errors = useAppSelector(s => s.favorites.errors);
  const dispatch = useAppDispatch();
  return <View style={{flex:1,padding:16,backgroundColor:'#f6f6f6',gap:10}}>
    <Text style={{fontWeight:'700',fontSize:18,color:'#222'}}>Избранное: {count}</Text>
    <Text>Учебный сервис: без сохранения. Только текущий сеанс.</Text>
    {Object.keys(pending).length > 0 && <Text accessibilityLiveRegion="polite">Ожидаем подтверждения: {Object.keys(pending).length}</Text>}
    {Object.entries(errors).map(([id,error]) => <View key={id}><Text accessibilityLiveRegion="polite">Товар {id}: {error}</Text><Pressable disabled={!!pending[id]} onPress={() => void dispatch(toggleFavorite(id))}><Text style={{color:'#1565c0'}}>Повторить изменение</Text></Pressable></View>)}
    <FlatList data={rows} keyExtractor={row=>row.key} renderItem={({item}) => item.topic ?
      <TopicCard topic={item.topic} demo={item.demo} onPress={()=>router.push({pathname:'/topic/[id]',params:item.demo?{id:item.id,demo:'1'}:{id:item.id}})}/> :
      <View style={{padding:12,backgroundColor:'#fff',marginBottom:8}}>
        <Text>Товар {item.id}: {query.isFetching?'Загрузка…':'Данные недоступны'}</Text>
        <Pressable disabled={query.isFetching} onPress={()=>void query.refetch()}><Text style={{color:'#1565c0'}}>Повторить загрузку</Text></Pressable>
        <Pressable onPress={()=>router.push({pathname:'/topic/[id]',params:{id:item.id}})}><Text style={{color:'#1565c0'}}>Открыть карточку</Text></Pressable>
        <FavoriteButton id={item.key} title={item.id}/>
      </View>}
      ListEmptyComponent={<View style={{padding:20,gap:12}}><Text>{Object.keys(pending).length?'Завершается операция…':'Избранное пусто'}</Text><Pressable onPress={()=>router.navigate('/')}><Text style={{color:'#1565c0'}}>В каталог</Text></Pressable></View>}
    />
  </View>;
}
