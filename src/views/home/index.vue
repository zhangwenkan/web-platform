/**
 * 首页
 *
 * @description 登录后的主页，显示用户信息，包含会话超时处理
 */
<template>
	<div class="home-container">
		<div class="home-header">
			<h1>Web Platform</h1>
			<div class="user-info">
				<el-avatar :size="40" :src="userStore.userInfo?.avatar" />
				<span class="username">{{ userStore.userInfo?.name }}</span>
				<el-button type="danger" size="small" @click="handleLogout">退出登录</el-button>
			</div>
		</div>

		<div class="home-content">
			<el-card class="welcome-card">
				<template #header>
					<span>欢迎回来</span>
				</template>
				<div class="user-detail">
					<p><strong>用户名：</strong>{{ userStore.userInfo?.username }}</p>
					<p><strong>姓名：</strong>{{ userStore.userInfo?.name }}</p>
					<p>
						<strong>角色：</strong>
						<el-tag v-for="role in userStore.userInfo?.roles" :key="role" type="success" style="margin-right: 8px">
							{{ role }}
						</el-tag>
					</p>
				</div>
			</el-card>

			<el-card class="token-card">
				<template #header>
					<span>Token 信息</span>
				</template>
				<div class="token-info">
					<p><strong>Access Token：</strong>{{ maskToken(userStore.accessToken) }}</p>
					<p><strong>Refresh Token：</strong>存储在 HttpOnly Cookie 中（前端不可访问）</p>
					<el-button type="primary" size="small" @click="handleRefreshToken">刷新 Token</el-button>
				</div>
			</el-card>
		</div>

		<!-- 会话超时提醒弹窗 -->
		<el-dialog v-model="showTimeoutDialog" title="会话即将超时" width="400px" :close-on-click-modal="false" :close-on-press-escape="false" :show-close="false">
			<div class="timeout-content">
				<el-icon class="warning-icon"><Warning /></el-icon>
				<p>您的会话将在 <strong>{{ remainingSeconds }}</strong> 秒后超时</p>
				<p>是否继续使用？</p>
			</div>
			<template #footer>
				<el-button @click="handleTimeoutLogout">退出登录</el-button>
				<el-button type="primary" @click="handleContinue">继续使用</el-button>
			</template>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="Home">
import { ref, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Warning } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/modules/user';
import { useSessionTimeout } from '@/composables/useSessionTimeout';

const router = useRouter();
const userStore = useUserStore();

const showTimeoutDialog = ref(false);
const remainingSeconds = ref(0);

const maskToken = (token: string) => {
	if (!token) return '未登录';
	return token.substring(0, 10) + '...' + token.substring(token.length - 10);
};

const handleLogout = async () => {
	await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	});

	await userStore.logout();
	ElMessage.success('已退出登录');
	router.push('/login');
};

const handleRefreshToken = async () => {
	try {
		const res = await userStore.refreshTokenAction();
		if (res.code === 200) {
			ElMessage.success('Token 刷新成功');
		}
		// 错误已在响应拦截器中统一处理，这里不再重复提示
	} catch (error) {
		// 错误已在响应拦截器中统一处理
	}
};

// 会话超时处理
const { continueSession } = useSessionTimeout({
	timeout: 30 * 60 * 1000, // 30分钟
	warningTime: 5 * 60 * 1000, // 提前5分钟提醒
	onTimeout: () => {
		showTimeoutDialog.value = false;
		userStore.clearAuth();
		ElMessage.warning('会话已超时，请重新登录');
		router.push('/login');
	},
	onWarning: (seconds) => {
		remainingSeconds.value = seconds;
		if (seconds > 0 && !showTimeoutDialog.value) {
			showTimeoutDialog.value = true;
		}
	},
});

// 继续使用
const handleContinue = () => {
	showTimeoutDialog.value = false;
	continueSession();
};

// 超时退出
const handleTimeoutLogout = async () => {
	showTimeoutDialog.value = false;
	await userStore.logout();
	router.push('/login');
};

// 组件卸载时清理
onUnmounted(() => {
	showTimeoutDialog.value = false;
});
</script>

<style scoped lang="scss">
.home-container {
	min-height: 100vh;
	background: #f5f7fa;
}

.home-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 24px;
	height: 60px;
	background: #fff;
	box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);

	h1 {
		margin: 0;
		font-size: 20px;
		font-weight: 600;
		color: #333;
	}
}

.user-info {
	display: flex;
	align-items: center;
	gap: 12px;

	.username {
		font-size: 14px;
		color: #333;
	}
}

.home-content {
	padding: 24px;
}

.welcome-card,
.token-card {
	margin-bottom: 24px;
}

.user-detail {
	p {
		margin: 12px 0;
		font-size: 14px;
		color: #666;
	}
}

.token-info {
	p {
		margin: 12px 0;
		font-size: 14px;
		font-family: monospace;
		color: #666;
		word-break: break-all;
	}
}

.timeout-content {
	text-align: center;
	padding: 20px 0;

	.warning-icon {
		font-size: 48px;
		color: #e6a23c;
		margin-bottom: 16px;
	}

	p {
		margin: 8px 0;
		font-size: 14px;
		color: #666;

		strong {
			color: #f56c6c;
			font-size: 18px;
		}
	}
}
</style>
