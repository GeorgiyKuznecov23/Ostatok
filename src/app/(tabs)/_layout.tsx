/**
 * Нижние вкладки приложения: «Каталог» и «О приложении».
 * Скобки в имени папки `(tabs)` значат группу: в адрес она не попадает.
 *
 * @module
 */

import { usePalette } from '../../shared/theme/theme';
import { useAppSelector } from '../../state/hooks';
import { selectFavoriteCount } from '../../features/favorites/model/selectors';
import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';

/**
 * Иконка вкладки. Вместо картинки обычный символ, цвет меняется у активной вкладки.
 *
 * @param props - `symbol` — какой символ нарисовать, `color` — цвет, который передаёт навигатор вкладок.
 * @returns Текст с символом.
 */
function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={{ fontSize: 18, color }}>{symbol}</Text>;
}

/**
 * Навигатор вкладок. Вкладка `index` — каталог (адрес `/`), вкладка `about` — «О приложении» (адрес `/about`).
 *
 * @returns Нижнюю панель вкладок.
 */
export default function TabsLayout() {
  const palette=usePalette();
  const count = useAppSelector(selectFavoriteCount);
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: palette.accent }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Остаток',
          tabBarLabel: 'Каталог',
          tabBarIcon: ({ color }) => <TabIcon symbol="☰" color={color} />,
        }}
      />
      <Tabs.Screen name="favorites" options={{title:"Избранное",tabBarBadge:count || undefined,tabBarIcon:({color})=><TabIcon symbol="★" color={color}/>}} />
      <Tabs.Screen
        name="about"
        options={{
          title: 'О приложении',
          tabBarIcon: ({ color }) => <TabIcon symbol="ℹ" color={color} />,
        }}
      />
    </Tabs>
  );
}
