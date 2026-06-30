<template>
  <view class="page" :class="themeClass">
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">用户协议</text>
      <view class="nav-right"></view>
    </view>
    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <view class="content card">
        <view class="section">
          <text class="h1">途划 TravelChart 用户服务协议</text>
          <text class="update-time">更新日期：2026年6月29日 | 生效日期：2026年6月29日</text>
        </view>

        <view class="section">
          <text class="h2">一、导言</text>
          <text class="p">欢迎使用途划 TravelChart（以下简称"途划"或"本产品"）！</text>
          <text class="p">途划是一款基于人工智能技术的智能旅行规划助手，由途划开发团队（以下简称"我们"或"团队"）开发和运营。本协议是您（以下简称"用户"或"您"）与我们之间关于使用途划产品及服务所订立的协议。</text>
          <text class="p">请您在使用本产品之前，仔细阅读并充分理解本协议的全部内容。特别是以加粗、下划线等方式显著标注的条款，您应重点阅读。如您不同意本协议的任何条款，请立即停止使用本产品。</text>
          <text class="p">当您注册、登录或实际使用本产品时，即表示您已阅读、理解并同意接受本协议的全部内容。</text>
        </view>

        <view class="section">
          <text class="h2">二、服务说明</text>
          <text class="p"><text class="strong">2.1 服务内容</text></text>
          <text class="p">途划为您提供基于AI的智能旅行规划服务，包括但不限于：</text>
          <text class="p">（1）根据用户偏好自动生成个性化旅行行程方案；</text>
          <text class="p">（2）提供目的地天气查询、行李清单建议等出行辅助功能；</text>
          <text class="p">（3）行程分享与社交推荐功能；</text>
          <text class="p">（4）其他我们根据技术发展新增的服务功能。</text>
          <text class="p"><text class="strong">2.2 服务性质</text></text>
          <text class="p"><text class="strong">途划生成的行程方案由AI算法自动生成，仅供旅行参考，不构成任何形式的旅行建议、承诺或保证。用户应结合实际情况自行判断和决策，由此产生的风险由用户自行承担。</text></text>
          <text class="p">2.3 途划保留随时变更、中断或终止部分或全部服务的权利，且无需事先通知。对于服务变更给您带来的影响，我们不承担任何责任。</text>
        </view>

        <view class="section">
          <text class="h2">三、账号注册与管理</text>
          <text class="p">3.1 您在使用途划服务前需要注册账号。注册时您需提供真实、准确、完整的手机号码等信息，并在信息变更时及时更新。</text>
          <text class="p">3.2 您对通过您的账号进行的所有活动承担全部责任，包括但不限于行程创建、分享、删除等操作。</text>
          <text class="p">3.3 您不得将账号以任何方式转让、出借或提供给他人使用。因账号管理不善导致的损失由您自行承担。</text>
          <text class="p">3.4 如发现任何未经授权使用您账号的情况，您应立即通知我们。我们将采取合理措施协助您处理。</text>
        </view>

        <view class="section">
          <text class="h2">四、用户行为规范</text>
          <text class="p">您在使用途划服务过程中，应遵守法律法规及本协议，不得：</text>
          <text class="p">（1）发布、传播违法信息或侵犯他人合法权益的内容；</text>
          <text class="p">（2）利用途划进行任何可能对互联网正常运转造成不利影响的行为；</text>
          <text class="p">（3）对途划进行反向工程、反向编译或以其他方式试图获取源代码；</text>
          <text class="p">（4）利用自动化脚本、爬虫等方式大规模访问或抓取途划数据；</text>
          <text class="p">（5）干扰或破坏途划服务的正常运行。</text>
          <text class="p">如您违反上述规定，我们有权暂停或终止向您提供服务，并保留追究法律责任的权利。</text>
        </view>

        <view class="section">
          <text class="h2">五、AI生成内容声明</text>
          <text class="p"><text class="strong">5.1 途划的核心功能基于人工智能大模型技术。您理解并同意：</text></text>
          <text class="p">（1）AI生成的行程方案可能存在不准确、不完整或不适用的内容，您应独立核实关键信息（如景点开放时间、交通路线、费用等）；</text>
          <text class="p">（2）AI生成的建议不代表我们的主观推荐，对其准确性、合法性、安全性不承担保证责任；</text>
          <text class="p">（3）您基于AI生成方案作出的旅行决策及由此产生的后果，由您自行承担。</text>
          <text class="p">5.2 我们致力于不断优化AI模型以提高生成质量，但不对生成内容的绝对准确性作任何承诺。</text>
        </view>

        <view class="section">
          <text class="h2">六、知识产权</text>
          <text class="p">6.1 途划产品本身（包括但不限于软件代码、UI设计、Logo、名称、技术方案等）的知识产权归我们所有。未经书面许可，任何人不得以任何形式使用、复制、修改或传播。</text>
          <text class="p">6.2 您在使用途划过程中输入的内容（偏好设置、目的地信息等）的知识产权归您所有。您授予我们在提供服务所需的范围内使用这些内容的权利。</text>
          <text class="p">6.3 途划生成的行程方案，您有权个人使用和分享，但不得用于商业目的或二次销售。</text>
        </view>

        <view class="section">
          <text class="h2">七、责任限制</text>
          <text class="p"><text class="strong">7.1 途划服务按"现状"提供，不作任何明示或默示的保证，包括但不限于对适销性、特定用途适用性及不侵权的保证。</text></text>
          <text class="p">7.2 在适用法律允许的最大范围内，我们不对以下情形承担责任：</text>
          <text class="p">（1）因使用或依赖AI生成的行程方案而产生的任何直接或间接损失；</text>
          <text class="p">（2）因不可抗力、网络故障、系统维护等原因导致的服务中断；</text>
          <text class="p">（3）第三方服务（如天气数据、地图服务等）的准确性或可用性问题；</text>
          <text class="p">（4）用户自身原因导致的账号被盗、数据丢失等情况。</text>
        </view>

        <view class="section">
          <text class="h2">八、协议变更</text>
          <text class="p">8.1 我们有权根据业务发展和法律法规的变化，适时修改本协议。</text>
          <text class="p">8.2 修改后的协议将在产品内公示。如您继续使用途划服务，即视为您同意修改后的协议。如您不同意修改，应立即停止使用并注销账号。</text>
        </view>

        <view class="section">
          <text class="h2">九、法律适用与争议解决</text>
          <text class="p">9.1 本协议的订立、执行和解释适用中华人民共和国法律。</text>
          <text class="p">9.2 如因本协议产生任何争议，双方应友好协商解决；协商不成的，任何一方均有权向我们有管辖权的人民法院提起诉讼。</text>
        </view>

        <view class="section">
          <text class="h2">十、联系我们</text>
          <text class="p">如您对本协议有任何疑问或建议，请通过以下方式联系我们：</text>
          <text class="p">电子邮箱：support@travel-chart.app</text>
          <text class="p">客服热线：400-XXX-XXXX（工作日 9:00-18:00）</text>
          <text class="p">产品内反馈：通过「我的」页面 → 设置 → 意见反馈</text>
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
