/**
 * 途划 TravelChart API 层
 * 统一请求封装：自动 Token 注入、双 Token 刷新、错误拦截
 */

import { demoRequest } from './demo-api.js'

export const isDemo = import.meta.env.VITE_TRAVELCHART_DEMO === '1'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

// Token 存储 key
const ACCESS_TOKEN_KEY = 'travelchart_access_token'
const REFRESH_TOKEN_KEY = 'travelchart_refresh_token'
const TOKEN_EXPIRE_KEY = 'travelchart_token_expire'

// ========== 请求拦截器 ==========
let isRefreshing = false
let refreshSubscribers = []

function onRefreshed(newToken) {
  refreshSubscribers.forEach(cb => cb(newToken))
  refreshSubscribers = []
}

function addRefreshSubscriber(cb) {
  refreshSubscribers.push(cb)
}

function getAccessToken() {
  return uni.getStorageSync(ACCESS_TOKEN_KEY)
}

function getRefreshToken() {
  return uni.getStorageSync(REFRESH_TOKEN_KEY)
}

function setTokens(accessToken, refreshToken, expiresIn) {
  uni.setStorageSync(ACCESS_TOKEN_KEY, accessToken)
  uni.setStorageSync(REFRESH_TOKEN_KEY, refreshToken)
  uni.setStorageSync(TOKEN_EXPIRE_KEY, Date.now() + expiresIn * 1000)
}

function clearTokens() {
  uni.removeStorageSync(ACCESS_TOKEN_KEY)
  uni.removeStorageSync(REFRESH_TOKEN_KEY)
  uni.removeStorageSync(TOKEN_EXPIRE_KEY)
}

function isTokenExpired() {
  const expire = uni.getStorageSync(TOKEN_EXPIRE_KEY)
  return expire ? Date.now() > expire - 60000 : false // 提前1分钟刷新
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    clearTokens()
    throw new Error('NO_REFRESH_TOKEN')
  }
  const res = await uni.request({
    url: `${BASE_URL}/user/token/refresh`,
    method: 'POST',
    data: { refreshToken }
  })
  if (res.statusCode === 200 && res.data.code === 0) {
    const data = res.data.data
    setTokens(data.accessToken, data.refreshToken, data.expiresIn)
    return data.accessToken
  }
  clearTokens()
  throw new Error('REFRESH_FAILED')
}

async function request(options) {
  if (isDemo) return demoRequest(options)

  const { url, method = 'GET', data = {}, header = {}, skipAuth = false } = options

  const headers = { ...header, 'Content-Type': 'application/json' }

  if (!skipAuth) {
    let token = getAccessToken()
    if (token) {
      if (isTokenExpired()) {
        if (!isRefreshing) {
          isRefreshing = true
          try {
            token = await refreshAccessToken()
            onRefreshed(token)
          } catch (e) {
            onRefreshed(null)
            uni.reLaunch({ url: '/pages/login/login' })
            return Promise.reject(e)
          } finally {
            isRefreshing = false
          }
        } else {
          token = await new Promise(resolve => addRefreshSubscriber(resolve))
          if (!token) {
            uni.reLaunch({ url: '/pages/login/login' })
            return Promise.reject(new Error('AUTH_FAILED'))
          }
        }
      }
      headers['Authorization'] = `Bearer ${token}`
    }
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: headers,
      success: (res) => {
        if (res.statusCode === 200 && (res.data.code === 200 || res.data.code === 0)) {
          resolve(res.data.data)
        } else if (res.statusCode === 401) {
          clearTokens()
          uni.reLaunch({ url: '/pages/login/login' })
          reject(new Error('AUTH_EXPIRED'))
        } else {
          reject(new Error(res.data.message || '请求失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

// ========== 1. 认证模块 ==========
export const authAPI = {
  /** 手机号+验证码登录/注册 */
  loginWithSms(phone, code) {
    return request({ url: '/user/login/sms', method: 'POST', data: { phone, code }, skipAuth: true })
  },
  /** 密码登录 */
  loginWithPassword(phone, password) {
    return request({ url: '/user/login/password', method: 'POST', data: { phone, password }, skipAuth: true })
  },
  /** 发送验证码 */
  sendSmsCode(phone) {
    return request({ url: '/user/sms-code', method: 'POST', data: { phone }, skipAuth: true })
  },
  /** 注册 */
  register(phone, password, code) {
    return request({ url: '/user/register', method: 'POST', data: { phone, password, code }, skipAuth: true })
  },
  /** 刷新 Token */
  refreshToken(refreshToken) {
    return request({ url: '/user/token/refresh', method: 'POST', data: { refreshToken }, skipAuth: true })
  },
  /** 微信登录 */
  loginWithWechat(code) {
    return request({ url: '/user/login/wechat', method: 'POST', data: { code }, skipAuth: true })
  },
  /** 登出 */
  logout() {
    return request({ url: '/user/logout', method: 'POST' }).finally(() => clearTokens())
  },
  /** 获取当前用户信息 */
  getUserInfo() {
    return request({ url: '/user/info', method: 'GET' })
  },
  /** 更新用户信息 */
  updateUserInfo(data) {
    return request({ url: '/user/info', method: 'PUT', data })
  }
}

// ========== 2. 人员管理模块 ==========
export const travelerAPI = {
  /** 获取出行人列表 */
  listTravelers() {
    return request({ url: '/traveler/list', method: 'GET' })
  },
  /** 添加出行人 */
  addTraveler(data) {
    return request({ url: '/traveler/add', method: 'POST', data })
  },
  /** 编辑出行人 */
  updateTraveler(id, data) {
    return request({ url: '/traveler/update', method: 'PUT', data: { ...data, id } })
  },
  /** 删除出行人 */
  removeTraveler(id) {
    return request({ url: `/traveler/remove/${id}`, method: 'DELETE' })
  }
}

// ========== 3. 行程模块 ==========
export const planAPI = {
  /** 生成行程 */
  generatePlan(preferences) {
    return request({ url: '/plan/generate', method: 'POST', data: preferences })
  },
  /** 从自由文本生成行程 */
  generatePlanFromFreeText(freeText) {
    return request({ url: '/plan/generate/free-text', method: 'POST', data: { freeText } })
  },
  /** 获取行程详情 */
  getPlanDetail(planId) {
    return request({ url: `/plan/${planId}`, method: 'GET' })
  },
  /** 行程列表（按状态） */
  listPlans(params = {}) {
    const { status, page = 1, size = 20 } = params
    return request({ url: '/plan/list', method: 'GET', data: { status, page, size } })
  },
  /** 保存行程 */
  savePlan(planId, data) {
    return request({ url: `/plan/${planId}`, method: 'PUT', data })
  },
  /** 克隆行程 */
  clonePlan(planId) {
    return request({ url: `/plan/${planId}/clone`, method: 'POST' })
  },
  /** 删除行程 */
  deletePlan(planId) {
    return request({ url: `/plan/${planId}`, method: 'DELETE' })
  },
  /** 重新生成行程 */
  regeneratePlan(planId, preferences) {
    return request({ url: `/plan/${planId}/regenerate`, method: 'POST', data: preferences })
  },
  /** 获取行程天气 */
  getPlanWeather(planId) {
    return request({ url: `/plan/${planId}/weather`, method: 'GET' })
  }
}

// ========== 4. 天气模块（更新） ==========
export const weatherAPI = {
  /** 获取方案页天气概要 */
  getWeatherSummary(planId) {
    return request({ url: `/weather/summary/${planId}`, method: 'GET' })
  },
  /** 获取逐日预报 */
  getDailyForecast(planId) {
    return request({ url: `/weather/forecast/${planId}`, method: 'GET' })
  },
  /** 获取行李清单 */
  getPackingList(planId) {
    return request({ url: `/weather/packing/${planId}`, method: 'GET' })
  },
  /** 获取天气预警 */
  getAlert(planId) {
    return request({ url: `/weather/alert/${planId}`, method: 'GET' })
  },
  /** 订阅天气推送 */
  subscribePush(planId) {
    return request({ url: `/weather/subscribe/${planId}`, method: 'POST' })
  },
  /** 取消天气推送 */
  unsubscribePush(planId) {
    return request({ url: `/weather/subscribe/${planId}`, method: 'DELETE' })
  },
  /** 获取天气预报（按 planId/city） */
  getForecast(planId, city) {
    return request({ url: '/weather/forecast', method: 'GET', data: { planId, city } })
  },
  /** 获取行李清单（新版） */
  getLuggageChecklist(planId, city, dateRange) {
    return request({ url: '/weather/luggage-checklist', method: 'GET', data: { planId, city, dateRange } })
  },
  /** 获取每日出行激励 */
  getDailyMotivation(planId, city) {
    return request({ url: '/weather/daily-motivation', method: 'GET', data: { planId, city } })
  }
}

// ========== 5. 主题偏好存储 ==========
export const themeAPI = {
  /** 同步主题偏好到后端 */
  saveThemePreference(themeMode) {
    return request({ url: '/user/theme', method: 'PUT', data: { themeMode } })
  },
  /** 获取主题偏好 */
  getThemePreference() {
    return request({ url: '/user/theme', method: 'GET' })
  }
}

// ========== 6. 分享模块 ==========
export const shareAPI = {
  /** 生成分享卡片 */
  generateShareCard(planId) {
    return request({ url: '/social/card', method: 'POST', data: { planId } })
  },
  /** 获取分享列表 */
  listShares(params = {}) {
    return request({ url: '/social/shares', method: 'GET', data: params })
  },
  /** 分享回调（记录分享渠道） */
  shareCallback(planId, channel) {
    return request({ url: '/social/share-callback', method: 'POST', data: { planId, channel } })
  }
}

// ========== 7. 发现模块 ==========
export const discoverAPI = {
  /** 获取推荐行程 */
  getRecommendations(params = {}) {
    return request({ url: '/social/recommendations', method: 'GET', data: params })
  },
  /** 获取灵感值 */
  getInspiration() {
    return request({ url: '/social/inspiration', method: 'GET' })
  },
  /** 发现页 Feed 流 */
  getFeed(params = {}) {
    return request({ url: '/social/discover/feed', method: 'GET', data: params })
  },
  /** 热门趋势 */
  getTrending() {
    return request({ url: '/social/discover/trending', method: 'GET' })
  },
  /** 最多分享排行 */
  getTopShared(params = {}) {
    return request({ url: '/social/discover/top-shared', method: 'GET', data: params })
  }
}

// ========== 8. 求同行模块 ==========
export const companionAPI = {
  /** 发布求同行 */
  publish(data) {
    return request({ url: '/social/companion', method: 'POST', data })
  },
  /** 获取求同行列表 */
  getList(params = {}) {
    return request({ url: '/social/companion/list', method: 'GET', data: params })
  }
}

// ========== 9. 搜索模块 ==========
export const searchAPI = {
  /** 搜索 POI */
  searchPoi(params) {
    return request({ url: '/search/poi', method: 'GET', data: params })
  },
  /** 获取热门搜索词 */
  getHotWords() {
    return request({ url: '/search/hot-words', method: 'GET' })
  },
  /** 搜索建议/自动补全 */
  getSuggestions(keyword, city) {
    return request({ url: '/search/suggest', method: 'GET', data: { keyword, city } })
  },
  /** 筛选 POI */
  filterPoi(params) {
    return request({ url: '/search/filter', method: 'GET', data: params })
  }
}

// ========== 10. 首页模块 ==========
export const homeAPI = {
  /** 获取首页轮播图 */
  getBanners() {
    return request({ url: '/home/banners', method: 'GET', skipAuth: true })
  },
  /** 获取首页分类 */
  getCategories() {
    return request({ url: '/home/categories', method: 'GET', skipAuth: true })
  },
  /** 获取首页推荐 */
  getRecommends() {
    return request({ url: '/home/recommends', method: 'GET', skipAuth: true })
  }
}

// ========== 12. 个人资料模块 ==========
export const profileAPI = {
  /** 获取个人资料 */
  getProfile() {
    return request({ url: '/user/profile', method: 'GET' })
  },
  /** 更新个人资料 */
  updateProfile(data) {
    return request({ url: '/user/profile', method: 'PUT', data })
  },
  /** 获取偏好设置 */
  getPreferences() {
    return request({ url: '/user/profile/preferences', method: 'GET' })
  },
  /** 更新偏好设置 */
  updatePreferences(data) {
    return request({ url: '/user/profile/preferences', method: 'PUT', data })
  },
  /** 获取推荐默认偏好 */
  getRecommendedDefaults() {
    return request({ url: '/user/profile/recommended-defaults', method: 'GET' })
  },
  /** 获取旅行灵感 */
  getInspiration() {
    return request({ url: '/user/inspiration', method: 'GET' })
  }
}

// ========== 10. 用户设置模块 ==========
export const userAPI = {
  /** 切换语言 */
  updateLanguage(language) {
    return request({ url: '/user/language', method: 'PUT', data: { language } })
  },
  /** 上传头像（multipart） */
  uploadAvatar(filePath) {
    return new Promise(async (resolve, reject) => {
      let token = getAccessToken()
      if (token && isTokenExpired()) {
        try {
          token = await refreshAccessToken()
        } catch (e) {
          clearTokens()
          uni.reLaunch({ url: '/pages/login/login' })
          return reject(new Error('AUTH_EXPIRED'))
        }
      }

      uni.uploadFile({
        url: `${BASE_URL}/user/avatar`,
        filePath,
        name: 'file',
        header: {
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          if (res.statusCode === 200) {
            try {
              const data = JSON.parse(res.data)
              if (data.code === 200 || data.code === 0) {
                resolve(data.data)
              } else {
                reject(new Error(data.message || '上传失败'))
              }
            } catch (e) {
              reject(new Error('解析响应失败'))
            }
          } else if (res.statusCode === 401) {
            clearTokens()
            uni.reLaunch({ url: '/pages/login/login' })
            reject(new Error('AUTH_EXPIRED'))
          } else {
            reject(new Error('上传失败'))
          }
        },
        fail: (err) => reject(err)
      })
    })
  }
}

export default {
  authAPI,
  travelerAPI,
  planAPI,
  weatherAPI,
  themeAPI,
  shareAPI,
  discoverAPI,
  companionAPI,
  searchAPI,
  homeAPI,
  profileAPI,
  userAPI
}
