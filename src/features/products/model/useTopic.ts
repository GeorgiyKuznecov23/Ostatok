import { skipToken } from '@reduxjs/toolkit/query';
import { useGetTopicQuery } from '../api/catalogApi';
import { isApiError, toApiError, type ApiError } from '../../../shared/api/errors';
import type { Topic } from './Topic';
export type TopicState = {status:'loading'}|{status:'success';topic:Topic}|{status:'not_found'}|{status:'error';error:ApiError};
export function useTopic(id:string|undefined) {
  const query=useGetTopicQuery(id??skipToken);
  const error=query.error ? (isApiError(query.error)?query.error:toApiError(query.error)) : null;
  const state:TopicState = query.currentData ? {status:'success',topic:query.currentData} : error ? error.status===404?{status:'not_found'}:{status:'error',error} : {status:'loading'};
  return {state,retry:()=>{if(id&&!query.isFetching)void query.refetch();}};
}
