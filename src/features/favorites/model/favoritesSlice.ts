import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
type Pending = { requestId: string; previous: boolean };
export type FavoritesState = {
  selected: Record<string, true | undefined>;
  pending: Record<string, Pending | undefined>;
  errors: Record<string, string | undefined>;
};
const initialState: FavoritesState = { selected: {}, pending: {}, errors: {} };
const slice = createSlice({
  name: 'favorites', initialState,
  reducers: {
    started(s, { payload: { id, next, requestId } }: PayloadAction<{id:string;next:boolean;requestId:string}>) {
      if (s.pending[id]) return;
      s.pending[id] = { requestId, previous: !!s.selected[id] };
      if (next) s.selected[id] = true; else delete s.selected[id];
      delete s.errors[id];
    },
    succeeded(s, { payload: { id, requestId } }: PayloadAction<{id:string;requestId:string}>) {
      if (s.pending[id]?.requestId === requestId) delete s.pending[id];
    },
    failed(s, { payload: { id, requestId, message } }: PayloadAction<{id:string;requestId:string;message:string}>) {
      const op = s.pending[id];
      if (!op || op.requestId !== requestId) return;
      if (op.previous) s.selected[id] = true; else delete s.selected[id];
      delete s.pending[id];
      s.errors[id] = message;
    },
  },
});
export const { started, succeeded, failed } = slice.actions;
export default slice.reducer;
