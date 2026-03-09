/**
 * 时间格式化工具
 *
 * @description 基于 dayjs 的时间转换工具，支持本地时间与 UTC 时间互转
 */
import dayjs, { type Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

/**
 * 将本地时间转换为 UTC ISO 8601 字符串
 *
 * @param date - 本地时间（Date、Dayjs、string 或 timestamp）
 * @param format - 输出格式，默认为 'YYYY-MM-DDTHH:mm:ss.SSS[Z]'
 * @param fromFormat - 输入格式（如果 date 是字符串需要指定）
 * @returns UTC ISO 8601 字符串（带 Z 后缀）
 *
 * @example
 * // 本地时间 2024-01-15 10:30:00 转换为 UTC
 * localToUtc('2024-01-15 10:30:00', 'YYYY-MM-DD HH:mm:ss')
 * // 返回: '2024-01-15T02:30:00.000Z'
 *
 * @example
 * // 表单输入的日期时间
 * localToUtc(formData.date, 'YYYY-MM-DDTHH:mm:ss')
 * // 返回: '2024-01-14T18:30:00.000Z'
 */
export function localToUtc(date: dayjs.ConfigType, format?: string, fromFormat?: string): string {
	const dayjsDate = fromFormat ? dayjs(date, fromFormat) : dayjs(date);
	return dayjsDate.utc().format(format || 'YYYY-MM-DDTHH:mm:ss.SSS[Z]');
}

/**
 * 将 UTC 时间字符串转换为本地时间
 *
 * @param date - UTC 时间字符串（ISO 8601 格式，带 Z）
 * @param format - 输出格式，默认为 'YYYY-MM-DD HH:mm:ss'
 * @param customTimezone - 自定义时区（默认使用浏览器本地时区）
 * @returns 本地时间字符串
 *
 * @example
 * // UTC 转本地时间
 * utcToLocal('2024-01-15T02:30:00Z')
 * // 返回: '2024-01-15 10:30:00'（假设本地时区为 Asia/Shanghai）
 *
 * @example
 * // 指定输出格式
 * utcToLocal('2024-01-15T02:30:00Z', 'YYYY-MM-DD')
 * // 返回: '2024-01-15'
 *
 * @example
 * // 转换为特定时区
 * utcToLocal('2024-01-15T02:30:00Z', 'YYYY-MM-DD HH:mm:ss', 'America/New_York')
 * // 返回: '2024-01-14 21:30:00'
 */
export function utcToLocal(date: dayjs.ConfigType, format?: string, customTimezone?: string): string {
	const dayjsDate = dayjs(date).utc();
	if (customTimezone) {
		return dayjsDate.tz(customTimezone).format(format || 'YYYY-MM-DD HH:mm:ss');
	}
	return dayjsDate.local().format(format || 'YYYY-MM-DD HH:mm:ss');
}

/**
 * 获取当前时区
 *
 * @returns 当前时区名称（如 'Asia/Shanghai'）
 *
 * @example
 * getCurrentTimezone()
 * // 返回: 'Asia/Shanghai'
 */
export function getCurrentTimezone(): string {
	return dayjs.tz.guess();
}

/**
 * 格式化相对时间
 *
 * @param date - 时间字符串或 Date
 * @param locale - 语言，默认为 'zh-cn'
 * @returns 相对时间字符串
 *
 * @example
 * // 当前时间前 5 分钟
 * formatRelativeTime(dayjs().subtract(5, 'minute'))
 * // 返回: '5 分钟前'
 *
 * @example
 * // 英文
 * formatRelativeTime(dayjs().subtract(2, 'hour'), 'en')
 * // 返回: '2 hours ago'
 */
export function formatRelativeTime(date: dayjs.ConfigType, locale: string = 'zh-cn'): string {
	const dayjsDate = dayjs(date);
	dayjsDate.locale(locale);
	return dayjsDate.fromNow();
}

/**
 * 解析日期时间
 *
 * @param date - 时间字符串或 Date
 * @param format - 输入格式（可选）
 * @returns Dayjs 对象
 *
 * @example
 * parseDate('2024-01-15')
 * // 返回: Dayjs 对象
 *
 * @example
 * parseDate('2024/01/15', 'YYYY/MM/DD')
 * // 返回: Dayjs 对象
 */
export function parseDate(date: dayjs.ConfigType, format?: string): Dayjs {
	return format ? dayjs(date, format) : dayjs(date);
}

/**
 * 判断是否为有效日期
 *
 * @param date - 时间字符串或 Date
 * @returns 是否有效
 *
 * @example
 * isValidDate('2024-01-15')  // true
 * isValidDate('invalid')     // false
 */
export function isValidDate(date: dayjs.ConfigType): boolean {
	return dayjs(date).isValid();
}

/**
 * 获取一天的开始时间（本地 00:00:00）
 *
 * @param date - 时间字符串或 Date
 * @returns 当天开始时间
 *
 * @example
 * startOfDay('2024-01-15 15:30:00')
 * // 返回: '2024-01-15T00:00:00.000Z' (UTC)
 */
export function startOfDay(date: dayjs.ConfigType): string {
	return dayjs(date).startOf('day').utc().format('YYYY-MM-DDTHH:mm:ss.SSS[Z]');
}

/**
 * 获取一天的结束时间（本地 23:59:59.999）
 *
 * @param date - 时间字符串或 Date
 * @returns 当天结束时间
 *
 * @example
 * endOfDay('2024-01-15 15:30:00')
 * // 返回: '2024-01-15T23:59:59.999Z' (UTC)
 */
export function endOfDay(date: dayjs.ConfigType): string {
	return dayjs(date).endOf('day').utc().format('YYYY-MM-DDTHH:mm:ss.SSS[Z]');
}

/**
 * 时间范围转 UTC 范围
 *
 * @param startDate - 开始时间
 * @param endDate - 结束时间
 * @returns UTC 时间范围对象
 *
 * @example
 * toUtcRange('2024-01-15 00:00:00', '2024-01-15 23:59:59')
 * // 返回: { start: '2024-01-14T16:00:00.000Z', end: '2024-01-15T15:59:59.999Z' }
 */
export function toUtcRange(startDate: dayjs.ConfigType, endDate: dayjs.ConfigType): { start: string; end: string } {
	return {
		start: startOfDay(startDate),
		end: endOfDay(endDate),
	};
}

export default {
	localToUtc,
	utcToLocal,
	getCurrentTimezone,
	formatRelativeTime,
	parseDate,
	isValidDate,
	startOfDay,
	endOfDay,
	toUtcRange,
};
