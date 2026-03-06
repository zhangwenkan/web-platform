/**
 * Mock 用户接口
 *
 * @description 模拟登录、刷新 Token、获取用户信息接口
 *
 * Token 策略：
 * - access_token: 通过响应体返回，前端存储在内存中，2小时过期
 * - refresh_token: 通过 HttpOnly Cookie 返回，7天过期
 * - refresh 接口只更新 access_token，不更新 refresh_token（减少 token 变化频率）
 */
import type { IncomingMessage, ServerResponse } from 'http';
import { defineFakeRoute } from 'vite-plugin-fake-server/client';

// 模拟用户数据
const users = [
	{
		id: 1,
		username: 'admin',
		password: '123456',
		name: '管理员',
		avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
		roles: ['admin'],
	},
	{
		id: 2,
		username: 'user',
		password: '123456',
		name: '普通用户',
		avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
		roles: ['user'],
	},
];

// 生成随机 Token
const generateToken = () => {
	return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

// Token 存储用于验证(模拟后端存储，真实情况后端会存储到redis或数据库中)
const accessTokenStore = new Map<string, { userId: number; expires: number }>();
const refreshTokenStore = new Map<string, { userId: number; expires: number }>();

// Cookie 解析
const parseCookies = (cookieHeader: string) => {
	const cookies: Record<string, string> = {};
	if (!cookieHeader) return cookies;

	cookieHeader.split(';').forEach((cookie) => {
		const [name, value] = cookie.trim().split('=');
		if (name && value) {
			cookies[name] = decodeURIComponent(value);
		}
	});

	return cookies;
};

export default defineFakeRoute([
	// 登录接口
	{
		url: '/api/auth/login',
		method: 'post',
		response: (request: any, _req: IncomingMessage, res: ServerResponse) => {
			const { username, password } = request.body;

			const user = users.find((u) => u.username === username && u.password === password);

			if (!user) {
				return {
					code: 401,
					message: '用户名或密码错误',
					data: null,
				};
			}

			// 生成双 Token
			const accessToken = generateToken();
			const refreshToken = generateToken();

			// 存储 Token（Access Token 2小时过期，Refresh Token 7天过期）
			const now = Date.now();
			accessTokenStore.set(accessToken, { userId: user.id, expires: now + 2 * 60 * 60 * 1000 });
			refreshTokenStore.set(refreshToken, { userId: user.id, expires: now + 7 * 24 * 60 * 60 * 1000 });

			// 通过 HttpOnly Cookie 返回 refresh_token
			res.setHeader(
				'Set-Cookie',
				`refresh_token=${refreshToken}; Max-Age=${7 * 24 * 60 * 60}; Path=/; HttpOnly; SameSite=Strict`
			);

			return {
				code: 200,
				message: '登录成功',
				data: {
					accessToken,
					expiresIn: 2 * 60 * 60,
				},
			};
		},
	},

	// 刷新 Token 接口
	{
		url: '/api/auth/refresh',
		method: 'post',
		response: (_request: any, req: IncomingMessage, _res: ServerResponse) => {
			const cookieHeader = req.headers.cookie || '';
			const cookies = parseCookies(cookieHeader);
			const refreshToken = cookies.refresh_token;

			if (!refreshToken) {
				return {
					code: 401,
					message: '无效的 Refresh Token',
					data: null,
				};
			}

			const stored = refreshTokenStore.get(refreshToken);

			if (!stored) {
				return {
					code: 401,
					message: '无效的 Refresh Token',
					data: null,
				};
			}

			if (Date.now() > stored.expires) {
				refreshTokenStore.delete(refreshToken);
				return {
					code: 401,
					message: 'Refresh Token 已过期，请重新登录',
					data: null,
				};
			}

			// 只生成新的 Access Token，不更新 Refresh Token
			// 这样可以减少 Token 变化频率，降低后端压力
			const newAccessToken = generateToken();
			const now = Date.now();
			accessTokenStore.set(newAccessToken, { userId: stored.userId, expires: now + 2 * 60 * 60 * 1000 });

			// 不设置新的 Cookie，保持原有的 refresh_token 不变
			// refresh_token 只在登录时生成，在过期前一直有效

			return {
				code: 200,
				message: '刷新成功',
				data: {
					accessToken: newAccessToken,
					expiresIn: 2 * 60 * 60,
				},
			};
		},
	},

	// 获取用户信息接口
	{
		url: '/api/auth/userinfo',
		method: 'get',
		response: (request: any) => {
			const authorization = request.headers.authorization || request.headers.Authorization;

			if (!authorization) {
				return {
					code: 401,
					message: '未登录',
					data: null,
				};
			}

			const accessToken = authorization.replace('Bearer ', '');
			const stored = accessTokenStore.get(accessToken);

			if (!stored) {
				return {
					code: 401,
					message: '无效的 Access Token',
					data: null,
				};
			}

			if (Date.now() > stored.expires) {
				accessTokenStore.delete(accessToken);
				return {
					code: 104,
					message: 'Access Token 已过期',
					data: null,
				};
			}

			const user = users.find((u) => u.id === stored.userId);

			if (!user) {
				return {
					code: 404,
					message: '用户不存在',
					data: null,
				};
			}

			return {
				code: 200,
				message: '获取成功',
				data: {
					id: user.id,
					username: user.username,
					name: user.name,
					avatar: user.avatar,
					roles: user.roles,
				},
			};
		},
	},

	// 退出登录接口
	{
		url: '/api/auth/logout',
		method: 'post',
		response: (_request: any, req: IncomingMessage, res: ServerResponse) => {
			// 清除 refresh_token Cookie
			res.setHeader('Set-Cookie', 'refresh_token=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict');

			// 从存储中删除 refresh_token
			const cookieHeader = req.headers.cookie || '';
			const cookies = parseCookies(cookieHeader);
			if (cookies.refresh_token) {
				refreshTokenStore.delete(cookies.refresh_token);
			}

			return {
				code: 200,
				message: '退出成功',
				data: null,
			};
		},
	},
]);
