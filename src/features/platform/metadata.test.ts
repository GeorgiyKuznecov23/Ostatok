import { expect,it } from '@jest/globals';
import {parseMetadata,parseReminderPayload} from './metadata';
it('rejects broken and mismatched records and accepts zero coordinates',()=>{
  expect(()=>parseMetadata('{"version":1,"cardId":"2"}','1')).toThrow();
  expect(()=>parseMetadata('{"version":1,"cardId":"1","photo":{"name":"../file.jpg"}}','1')).toThrow();
  expect(parseMetadata('{"version":1,"cardId":"1","location":{"latitude":0,"longitude":0,"accuracy":null,"timestamp":1}}','1').location?.latitude).toBe(0);
});
it('validates notification payload before routing',()=>{
  expect(parseReminderPayload({kind:'card-reminder',cardId:'../about'})).toBeNull();
  expect(parseReminderPayload({kind:'card-reminder',cardId:123})).toBeNull();
  expect(parseReminderPayload({kind:'card-reminder',cardId:'demo:42'})).toEqual({id:'42',demo:true});
});
