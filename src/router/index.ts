/**
 * 路由配置
 *
 * @description 路由定义和权限守卫
 */
import { createRouter, createWebHashHistory, type RouteLocationNormalized } from 'vue-router';
import { useUserStore } from '@/store/modules/user';

const routes = [
	{
		path: '/login',
		name: 'Login',
		component: () => import('@/views/login/index.vue'),
		meta: {
			title: '登录',
			requiresAuth: false,
		},
	},
	{
		path: '/',
		name: 'Home',
		component: () => import('@/views/home/index.vue'),
		meta: {
			title: '首页',
			requiresAuth: true,
		},
	},
	{
		path: '/:pathMatch(.*)*',
		name: 'NotFound',
		component: () => import('@/views/error/404.vue'),
		meta: {
			title: '页面不存在',
			requiresAuth: false,
		},
	},
];

const router = createRouter({
	history: createWebHashHistory(),
	routes,
});

// 防止重复跳转登录页
let isRedirecting = false;

/**
 * 路由守卫
 */
router.beforeEach(async (to: RouteLocationNormalized, _from, next) => {
	document.title = (to.meta.title as string) || 'Web Platform';

	const userStore = useUserStore();

	// 如果没有 access_token，但曾经登录过（可能有有效的 refresh_token），尝试刷新
	if (!userStore.accessToken && userStore.hasRefreshToken && to.meta.requiresAuth && !isRedirecting) {
		try {
			const res = await userStore.refreshTokenAction();
			if (res.code === 200) {
				await userStore.getUserInfo();
			}
		} catch (e) {
			// refresh_token 也失效，需要重新登录
		}
	}

	const isLoggedIn = userStore.isLoggedIn;

	// 需要登录但未登录
	if (to.meta.requiresAuth && !isLoggedIn) {
		if (!isRedirecting) {
			isRedirecting = true;
			return next({
				path: '/login',
				query: { redirect: to.fullPath },
			});
		}
		return;
	}

	// 已登录访问登录页，重定向到首页
	if ((to.path === '/login' || to.name === 'Login') && isLoggedIn) {
		return next({ path: '/' });
	}

	// 重置跳转标记
	isRedirecting = false;
	next();
});

router.afterEach(() => {
	// 重置跳转标记
	isRedirecting = false;
});

export default router;
