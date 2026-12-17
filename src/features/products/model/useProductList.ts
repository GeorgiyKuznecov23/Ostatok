import { useState } from 'react';
import { useGetTopicsQuery } from '../api/catalogApi';
import { topics as demoTopics } from '../data/fixtures';
import { isApiError, toApiError } from '../../../shared/api/errors';
export type ListStatus = 'loading' | 'success' | 'error';
export type DataSource = 'network' | 'demo';
export function useProductList() {
  const [source,setSource] = useState<DataSource>('network');
  const query = useGetTopicsQuery();
  const reload = () => {setSource('network'); if (!query.isFetching) void query.refetch();};
  const showDemo = () => setSource('demo');
  const error = query.error ? (isApiError(query.error) ? query.error : toApiError(query.error)) : null;
  const status:ListStatus = source==='demo'||query.data?'success':query.isError?'error':'loading';
  return {source, topics:source==='demo'?demoTopics:query.data??[],status,error,reload,showDemo,isFetching:query.isFetching};
}
