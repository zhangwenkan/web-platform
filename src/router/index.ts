﻿import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
   {
      path: '/',
      name: 'Home',
      component: () => import('@/views/home/index.vue'),
   },
];

//导入生成的路由数据
const router = createRouter({
   history: createWebHashHistory(),
   routes,
});

router.beforeEach(async (_to, _from, next) => {
   next();
});

router.afterEach(() => {
   // 路由切换完成后的操作
});

export default router;
