import { describe, expect, it } from '@jest/globals';
import { createStore } from '../../../state/store';
import { favoriteDemoService } from '../api/favoriteDemoService';
import { toggleFavorite } from './favoriteCommand';
import { selectFavoriteCount } from './selectors';
describe('optimistic favorites', () => {
  it('rolls back only failed A, keeps B and allows retry', async () => {
    const store=createStore();
    favoriteDemoService.failNext('1');
    const a=store.dispatch(toggleFavorite('1'));
    const b=store.dispatch(toggleFavorite('2'));
    expect(selectFavoriteCount(store.getState())).toBe(2);
    await store.dispatch(toggleFavorite('1'));
    await Promise.all([a,b]);
    expect(store.getState().favorites.selected).toEqual({'2':true});
    await store.dispatch(toggleFavorite('1'));
    expect(selectFavoriteCount(store.getState())).toBe(2);
    favoriteDemoService.failNext('2');
    const remove=store.dispatch(toggleFavorite('2'));
    expect(selectFavoriteCount(store.getState())).toBe(1);
    await remove;
    expect(selectFavoriteCount(store.getState())).toBe(2);
    expect(store.getState().favorites.pending).toEqual({});
    expect(selectFavoriteCount(createStore().getState())).toBe(0);
  });
});
