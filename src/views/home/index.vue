<template>
	<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
		<!-- Header -->
		<header class="bg-white shadow-lg">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div class="flex justify-between items-center py-6">
					<div class="flex items-center">
						<div class="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
							<span class="text-white font-bold text-xl">W</span>
						</div>
						<h1 class="ml-4 text-3xl font-bold text-gray-900">Web Platform</h1>
					</div>
					<nav class="hidden md:flex space-x-8">
						<a href="#" class="text-gray-700 hover:text-indigo-600 font-medium transition-colors">首页</a>
						<a href="#" class="text-gray-700 hover:text-indigo-600 font-medium transition-colors">产品</a>
						<a href="#" class="text-gray-700 hover:text-indigo-600 font-medium transition-colors">关于</a>
						<a href="#" class="text-gray-700 hover:text-indigo-600 font-medium transition-colors">联系</a>
					</nav>
				</div>
			</div>
		</header>

		<!-- Hero Section -->
		<section class="py-20">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
				<h2 class="text-5xl font-extrabold text-gray-900 mb-6">
					欢迎使用
					<span class="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
						Web Platform
					</span>
				</h2>
				<p class="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
					这是一个现代化的 Web 平台，使用 Vue 3、TypeScript、Tailwind CSS 和 Element Plus 构建。
					体验响应式设计、流畅的动画效果和优秀的用户体验。
				</p>
				<div class="flex flex-col sm:flex-row gap-4 justify-center">
					<button
						class="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transform hover:scale-105 transition-all duration-200"
					>
						开始使用
					</button>
					<button
						class="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transform hover:scale-105 transition-all duration-200"
					>
						了解更多
					</button>
				</div>
			</div>
		</section>

		<!-- Features Section -->
		<section class="py-16 bg-white">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div class="text-center mb-12">
					<h3 class="text-3xl font-bold text-gray-900 mb-4">核心功能</h3>
					<p class="text-lg text-gray-600 max-w-2xl mx-auto">
						我们提供了一系列强大的功能，帮助您快速构建现代化的 Web 应用
					</p>
				</div>
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					<div
						class="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
					>
						<div class="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
							<svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M13 10V3L4 14h7v7l9-11h-7z"
								></path>
							</svg>
						</div>
						<h4 class="text-xl font-semibold text-gray-900 mb-2">高性能</h4>
						<p class="text-gray-600">基于 Vite 构建，提供快速的开发体验和优化的生产构建</p>
					</div>
					<div
						class="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
					>
						<div class="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
							<svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
								></path>
							</svg>
						</div>
						<h4 class="text-xl font-semibold text-gray-900 mb-2">响应式设计</h4>
						<p class="text-gray-600">使用 Tailwind CSS 构建，完美适配各种设备和屏幕尺寸</p>
					</div>
					<div
						class="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
					>
						<div class="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-4">
							<svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
								></path>
							</svg>
						</div>
						<h4 class="text-xl font-semibold text-gray-900 mb-2">TypeScript 支持</h4>
						<p class="text-gray-600">完整的 TypeScript 支持，提供更好的开发体验和代码质量</p>
					</div>
				</div>
			</div>
		</section>

		<!-- Stats Section -->
		<section class="py-16 bg-gradient-to-r from-indigo-600 to-purple-600">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
					<div class="text-white">
						<div class="text-4xl font-bold mb-2">99.9%</div>
						<div class="text-indigo-200">可用性</div>
					</div>
					<div class="text-white">
						<div class="text-4xl font-bold mb-2">50K+</div>
						<div class="text-indigo-200">用户</div>
					</div>
					<div class="text-white">
						<div class="text-4xl font-bold mb-2">24/7</div>
						<div class="text-indigo-200">支持</div>
					</div>
					<div class="text-white">
						<div class="text-4xl font-bold mb-2">100+</div>
						<div class="text-indigo-200">功能</div>
					</div>
				</div>
			</div>
		</section>

		<!-- Footer -->
		<footer class="bg-gray-900 text-white py-12">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div class="text-center">
					<p class="text-gray-400">© 2024 Web Platform. 使用 Vue 3 + TypeScript + Tailwind CSS 构建</p>
				</div>
			</div>
		</footer>
	</div>
</template>

<script setup lang="ts">
	// 这里可以添加组件逻辑
</script>

<style scoped>
	/* 可以在这里添加额外的自定义样式 */
</style>
