<script setup>
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { useThemeStore } from '@/store/theme.js'
import { useUserStore } from '@/store/user.js'

const themeStore = useThemeStore()
const userStore = useUserStore()

onLaunch(() => {
  // 初始化主题
  themeStore.init()
  // 检查登录态
  const token = uni.getStorageSync('travelchart_access_token')
  if (token) {
    userStore.isLoggedIn = true
    userStore.token = token
    userStore.refreshToken = uni.getStorageSync('travelchart_refresh_token')
    userStore.fetchUserInfo().catch(() => {})
    userStore.fetchTravelers().catch(() => {})
  }
})

onShow(() => {
  // 主题会在 theme store init 中自动应用
})
</script>

<style lang="scss">
@import '@/common/global.scss';
</style>
