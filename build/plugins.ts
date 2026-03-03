import { fileURLToPath } from 'url';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import Icons from 'unplugin-icons/vite';
import { IconsResolver } from 'unplugin-icons/resolvers';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import ElementPlus from 'unplugin-element-plus/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';

export function getPluginsList(mode: string): Array<any> {
   return [
      // 编译Vue模板文件
      vue(),
      // 编译jsx文件
      vueJsx(),
      // 开启ElementPlus自动引入CSS
      ElementPlus({}),
      // 自动引入组件及ICON
      AutoImport({
         resolvers: [IconsResolver(), ElementPlusResolver()],
         dts: fileURLToPath(
            new URL('../types/auto-imports.d.ts', import.meta.url)
         ),
      }),
      // 自动注册组件
      Components({
         resolvers: [IconsResolver(), ElementPlusResolver()],
         dts: fileURLToPath(
            new URL('../types/components.d.ts', import.meta.url)
         ),
      }),
      // 自动安装图标
      Icons({
         autoInstall: true,
      }),
   ];
}
