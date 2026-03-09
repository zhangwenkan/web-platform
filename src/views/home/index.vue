/** * 首页 * * @description 登录后的主页，显示用户信息，包含会话超时处理 */
<template>
	<div class="home-container">
		<div class="home-header">
			<h1>{{ $t('login.title') }}</h1>
			<div class="user-info">
				<el-avatar :size="40" :src="userStore.userInfo?.avatar" />
				<span class="username">{{ userStore.userInfo?.name }}</span>
				<LanguageSwitch />
				<el-button type="danger" size="small" @click="handleLogout">{{ $t('login.logout') }}</el-button>
			</div>
		</div>

		<div class="home-content">
			<el-card class="welcome-card">
				<template #header>
					<span>{{ $t('home.welcome') }}</span>
				</template>
				<div class="user-detail">
					<p>
						<strong>{{ $t('home.username') }}：</strong>{{ userStore.userInfo?.username }}
					</p>
					<p>
						<strong>{{ $t('home.name') }}：</strong>{{ userStore.userInfo?.name }}
					</p>
					<p>
						<strong>{{ $t('home.role') }}：</strong>
						<el-tag v-for="role in userStore.userInfo?.roles" :key="role" type="success" style="margin-right: 8px">
							{{ role }}
						</el-tag>
					</p>
				</div>
			</el-card>

			<el-card class="token-card">
				<template #header>
					<span>{{ $t('home.tokenInfo') }}</span>
				</template>
				<div class="token-info">
					<p>
						<strong>{{ $t('home.accessToken') }}：</strong>{{ maskToken(userStore.accessToken) }}
					</p>
					<p>
						<strong>{{ $t('home.refreshTokenLabel') }}：</strong>{{ $t('home.refreshTokenDesc') }}
					</p>
					<el-button type="primary" size="small" @click="handleRefreshToken">{{ $t('home.refreshToken') }}</el-button>
				</div>
			</el-card>

			<el-card class="datetime-card">
				<template #header>
					<span>时间转换演示</span>
				</template>
				<div class="datetime-demo">
					<div class="datetime-picker">
						<span class="label">选择时间：</span>
						<el-date-picker
							v-model="selectedDateTime"
							type="datetime"
							placeholder="选择日期时间"
							format="YYYY-MM-DD HH:mm:ss"
							value-format="YYYY-MM-DD HH:mm:ss"
							:clearable="true"
						/>
						<el-button type="primary" :disabled="!selectedDateTime" @click="handleConvert">
							转换为 UTC 并提交
						</el-button>
					</div>

					<div v-if="utcResult" class="result-section">
						<el-divider content-position="left">转换结果</el-divider>
						<div class="result-item">
							<span class="label">传给后端（UTC）：</span>
							<code class="code">{{ utcResult }}</code>
						</div>
						<div class="result-item">
							<span class="label">后端返回展示（本地时区）：</span>
							<code class="code">{{ localResult }}</code>
						</div>
						<div class="result-item">
							<span class="label">当前时区：</span>
							<code class="code">{{ currentTimezone }}</code>
						</div>
					</div>
				</div>
			</el-card>
		</div>

		<!-- 会话超时提醒弹窗 -->
		<el-dialog
			v-model="showTimeoutDialog"
			:title="$t('session.timeoutTitle')"
			width="400px"
			:close-on-click-modal="false"
			:close-on-press-escape="false"
			:show-close="false"
		>
			<div class="timeout-content">
				<el-icon class="warning-icon"><Warning /></el-icon>
				<p>{{ $t('session.timeoutWarning', { seconds: remainingSeconds }) }}</p>
				<p>{{ $t('session.timeoutQuestion') }}</p>
			</div>
			<template #footer>
				<el-button @click="handleTimeoutLogout">{{ $t('session.logoutBtn') }}</el-button>
				<el-button type="primary" @click="handleContinue">{{ $t('session.continueBtn') }}</el-button>
			</template>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="Home">
	import LanguageSwitch from '@/components/LanguageSwitch/index.vue';
	import { useSessionTimeout } from '@/composables/useSessionTimeout';
	import { useUserStore } from '@/store/modules/user';
	import { getCurrentTimezone, localToUtc, utcToLocal } from '@/utils/date';
	import { Warning } from '@element-plus/icons-vue';
	import { ElMessage, ElMessageBox } from 'element-plus';
	import { onUnmounted, ref } from 'vue';
	import { useI18n } from 'vue-i18n';
	import { useRouter } from 'vue-router';

	const router = useRouter();
	const userStore = useUserStore();
	const i18n = useI18n();

	const showTimeoutDialog = ref(false);
	const remainingSeconds = ref(0);
	const selectedDateTime = ref<string>('');
	const utcResult = ref<string>('');
	const localResult = ref<string>('');
	const currentTimezone = ref<string>('');

	const maskToken = (token: string) => {
		if (!token) return i18n.t('home.notLoggedIn');
		return token.substring(0, 10) + '...' + token.substring(token.length - 10);
	};

	const handleLogout = async () => {
		await ElMessageBox.confirm(i18n.t('login.logoutConfirm'), i18n.t('common.warning'), {
			confirmButtonText: i18n.t('common.confirm'),
			cancelButtonText: i18n.t('common.cancel'),
			type: 'warning',
		});

		await userStore.logout();
		ElMessage.success(i18n.t('login.logoutSuccess'));
		router.push('/login');
	};

	const handleRefreshToken = async () => {
		try {
			const res = await userStore.refreshTokenAction();
			if (res.code === 200) {
				ElMessage.success(i18n.t('home.refreshSuccess'));
			}
		} catch (error) {
			// 错误已在响应拦截器中统一处理
		}
	};

	const handleConvert = () => {
		if (!selectedDateTime.value) return;

		// 1. 本地时间转换为 UTC
		const utcString = localToUtc(selectedDateTime.value, 'YYYY-MM-DDTHH:mm:ss.SSS[Z]');
		utcResult.value = utcString;

		// 2. 模拟后端返回（直接用转换后的 UTC 字符串）
		// 实际项目中这里应该是 API 调用后端，后端返回 UTC 字符串
		const backendResponse = utcString;

		// 3. UTC 转换为本地时间展示
		localResult.value = utcToLocal(backendResponse, 'YYYY-MM-DD HH:mm:ss');

		// 4. 获取当前时区
		currentTimezone.value = getCurrentTimezone();
	};

	// 会话超时处理
	const { continueSession } = useSessionTimeout({
		timeout: 30 * 60 * 1000,
		warningTime: 5 * 60 * 1000,
		onTimeout: () => {
			showTimeoutDialog.value = false;
			userStore.clearAuth();
			ElMessage.warning(i18n.t('session.timeoutMessage'));
			router.push('/login');
		},
		onWarning: (seconds) => {
			remainingSeconds.value = seconds;
			if (seconds > 0 && !showTimeoutDialog.value) {
				showTimeoutDialog.value = true;
			}
		},
	});

	const handleContinue = () => {
		showTimeoutDialog.value = false;
		continueSession();
	};

	const handleTimeoutLogout = async () => {
		showTimeoutDialog.value = false;
		await userStore.logout();
		router.push('/login');
	};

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
		box-shadow: 0 1px 4px rgb(0 0 0 / 10%);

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
	.token-card,
	.datetime-card {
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

	.datetime-demo {
		.datetime-picker {
			display: flex;
			align-items: center;
			gap: 16px;
			margin-bottom: 20px;

			.label {
				font-size: 14px;
				color: #666;
				white-space: nowrap;
			}
		}

		.result-section {
			margin-top: 20px;
		}

		.result-item {
			display: flex;
			align-items: flex-start;
			margin: 12px 0;

			.label {
				font-size: 14px;
				color: #666;
				white-space: nowrap;
				min-width: 180px;
			}

			.code {
				font-family: monospace;
				font-size: 13px;
				color: #409eff;
				background: #f5f7fa;
				padding: 4px 8px;
				border-radius: 4px;
				word-break: break-all;
			}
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
