/**
 * 会话超时处理
 *
 * @description 监听用户活动，超时前弹出提醒
 */
import { onMounted, onUnmounted, ref } from 'vue';

interface SessionTimeoutOptions {
	timeout?: number;
	warningTime?: number;
	onTimeout: () => void;
	onWarning?: (remainingSeconds: number) => void;
	onContinue?: () => void;
}

export function useSessionTimeout(options: SessionTimeoutOptions) {
	const { timeout = 30 * 60 * 1000, warningTime = 5 * 60 * 1000, onTimeout, onWarning, onContinue } = options;

	let mainTimer: ReturnType<typeof setTimeout> | null = null;
	let warningTimer: ReturnType<typeof setTimeout> | null = null;
	let countdownInterval: ReturnType<typeof setInterval> | null = null;

	const isWarning = ref(false);
	const remainingSeconds = ref(0);

	const clearAllTimers = () => {
		if (mainTimer) {
			clearTimeout(mainTimer);
			mainTimer = null;
		}
		if (warningTimer) {
			clearTimeout(warningTimer);
			warningTimer = null;
		}
		if (countdownInterval) {
			clearInterval(countdownInterval);
			countdownInterval = null;
		}
	};

	const startTimers = () => {
		clearAllTimers();
		isWarning.value = false;
		remainingSeconds.value = 0;

		// 警告定时器
		warningTimer = setTimeout(() => {
			isWarning.value = true;
			remainingSeconds.value = Math.floor(warningTime / 1000);

			// 每秒更新剩余时间
			countdownInterval = setInterval(() => {
				remainingSeconds.value--;
				onWarning?.(remainingSeconds.value);

				if (remainingSeconds.value <= 0) {
					if (countdownInterval) {
						clearInterval(countdownInterval);
						countdownInterval = null;
					}
				}
			}, 1000);
		}, timeout - warningTime);

		// 超时定时器
		mainTimer = setTimeout(() => {
			isWarning.value = false;
			remainingSeconds.value = 0;
			clearAllTimers();
			onTimeout();
		}, timeout);
	};

	const continueSession = () => {
		isWarning.value = false;
		remainingSeconds.value = 0;
		startTimers();
		onContinue?.();
	};

	const handleActivity = () => {
		if (!isWarning.value) {
			// 重置计时器前先清除旧的
			clearAllTimers();
			startTimers();
		}
	};

	onMounted(() => {
		startTimers();
		window.addEventListener('click', handleActivity);
		window.addEventListener('keydown', handleActivity);
		window.addEventListener('mousemove', handleActivity);
		window.addEventListener('scroll', handleActivity);
	});

	onUnmounted(() => {
		clearAllTimers();
		window.removeEventListener('click', handleActivity);
		window.removeEventListener('keydown', handleActivity);
		window.removeEventListener('mousemove', handleActivity);
		window.removeEventListener('scroll', handleActivity);
	});

	return {
		isWarning,
		remainingSeconds,
		continueSession,
		startTimers,
		clearAllTimers,
	};
}
