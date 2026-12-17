import { configureStore } from '@reduxjs/toolkit';
import { catalogApi } from '../features/products/api/catalogApi';
import favorites from '../features/favorites/model/favoritesSlice';
export const createStore = () => configureStore({
  reducer: { favorites, [catalogApi.reducerPath]: catalogApi.reducer },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(catalogApi.middleware),
});
export const store = createStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
