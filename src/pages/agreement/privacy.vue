<template>
  <view class="page" :class="themeClass">
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">隐私政策</text>
      <view class="nav-right"></view>
    </view>
    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <view class="content card">
        <view class="section">
          <text class="h1">途划 TravelChart 隐私政策</text>
          <text class="update-time">更新日期：2026年6月29日 | 生效日期：2026年6月29日</text>
        </view>

        <view class="section">
          <text class="p">您的信任对我们非常重要。途划 TravelChart（以下简称"途划"或"我们"）深知个人信息对您的重要性，我们庄严承诺保护所有用户的个人信息及隐私安全。</text>
          <text class="p">本隐私政策将帮助您了解以下内容：</text>
          <text class="p">一、我们如何收集和使用您的个人信息</text>
          <text class="p">二、我们如何使用Cookie和同类技术</text>
          <text class="p">三、我们如何共享、转让、公开披露您的个人信息</text>
          <text class="p">四、我们如何存储和保护您的个人信息</text>
          <text class="p">五、您的权利</text>
          <text class="p">六、未成年人保护</text>
          <text class="p">七、隐私政策的更新</text>
          <text class="p">八、如何联系我们</text>
        </view>

        <view class="section">
          <text class="h2">一、我们如何收集和使用您的个人信息</text>
          <text class="p">个人信息是指以电子或者其他方式记录的能够单独或者与其他信息结合识别特定自然人身份或者反映特定自然人活动情况的各种信息。我们仅会出于本政策所述的以下目的，收集和使用您的个人信息：</text>

          <text class="p"><text class="strong">1.1 注册与登录</text></text>
          <text class="p">当您注册途划账号时，我们需要收集您的手机号码用于账号创建和身份验证。如您拒绝提供，将无法完成注册并使用我们的服务。</text>

          <text class="p"><text class="strong">1.2 旅行偏好信息</text></text>
          <text class="p">为生成个性化行程方案，我们会收集您主动提供的以下信息：</text>
          <text class="p">（1）目的地偏好（您输入的旅行目的地）；</text>
          <text class="p">（2）出行日期和天数；</text>
          <text class="p">（3）出行人员信息（人数、年龄层级、关系标签）；</text>
          <text class="p">（4）旅行主题偏好（如蜜月、亲子、户外等）；</text>
          <text class="p">（5）预算范围；</text>
          <text class="p">（6）住宿偏好（类型、位置）；</text>
          <text class="p">（7）旅行节奏偏好。</text>
          <text class="p">以上信息将用于AI模型生成个性化的行程方案。如您拒绝提供，我们将无法为您生成高质量的行建议程，但仍可使用部分基础功能。</text>

          <text class="p"><text class="strong">1.3 出行人信息</text></text>
          <text class="p">当您添加出行人时，我们会收集其姓名、年龄、人员类型（成人/儿童/老人）。此信息仅用于行程方案中的人员统计与适配，不会用于其他目的。</text>

          <text class="p"><text class="strong">1.4 位置信息</text></text>
          <text class="p">经您单独同意，我们可能获取您的大致位置信息，用于推荐周边的旅游景点和行程建议。您可以在系统设置中随时关闭位置权限。</text>

          <text class="p"><text class="strong">1.5 设备与日志信息</text></text>
          <text class="p">在您使用途划服务时，我们会自动收集以下技术信息：</text>
          <text class="p">（1）设备信息：设备型号、操作系统版本、唯一设备标识符；</text>
          <text class="p">（2）日志信息：访问时间、页面浏览记录、功能使用情况、崩溃日志；</text>
          <text class="p">（3）网络信息：IP地址、网络类型。</text>
          <text class="p">这些信息用于保障服务的正常运行、排查故障和优化产品体验。</text>
        </view>

        <view class="section">
          <text class="h2">二、我们如何使用Cookie和同类技术</text>
          <text class="p">2.1 为确保途划服务正常运转，我们会在您的设备上存储名为Cookie的小型数据文件。Cookie通常包含标识符、站点名称以及一些数字和字符。</text>
          <text class="p">2.2 我们使用Cookie主要用于：</text>
          <text class="p">（1）保存您的登录状态，避免重复登录；</text>
          <text class="p">（2）记住您的偏好设置（如主题模式、语言选择）；</text>
          <text class="p">（3）分析服务使用情况以优化产品体验。</text>
          <text class="p">2.3 您可以在浏览器或系统设置中管理或删除Cookie。但请注意，禁用Cookie可能导致部分功能无法正常使用。</text>
        </view>

        <view class="section">
          <text class="h2">三、我们如何共享、转让、公开披露您的个人信息</text>
          <text class="p"><text class="strong">3.1 共享</text></text>
          <text class="p">我们不会出售、出租或交易您的个人信息。仅在以下情形下，我们可能与第三方共享您的信息：</text>
          <text class="p">（1）获得您的明确同意或授权；</text>
          <text class="p">（2）与关联公司共享，以便为您提供一致的服务体验；</text>
          <text class="p">（3）与第三方服务提供商共享（如云存储服务、短信发送服务、天气数据服务），仅用于实现本产品功能所必需的范围内，且要求其遵守严格的保密义务；</text>
          <text class="p">（4）根据法律法规要求、政府部门要求或为维护公共利益所必需。</text>

          <text class="p"><text class="strong">3.2 转让</text></text>
          <text class="p">我们不会将您的个人信息转让给任何公司、组织和个人，但以下情况除外：</text>
          <text class="p">（1）事先获得您的明确同意；</text>
          <text class="p">（2）在涉及合并、收购或破产清算时，如涉及个人信息转让，我们会要求新的持有您个人信息的主体继续受本政策的约束。</text>

          <text class="p"><text class="strong">3.3 公开披露</text></text>
          <text class="p">我们仅会在以下情形下公开披露您的个人信息：</text>
          <text class="p">（1）获得您的明确同意；</text>
          <text class="p">（2）基于法律或司法命令的要求。</text>
        </view>

        <view class="section">
          <text class="h2">四、我们如何存储和保护您的个人信息</text>
          <text class="p"><text class="strong">4.1 存储地点</text></text>
          <text class="p">我们在中华人民共和国境内收集和产生的个人信息将存储在中国境内。</text>

          <text class="p"><text class="strong">4.2 存储期限</text></text>
          <text class="p">我们仅在实现本政策所述目的所需的时间内保留您的个人信息：</text>
          <text class="p">（1）账号信息：在您账号存续期间及注销后合理期限内；</text>
          <text class="p">（2）行程数据：在您账号存续期间保存，您可随时删除；</text>
          <text class="p">（3）日志数据：最长保留6个月。</text>

          <text class="p"><text class="strong">4.3 安全措施</text></text>
          <text class="p">我们采用行业标准的安全保护措施来保护您的个人信息：</text>
          <text class="p">（1）数据传输采用SSL/TLS加密协议；</text>
          <text class="p">（2）敏感数据在数据库中加密存储；</text>
          <text class="p">（3）实行严格的数据访问权限控制，员工需授权方可访问个人信息；</text>
          <text class="p">（4）定期进行安全审计和漏洞扫描；</text>
          <text class="p">（5）发生安全事件时，我们将按法律法规要求及时通知您并向监管部门报告。</text>

          <text class="p"><text class="strong">4.4 风险提示</text></text>
          <text class="p">请注意，互联网环境并非绝对安全。尽管我们采取上述措施，我们无法承诺您的信息绝对安全。我们建议您妥善保管账号密码，不要在公共网络环境下使用我们的服务。</text>
        </view>

        <view class="section">
          <text class="h2">五、您的权利</text>
          <text class="p">根据相关法律法规，您对您的个人信息享有以下权利：</text>
          <text class="p"><text class="strong">5.1 访问与查询权</text>：您可以随时查看您在途划中已填写和生成的个人信息及行程数据。</text>
          <text class="p"><text class="strong">5.2 更正权</text>：如您发现我们收集、存储的个人信息有误，您有权要求更正。</text>
          <text class="p"><text class="strong">5.3 删除权</text>：您可以在产品内直接删除行程数据和出行人信息。如需彻底注销账号，请通过客服联系我们。</text>
          <text class="p"><text class="strong">5.4 撤回同意权</text>：您可以通过系统设置撤回位置权限等授权。撤回后不影响撤回前基于同意已进行的处理。</text>
          <text class="p"><text class="strong">5.5 注销账号</text>：您可以通过「我的」→「设置」→「注销账号」申请注销。注销后所有数据将被永久删除且不可恢复。</text>
          <text class="p">我们将在收到您的请求后15个工作日内完成处理。</text>
        </view>

        <view class="section">
          <text class="h2">六、未成年人保护</text>
          <text class="p">6.1 我们重视对未成年人个人信息的保护。途划主要面向成年人提供服务。</text>
          <text class="p">6.2 如果您是未满18周岁的未成年人，请在法定监护人的陪同下阅读本政策，并在征得监护人同意后使用我们的服务。</text>
          <text class="p">6.3 我们不会主动收集未满14周岁儿童的个人信息。如我们发现无意中收集了儿童信息，将立即删除。</text>
          <text class="p">6.4 如您是未成年人的监护人，发现我们收集了您监护的未成年人的个人信息，请及时联系我们处理。</text>
        </view>

        <view class="section">
          <text class="h2">七、隐私政策的更新</text>
          <text class="p">7.1 我们可能会根据业务发展、法律法规的变化适时更新本隐私政策。</text>
          <text class="p">7.2 重大变更时，我们将通过产品内弹窗、Push通知或短信等方式告知您。如您继续使用途划服务，即表示您同意更新后的政策。</text>
          <text class="p">7.3 本政策自更新之日起生效。旧版本将存档备查。</text>
        </view>

        <view class="section">
          <text class="h2">八、如何联系我们</text>
          <text class="p">如您对本隐私政策有任何疑问、意见或需要行使您的权利，请通过以下方式联系我们：</text>
          <text class="p">电子邮箱：privacy@travel-chart.app</text>
          <text class="p">客服热线：400-XXX-XXXX（工作日 9:00-18:00）</text>
          <text class="p">产品内反馈：通过「我的」页面 → 设置 → 意见反馈</text>

          <text class="p" style="margin-top: 24rpx;">我们将尽快审核所涉问题，并在验证您的用户身份后15个工作日内予以回复。</text>
        </view>

        <view class="section">
          <text class="p" style="color: var(--text-tertiary); font-size: 22rpx; text-align: center;">
            途划 TravelChart 开发团队
          </text>
        </view>
      </view>
      <view class="safe-bottom"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useThemeStore } from '@/store/theme.js'
const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
function goBack() { uni.navigateBack() }
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: var(--bg-page);
}
.nav-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12rpx 32rpx;
  padding-top: calc(var(--status-bar-height, 44px) + 12rpx);
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  position: sticky; top: 0; z-index: 100;
  .nav-back { font-size: 28rpx; color: var(--color-primary); }
  .nav-title { font-size: 32rpx; font-weight: 700; color: var(--text-primary); }
  .nav-right { width: 60rpx; }
}
.page-scroll { height: calc(100vh - 88px - env(safe-area-inset-top)); }
.content { margin: 24rpx; padding: 32rpx; border-radius: 20rpx; }
.section { margin-bottom: 32rpx; }
.h1 { font-size: 34rpx; font-weight: 700; color: var(--text-primary); display: block; margin-bottom: 12rpx; }
.update-time { font-size: 22rpx; color: var(--text-tertiary); display: block; }
.h2 { font-size: 28rpx; font-weight: 600; color: var(--text-primary); display: block; margin: 24rpx 0 12rpx; }
.p { font-size: 26rpx; color: var(--text-secondary); line-height: 1.8; margin-bottom: 12rpx; text-align: justify; }
.strong { font-weight: 700; color: var(--text-primary); }
.safe-bottom { height: 60rpx; }
</style>
