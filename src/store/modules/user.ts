/**
 * 用户状态管理
 *
 * @description 管理用户登录状态、Token、用户信息
 *
 * Token 存储策略：
 * - access_token: 仅存储在内存中（Pinia state），不持久化，提高安全性
 * - refresh_token: 由后端通过 HttpOnly Cookie 返回，前端无需存储
 * - has_refresh_token: 存储在 localStorage 中，标记用户是否曾经登录过
 */
import { defineStore } from 'pinia';
import http from '@/api';
import { getLocal, removeLocal, setLocal } from '@/utils/storage';

interface UserInfo {
	id: number;
	username: string;
	name: string;
	avatar: string;
	roles: string[];
}

interface LoginParams {
	username: string;
	password: string;
}

interface LoginResult {
	accessToken: string;
	expiresIn: number;
}

interface UserState {
	accessToken: string;
	userInfo: UserInfo | null;
}

const HAS_REFRESH_TOKEN_KEY = 'has_refresh_token';

export const useUserStore = defineStore('user', {
	state: (): UserState => ({
		accessToken: '',
		userInfo: null,
	}),

	getters: {
		isLoggedIn: (state) => !!state.accessToken,
		username: (state) => state.userInfo?.username || '',
		roles: (state) => state.userInfo?.roles || [],
		/**
		 * 是否曾经登录过（可能有有效的 refresh_token）
		 */
		hasRefreshToken: () => getLocal<boolean>(HAS_REFRESH_TOKEN_KEY) === true,
	},

	actions: {
		/**
		 * 设置 Access Token
		 */
		setAccessToken(token: string) {
			this.accessToken = token;
			// 标记用户已登录过
			setLocal(HAS_REFRESH_TOKEN_KEY, true);
		},

		/**
		 * 登录
		 * refresh_token 由后端通过 HttpOnly Cookie 返回，前端无需处理
		 */
		async login(params: LoginParams) {
			const res = await http.post<LoginResult>('/api/auth/login', params, {
				headers: { noLoading: true },
			});

			if (res.code === 200) {
				this.accessToken = res.data.accessToken;
				// 标记用户已登录过
				setLocal(HAS_REFRESH_TOKEN_KEY, true);
			}

			return res;
		},

		/**
		 * 获取用户信息
		 */
		async getUserInfo() {
			const res = await http.get<UserInfo>('/api/auth/userinfo');

			if (res.code === 200) {
				this.userInfo = res.data;
			}

			return res;
		},

		/**
		 * 刷新 Token（静默模式，不弹出错误提示）
		 * refresh_token 通过 Cookie 自动发送，无需手动传递
		 */
		async refreshTokenAction() {
			const res = await http.post<{ accessToken: string; expiresIn: number }>(
				'/api/auth/refresh',
				{},
				{ silent: true, headers: { noLoading: true } }
			);

			if (res.code === 200) {
				this.accessToken = res.data.accessToken;
			}

			return res;
		},

		/**
		 * 退出登录
		 */
		async logout() {
			try {
				await http.post('/api/auth/logout', {}, { silent: true });
			} catch (e) {
				// ignore
			}

			this.accessToken = '';
			this.userInfo = null;
			// 清除登录标记
			removeLocal(HAS_REFRESH_TOKEN_KEY);
		},

		/**
		 * 清除登录状态
		 */
		clearAuth() {
			this.accessToken = '';
			this.userInfo = null;
			// 清除登录标记
			removeLocal(HAS_REFRESH_TOKEN_KEY);
		},
	},
});
