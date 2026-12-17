import { nanoid } from '@reduxjs/toolkit';
import type { AppDispatch, RootState } from '../../../state/store';
import { favoriteDemoService } from '../api/favoriteDemoService';
import { started, succeeded, failed } from './favoritesSlice';
export const toggleFavorite = (id: string) => async (dispatch: AppDispatch, getState: () => RootState) => {
  const state = getState().favorites;
  if (state.pending[id]) return;
  const next = !state.selected[id];
  const requestId = nanoid();
  dispatch(started({ id, next, requestId }));
  try {
    await favoriteDemoService.set(id, next);
    dispatch(succeeded({ id, requestId }));
  } catch {
    dispatch(failed({ id, requestId, message: 'Изменение не подтверждено. Повторите попытку.' }));
  }
};
