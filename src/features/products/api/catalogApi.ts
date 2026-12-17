import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { apiManager } from '../../../api/apiManager';
import { toApiError, type ApiError } from '../../../shared/api/errors';
import type { Topic } from '../model/Topic';

export const catalogApi = createApi({
  reducerPath: 'catalogApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  endpoints: build => ({
    getTopics: build.query<Topic[], void>({
      async queryFn(_, { signal }) {
        try { return { data: await apiManager.products.list({ signal }) }; }
        catch (error) { return { error: toApiError(error) }; }
      },
    }),
    getTopic: build.query<Topic, string>({
      async queryFn(id, { signal }) {
        try { return { data: await apiManager.products.getById(id, { signal }) }; }
        catch (error) { return { error: toApiError(error) }; }
      },
    }),
  }),
});
export const { useGetTopicsQuery, useGetTopicQuery } = catalogApi;
