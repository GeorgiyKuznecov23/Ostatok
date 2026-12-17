import { createContext, useContext, type ReactNode } from 'react';
import { Text as RNText, View as RNView, Pressable as RNPressable, ScrollView as RNScrollView, TextInput as RNTextInput, StyleSheet, useColorScheme, type TextProps, type ViewProps, type PressableProps, type ScrollViewProps, type TextInputProps, type ViewStyle, type TextStyle, type StyleProp } from 'react-native';
export const tokens = {
  light:{background:'#f6f6f6',surface:'#fff',text:'#222',muted:'#666',accent:'#1565c0',error:'#be3434',divider:'#e3e3e3'},
  dark:{background:'#101721',surface:'#1e2938',text:'#f1f5f9',muted:'#bdc9d8',accent:'#8fc5ff',error:'#ff9d9d',divider:'#405166'},
  space:16,radius:12,font:14,
};
const FontContext=createContext(false);
export function FontReady({loaded,children}:{loaded:boolean;children:ReactNode}){return <FontContext.Provider value={loaded}>{children}</FontContext.Provider>;}
export function usePalette(){return useColorScheme()==='dark'?tokens.dark:tokens.light;}
const darkColorMap:Record<string,string>={'#f6f6f6':tokens.dark.background,'#fff':tokens.dark.surface,'#f2f2f2':'#29384a','#f1f6fd':'#203951','#fff3e0':'#46301b','#e3e3e3':tokens.dark.divider,'#e9e9e9':tokens.dark.divider,'#d0d0d0':tokens.dark.divider,'#222':tokens.dark.text,'#444':tokens.dark.text,'#555':tokens.dark.muted,'#777':tokens.dark.muted,'#999':tokens.dark.muted,'#aaa':tokens.dark.muted,'#e65100':'#ffb56e','#be3434':tokens.dark.error};
function mapStyle<T extends ViewStyle|TextStyle>(style:StyleProp<T>,dark:boolean):T {
  const resolved={...StyleSheet.flatten(style)} as T & Record<string,unknown>;
  if(dark)for(const k of ['backgroundColor','borderColor','borderTopColor','borderBottomColor','color']){
    const v=resolved[k];
    if(typeof v==='string'){
      const replacement=k==='color'&&v==='#fff'?'#fff':k==='color'&&v==='#1565c0'?tokens.dark.accent:darkColorMap[v];
      if(replacement)Object.assign(resolved,{[k]:replacement});
    }
  }
  return resolved;
}
export function Text({style,...props}:TextProps){const dark=useColorScheme()==='dark';const font=useContext(FontContext);return <RNText {...props} style={[{color:dark?tokens.dark.text:tokens.light.text,fontFamily:font?'OstatokSans':undefined},mapStyle(style,dark)]}/>;}
export function View({style,...props}:ViewProps){const dark=useColorScheme()==='dark';return <RNView {...props} style={mapStyle(style,dark)}/>;}
export function Pressable({style,...props}:PressableProps){const dark=useColorScheme()==='dark';return <RNPressable {...props} style={state=>mapStyle(typeof style==='function'?style(state):style,dark)}/>;}
export function ScrollView({style,contentContainerStyle,...props}:ScrollViewProps){const dark=useColorScheme()==='dark';return <RNScrollView {...props} style={mapStyle(style,dark)} contentContainerStyle={mapStyle(contentContainerStyle,dark)}/>;}
export function TextInput({style,placeholderTextColor,...props}:TextInputProps){const dark=useColorScheme()==='dark';return <RNTextInput {...props} placeholderTextColor={dark?tokens.dark.muted:placeholderTextColor} style={mapStyle(style,dark)}/>;}
