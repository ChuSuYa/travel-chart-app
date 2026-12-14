// Covers are editorial photography, not an expansion of the demo's trip data.
export const landmarks = Object.freeze({
  shanghai: { zh: '上海', en: 'Shanghai', light: ['黄浦江上的陆家嘴天际线', 'Lujiazui from the Huangpu'], dark: ['东方明珠点亮黄浦江', 'The Oriental Pearl lights up the Huangpu'] },
  hangzhou: { zh: '杭州', en: 'Hangzhou', poi: 'hangzhou-1', light: ['西湖边的集贤亭', 'Jixian Pavilion on West Lake'], dark: ['西湖入夜，雷峰塔亮起', 'Leifeng Pagoda after dark'] },
  beijing: { zh: '北京', en: 'Beijing', light: ['天安门城楼', 'Tiananmen Gate'], dark: ['灯火里的天安门城楼', 'Tiananmen Gate illuminated'] },
  qingdao: { zh: '青岛', en: 'Qingdao', poi: 'qingdao-5', light: ['浮山湾海岸线', 'The Fushan Bay waterfront'], dark: ['浮山湾灯光倒映海面', 'The lights of Fushan Bay'] },
  chengdu: { zh: '成都', en: 'Chengdu', poi: 'chengdu-2', light: ['安顺廊桥横跨锦江', 'Anshun Bridge over the Jin River'], dark: ['锦江映着安顺廊桥的灯火', 'Anshun Bridge reflected in the Jin River'] }
})

export const coverCity = id => Object.hasOwn(landmarks, id) ? id : 'shanghai'
export const coverPhoto = (id, theme) => `./assets/landmarks/${coverCity(id)}-${theme === 'dark' ? 'dark' : 'light'}.webp`
