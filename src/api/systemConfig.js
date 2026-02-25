import request from '@/utils/request'

export const getHomeBackground = () => {
  return request.get('/system-config/home-background')
}

export const setHomeBackground = (imageUrl) => {
  return request.put('/system-config/home-background', imageUrl, {
    headers: {
      'Content-Type': 'text/plain'
    }
  })
}
