import { expect,it } from '@jest/globals';
import { createStore } from '../../state/store';
import { favoriteDemoService } from '../favorites/api/favoriteDemoService';
import { toggleFavorite } from '../favorites/model/favoriteCommand';
import { canPlay,subscribeAdded } from './feedbackEvents';
it('fires feedback only on confirmed add, not rollback or removal',async()=>{
  const store=createStore();const calls:string[]=[];const off=subscribeAdded(id=>calls.push(id));
  favoriteDemoService.failNext('1');
  const pending=store.dispatch(toggleFavorite('1'));expect(calls).toHaveLength(0);await pending;expect(calls).toHaveLength(0);
  await store.dispatch(toggleFavorite('1'));expect(calls).toHaveLength(1);
  await store.dispatch(toggleFavorite('1'));expect(calls).toHaveLength(1);off();
  expect(canPlay(false,true,0,1000)).toBe(false);expect(canPlay(true,false,0,1000)).toBe(false);expect(canPlay(true,true,900,1000)).toBe(false);expect(canPlay(true,true,0,1000)).toBe(true);
});
