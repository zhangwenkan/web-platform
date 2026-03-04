/**
 * Axios 请求封装
 *
 * 功能说明：
 * 1. 请求拦截器：添加 Token、显示 Loading
 * 2. 响应拦截器：处理错误状态码、Token 过期自动刷新
 * 3. 封装常用请求方法：GET、POST、PUT、DELETE
 *
 * Token 策略：
 * - access_token: 存储在内存中（Pinia state），每次请求通过 Authorization header 发送
 * - refresh_token: 存储在 HttpOnly Cookie 中，自动随请求发送
 *
 * @description 基于 Axios 的 HTTP 请求封装
 */
import { ResultEnum } from '@/enums/httpEnum';
import { useUserStore } from '@/store/modules/user';
import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { showFullScreenLoading, tryHideFullScreenLoading } from './config/serviceLoading';
import { checkStatus } from './helper/checkStatus';
import type { ResultData } from './interface';

const TOKEN_NAME = 'Authorization';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
	silent?: boolean;
}

interface CustomInternalAxiosRequestConfig extends InternalAxiosRequestConfig {
	silent?: boolean;
}

const config: AxiosRequestConfig = {
	timeout: ResultEnum.TIMEOUT as number,
	withCredentials: true,
};

class RequestHttp {
	service: AxiosInstance;
	refreshTokenPromise: Promise<string> | null = null;

	public constructor(config: AxiosRequestConfig) {
		this.service = axios.create(config);

		/**
		 * 请求拦截器
		 */
		this.service.interceptors.request.use(
			(config: CustomInternalAxiosRequestConfig) => {
				config.headers!.noLoading || showFullScreenLoading();

				const userStore = useUserStore();
				if (config.headers && userStore.accessToken) {
					config.headers[TOKEN_NAME] = userStore.accessToken;
				}
				return config;
			},
			(error: AxiosError) => {
				return Promise.reject(error);
			}
		);

		/**
		 * 响应拦截器
		 */
		this.service.interceptors.response.use(
			(response: AxiosResponse) => {
				const { data } = response;
				const config = response.config as CustomInternalAxiosRequestConfig;

				tryHideFullScreenLoading();

				// Token 过期，尝试刷新
				if (data.code == ResultEnum.OVERDUE) {
					return this.handleTokenExpired(response);
				}

				// 全局错误信息拦截（静默请求不弹出错误）
				if (data.code && data.code !== ResultEnum.SUCCESS && !config.silent) {
					ElMessage.error(data.message);
					return Promise.reject(data);
				}

				return data;
			},
			async (error: AxiosError) => {
				const { response } = error;
				const config = error.config as CustomInternalAxiosRequestConfig;

				tryHideFullScreenLoading();

				// 静默请求不弹出错误
				if (config?.silent) {
					return Promise.reject(error);
				}

				if (error.message.includes('timeout')) {
					ElMessage.error('请求超时！请您稍后重试');
				}

				if (response) {
					checkStatus(response.status);
				}

				if (!window.navigator.onLine) {
					ElMessage.error('网络连接失败，请检查网络');
				}

				return Promise.reject(error);
			}
		);
	}

	/**
	 * 处理 Token 过期
	 * 自动刷新 Token 并重试请求
	 */
	private async handleTokenExpired(response: AxiosResponse) {
		const config = response.config as CustomInternalAxiosRequestConfig & { _retry?: boolean };

		// 避免重复刷新
		if (config._retry) {
			this.redirectToLogin();
			return Promise.reject(response.data);
		}

		config._retry = true;

		try {
			// 确保只有一个刷新请求在进行
			if (!this.refreshTokenPromise) {
				this.refreshTokenPromise = this.refreshToken();
			}

			const newToken = await this.refreshTokenPromise;
			this.refreshTokenPromise = null;

			// 更新 header 并重试请求
			if (config.headers) {
				config.headers[TOKEN_NAME] = newToken;
			}

			return this.service.request(config);
		} catch (error) {
			this.refreshTokenPromise = null;
			this.redirectToLogin();
			return Promise.reject(error);
		}
	}

	/**
	 * 刷新 Token
	 */
	private async refreshToken(): Promise<string> {
		const userStore = useUserStore();

		const res = (await this.service.post<{ accessToken: string; expiresIn: number }>('/api/auth/refresh', {}, {
			silent: true,
			headers: { noLoading: true },
		} as CustomAxiosRequestConfig)) as any;

		if (res.code === 200) {
			userStore.setAccessToken(res.data.accessToken);
			return res.data.accessToken;
		}

		throw new Error('Token refresh failed');
	}

	/**
	 * 跳转登录页
	 */
	private redirectToLogin() {
		const userStore = useUserStore();
		userStore.clearAuth();

		// 保存当前路径，登录后重定向
		const currentPath = window.location.hash.replace('#', '');
		const redirect = currentPath !== '/login' ? `?redirect=${encodeURIComponent(currentPath)}` : '';

		window.location.href = `/#/login${redirect}`;
	}

	/**
	 * GET 请求
	 */
	get<T>(url: string, params?: object, _object: CustomAxiosRequestConfig = {}): Promise<ResultData<T>> {
		return this.service.get(url, { params, ..._object });
	}

	/**
	 * POST 请求
	 */
	post<T>(url: string, params?: object, _object: CustomAxiosRequestConfig = {}): Promise<ResultData<T>> {
		return this.service.post(url, params, _object);
	}

	/**
	 * PUT 请求
	 */
	put<T>(url: string, params?: object, _object: CustomAxiosRequestConfig = {}): Promise<ResultData<T>> {
		return this.service.put(url, params, _object);
	}

	/**
	 * DELETE 请求
	 */
	delete<T>(url: string, params?: any, _object: CustomAxiosRequestConfig = {}): Promise<ResultData<T>> {
		return this.service.delete(url, { params, data: params, ..._object });
	}
}

export default new RequestHttp(config);
