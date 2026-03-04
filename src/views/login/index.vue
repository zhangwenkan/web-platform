/**
 * 登录页面
 *
 * @description 用户登录界面，支持用户名密码登录
 */
<template>
	<div class="login-container">
		<div class="login-box">
			<div class="login-header">
				<h2>{{ $t('login.title') }}</h2>
				<p>{{ $t('login.welcome') }}</p>
			</div>

			<el-form ref="formRef" :model="formData" :rules="rules" class="login-form">
				<el-form-item prop="username">
					<el-input
						v-model="formData.username"
						:placeholder="$t('login.username')"
						prefix-icon="User"
						size="large"
					/>
				</el-form-item>

				<el-form-item prop="password">
					<el-input
						v-model="formData.password"
						type="password"
						:placeholder="$t('login.password')"
						prefix-icon="Lock"
						size="large"
						show-password
						@keyup.enter="handleLogin"
					/>
				</el-form-item>

				<el-form-item>
					<el-button
						type="primary"
						size="large"
						:loading="loading"
						class="login-btn"
						@click="handleLogin"
					>
						{{ loading ? $t('login.logging') : $t('login.loginBtn') }}
					</el-button>
				</el-form-item>
			</el-form>

			<div class="login-footer">
				<div class="login-tips">
					<p>{{ $t('login.testAccount') }}</p>
					<p>{{ $t('login.testUser') }}</p>
				</div>
				<LanguageSwitch />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="Login">
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { useI18n } from 'vue-i18n';
import { useUserStore } from '@/store/modules/user';
import LanguageSwitch from '@/components/LanguageSwitch/index.vue';

const router = useRouter();
const userStore = useUserStore();
const i18n = useI18n();

const formRef = ref<FormInstance>();
const loading = ref(false);

const formData = reactive({
	username: '',
	password: '',
});

const rules = computed<FormRules>(() => ({
	username: [{ required: true, message: i18n.t('login.usernameRequired'), trigger: 'blur' }],
	password: [
		{ required: true, message: i18n.t('login.passwordRequired'), trigger: 'blur' },
		{ min: 6, message: i18n.t('login.passwordMinLength'), trigger: 'blur' },
	],
}));

const handleLogin = async () => {
	if (!formRef.value) return;

	await formRef.value.validate(async (valid) => {
		if (!valid) return;

		loading.value = true;

		try {
			const res = await userStore.login({
				username: formData.username,
				password: formData.password,
			});

			if (res.code === 200) {
				ElMessage.success(i18n.t('login.loginSuccess'));
				await userStore.getUserInfo();
				router.push('/');
			}
		} catch (error: any) {
			// 错误已在响应拦截器中统一处理
		} finally {
			loading.value = false;
		}
	});
};
</script>

<style scoped lang="scss">
.login-container {
	display: flex;
	justify-content: center;
	align-items: center;
	width: 100%;
	height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
	width: 400px;
	padding: 40px;
	background: #fff;
	border-radius: 8px;
	box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
}

.login-header {
	margin-bottom: 30px;
	text-align: center;

	h2 {
		margin: 0 0 10px;
		font-size: 28px;
		font-weight: 600;
		color: #333;
	}

	p {
		margin: 0;
		font-size: 14px;
		color: #999;
	}
}

.login-form {
	.el-form-item {
		margin-bottom: 24px;
	}
}

.login-btn {
	width: 100%;
}

.login-footer {
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
	margin-top: 20px;
	padding-top: 20px;
	border-top: 1px solid #eee;
}

.login-tips {
	p {
		margin: 5px 0;
		font-size: 12px;
		color: #999;
	}
}
</style>
