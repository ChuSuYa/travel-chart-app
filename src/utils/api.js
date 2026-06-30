/**
 * 途划 TravelChart API 层
 * 统一请求封装：自动 Token 注入、双 Token 刷新、错误拦截
 */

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
    url: `${BASE_URL}/user/refresh-token`,
    method: 'POST',
    data: { refreshToken }
  })
  if (res.statusCode === 200 && res.data.code === 0) {
    const { accessToken, refreshToken: newRefreshToken, expiresIn } = res.data.data
    setTokens(accessToken, newRefreshToken, expiresIn)
    return accessToken
  }
  clearTokens()
  throw new Error('REFRESH_FAILED')
}

async function request(options) {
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
    return request({ url: '/user/travelers', method: 'GET' })
  },
  /** 添加出行人 */
  addTraveler(data) {
    return request({ url: '/user/travelers', method: 'POST', data })
  },
  /** 编辑出行人 */
  updateTraveler(id, data) {
    return request({ url: `/user/travelers/${id}`, method: 'PUT', data })
  },
  /** 删除出行人 */
  removeTraveler(id) {
    return request({ url: `/user/travelers/${id}`, method: 'DELETE' })
  }
}

// ========== 3. 行程模块 ==========
export const planAPI = {
  /** 生成行程 */
  generatePlan(preferences) {
    return request({ url: '/plan/generate', method: 'POST', data: preferences })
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
  }
}

// ========== 4. 天气模块 ==========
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
    return request({ url: `/social/share-card/${planId}`, method: 'GET' })
  },
  /** 获取分享列表 */
  listShares(params = {}) {
    return request({ url: '/social/shares', method: 'GET', data: params })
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
  }
}

// ========== 8. 首页模块 ==========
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

export default {
  authAPI,
  travelerAPI,
  planAPI,
  weatherAPI,
  themeAPI,
  shareAPI,
  discoverAPI,
  homeAPI
}
