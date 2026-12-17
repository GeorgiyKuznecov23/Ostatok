/**
 * Корневой layout приложения: самый верхний уровень навигации.
 * Отсюда Expo Router начинает строить все экраны.
 *
 * @module
 */

import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, ThemeProvider, DarkTheme, DefaultTheme } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { FontReady, tokens } from '../shared/theme/theme';
import { SoundController } from '../features/settings/SoundSettings';
import { NotificationRouter } from '../features/platform/NotificationRouter';
import { Provider } from 'react-redux';
import { store } from '../state/store';
import { StatusBar } from 'expo-status-bar';

import { SelectionProvider } from '../features/products/model/selection';

/**
 * Корневой Stack — навигация «стопкой»: новый экран кладётся сверху, «Назад» снимает его.
 *
 * В стопке три экрана: группа вкладок `(tabs)` (каталог и «О приложении»),
 * карточка товара `topic/[id]` и экран неизвестного адреса `+not-found`.
 * Всё обёрнуто в `SelectionProvider`, чтобы отметки «в дозаказ» были общими для всех экранов.
 *
 * @returns Разметку навигации приложения.
 */
void SplashScreen.preventAutoHideAsync().catch(()=>undefined);
export default function RootLayout() {
  const [loaded,error]=useFonts({OstatokSans:require("../../assets/fonts/DejaVuSans.ttf")});
  const dark=useColorScheme()==="dark";
  const palette=dark?tokens.dark:tokens.light;
  const base=dark?DarkTheme:DefaultTheme;
  const theme={...base,colors:{...base.colors,background:palette.background,card:palette.surface,text:palette.text,border:palette.divider,primary:palette.accent}};
  useEffect(()=>{if(loaded||error)void SplashScreen.hideAsync().catch(()=>undefined);},[loaded,error]);
  if(!loaded&&!error)return null;
  return (
    <GestureHandlerRootView style={{flex:1}}><ThemeProvider value={theme}><FontReady loaded={loaded}><Provider store={store}><SelectionProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="topic/[id]" options={{ title: 'Карточка' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Не найдено' }} />
      </Stack>
      <NotificationRouter/>
      <SoundController/>
      <StatusBar style={dark?"light":"dark"} />
    </SelectionProvider></Provider></FontReady></ThemeProvider></GestureHandlerRootView>
  );
}
