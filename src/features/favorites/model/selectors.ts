import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../../state/store';
import { catalogApi } from '../../products/api/catalogApi';
import { topics as demoTopics } from '../../products/data/fixtures';
export const favoriteKey = (id:string, demo = false) => demo ? 'demo:' + id : id;
export const selectFavoriteIds = createSelector(
  [(s:RootState) => s.favorites.selected], selected => Object.keys(selected).filter(id => selected[id]));
export const selectFavoriteCount = createSelector([selectFavoriteIds], ids => ids.length);
export const selectIsFavorite = (s:RootState,id:string) => s.favorites.selected[id] === true;
export const selectFavoriteRows = createSelector(
  [selectFavoriteIds, catalogApi.endpoints.getTopics.select()], (ids, result) => ids.map(key => {
    const demo = key.startsWith('demo:');
    const id = demo ? key.slice(5) : key;
    return { key, id, demo, topic: (demo ? demoTopics : result.data)?.find(t => t.id === id) };
  }));
