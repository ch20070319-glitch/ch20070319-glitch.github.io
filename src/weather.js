// 首页固定展示沈阳天气，无需访问访客定位。
const place = { latitude: 41.8057, longitude: 123.4315 };
const weatherText = {
  0: '晴', 1: '晴间多云', 2: '多云', 3: '阴', 45: '有雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '浓毛毛雨', 56: '冻毛毛雨', 57: '浓冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨', 66: '冻雨', 67: '强冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒', 80: '阵雨', 81: '强阵雨',
  82: '暴雨', 85: '阵雪', 86: '强阵雪', 95: '雷阵雨', 96: '雷阵雨伴冰雹', 99: '强雷暴'
};

export async function readWeather(signal) {
  const params = new URLSearchParams({
    ...place, current: 'temperature_2m,weather_code', timezone: 'Asia/Shanghai',
  });
  const response = await fetch('https://api.open-meteo.com/v1/forecast?' + params, { signal });
  if (!response.ok) throw new Error('天气暂不可用');
  const { current } = await response.json();
  if (!Number.isFinite(current?.temperature_2m) || !Number.isFinite(current.weather_code)) return null;
  return {
    temperature: Math.round(current.temperature_2m),
    description: weatherText[current.weather_code] || '沈阳',
    icon: current.weather_code === 0 ? 'sun' : 'cloud',
  };
}
