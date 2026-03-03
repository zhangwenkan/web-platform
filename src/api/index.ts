/**
 * Axios 请求封装
 *
 * 功能说明：
 * 1. 请求拦截器：添加 Token、显示 Loading
 * 2. 响应拦截器：处理错误状态码、登录失效
 * 3. 封装常用请求方法：GET、POST、PUT、DELETE
 *
 * @description 基于 Axios 的 HTTP 请求封装
 */
import { ResultEnum } from '@/enums/httpEnum';
import { getLocal } from '@/utils/storage';
import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { showFullScreenLoading, tryHideFullScreenLoading } from './config/serviceLoading';
import { checkStatus } from './helper/checkStatus';
import type { ResultData } from './interface';

const TOKEN_NAME = 'Authorization';

const config: AxiosRequestConfig = {
	timeout: ResultEnum.TIMEOUT as number,
};

class RequestHttp {
	service: AxiosInstance;

	public constructor(config: AxiosRequestConfig) {
		this.service = axios.create(config);

		/**
		 * 请求拦截器
		 * 客户端发送请求 -> [请求拦截器] -> 服务器
		 */
		this.service.interceptors.request.use(
			(config: any) => {
				// 如果当前请求不需要显示 loading，通过 headers: { noLoading: true } 控制
				config.headers!.noLoading || showFullScreenLoading();

				const token = getLocal<string>('token');
				if (config.headers && token) {
					config.headers[TOKEN_NAME] = token;
				}
				return config;
			},
			(error: AxiosError) => {
				return Promise.reject(error);
			}
		);

		/**
		 * 响应拦截器
		 * 服务器返回信息 -> [拦截统一处理] -> 客户端 JS 获取到信息
		 */
		this.service.interceptors.response.use(
			(response: AxiosResponse) => {
				const { data } = response;

				tryHideFullScreenLoading();

				// 登录失效（根据后端返回的 code 判断）
				if (data.code == ResultEnum.OVERDUE) {
					ElMessage.error('登录失效，请重新登录');
					// TODO: 跳转登录页
					return Promise.reject(data);
				}

				// 全局错误信息拦截
				if (data.code && data.code !== ResultEnum.SUCCESS) {
					ElMessage.error(data.message);
					return Promise.reject(data);
				}

				// 成功请求
				return data;
			},
			async (error: AxiosError) => {
				const { response } = error;

				tryHideFullScreenLoading();

				// 请求超时单独判断
				if (error.message.includes('timeout')) {
					ElMessage.error('请求超时！请您稍后重试');
				}

				// 根据响应的错误状态码，做不同的处理
				if (response) {
					checkStatus(response.status);
				}

				// 服务器结果都没有返回（可能服务器错误或客户端断网）
				if (!window.navigator.onLine) {
					ElMessage.error('网络连接失败，请检查网络');
				}

				return Promise.reject(error);
			}
		);
	}

	/**
	 * GET 请求
	 */
	get<T>(url: string, params?: object, _object = {}): Promise<ResultData<T>> {
		return this.service.get(url, { params, ..._object });
	}

	/**
	 * POST 请求
	 */
	post<T>(url: string, params?: object, _object = {}): Promise<ResultData<T>> {
		return this.service.post(url, params, _object);
	}

	/**
	 * PUT 请求
	 */
	put<T>(url: string, params?: object, _object = {}): Promise<ResultData<T>> {
		return this.service.put(url, params, _object);
	}

	/**
	 * DELETE 请求
	 */
	delete<T>(url: string, params?: any, _object = {}): Promise<ResultData<T>> {
		return this.service.delete(url, { params, data: params, ..._object });
	}
}

export default new RequestHttp(config);
