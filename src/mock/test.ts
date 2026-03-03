/**
 * Mock 数据示例文件
 *
 * 功能说明：
 * - 使用 vite-plugin-fake-server 提供 Mock 数据接口
 * - 开发环境下自动生效，无需启动额外服务
 * - 生产环境可通过 VITE_BUILD_MOCK 控制是否启用
 *
 * 使用方式：
 * 1. 在 src/mock 目录下创建 .ts 文件
 * 2. 使用 defineFakeRoute 定义路由
 * 3. 返回的数据格式建议与后端 API 保持一致
 *
 * @see https://github.com/condorheroblog/vite-plugin-fake-server
 */
import { defineFakeRoute } from 'vite-plugin-fake-server/client';

export default defineFakeRoute([
	{
		// 接口地址
		url: '/mock/api/test',
		// 请求方法
		method: 'get',
		// 响应处理函数
		response: () => {
			return {
				code: 200,
				message: 'success',
				data: {
					name: 'web-platform',
					version: '1.0.0',
				},
			};
		},
	},
]);
