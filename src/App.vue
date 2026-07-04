<script setup>
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { useThemeStore } from '@/store/theme.js'
import { useUserStore } from '@/store/user.js'

const themeStore = useThemeStore()
const userStore = useUserStore()

onLaunch(async () => {
  // 初始化主题
  themeStore.init()
  // 统一由 store 管理登录态恢复
  await userStore.init()
})

onShow(() => {
  // 主题会在 theme store init 中自动应用
})
</script>

<style lang="scss">
@import '@/common/global.scss';
</style>
