/**
 * 登录页面
 *
 * @description 用户登录界面，支持用户名密码登录
 */
<template>
	<div class="login-container">
		<div class="login-box">
			<div class="login-header">
				<h2>Web Platform</h2>
				<p>欢迎登录</p>
			</div>

			<el-form ref="formRef" :model="formData" :rules="rules" class="login-form">
				<el-form-item prop="username">
					<el-input
						v-model="formData.username"
						placeholder="请输入用户名"
						prefix-icon="User"
						size="large"
					/>
				</el-form-item>

				<el-form-item prop="password">
					<el-input
						v-model="formData.password"
						type="password"
						placeholder="请输入密码"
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
						{{ loading ? '登录中...' : '登 录' }}
					</el-button>
				</el-form-item>
			</el-form>

			<div class="login-tips">
				<p>测试账号：admin / 123456</p>
				<p>普通用户：user / 123456</p>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="Login">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { useUserStore } from '@/store/modules/user';

const router = useRouter();
const userStore = useUserStore();

const formRef = ref<FormInstance>();
const loading = ref(false);

const formData = reactive({
	username: '',
	password: '',
});

const rules: FormRules = {
	username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
	password: [
		{ required: true, message: '请输入密码', trigger: 'blur' },
		{ min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
	],
};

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
				ElMessage.success('登录成功');
				// 获取用户信息
				await userStore.getUserInfo();
				// 跳转到首页
				router.push('/');
			}
		} catch (error: any) {
			// 错误已在响应拦截器中统一处理，这里只需捕获防止未处理的 Promise 拒绝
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
	box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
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

.login-tips {
	margin-top: 20px;
	padding-top: 20px;
	border-top: 1px solid #eee;
	text-align: center;

	p {
		margin: 5px 0;
		font-size: 12px;
		color: #999;
	}
}
</style>
