import axios from 'axios'

const http = axios.create({ baseURL: '/api' })

export function setToken(token) {
  if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete http.defaults.headers.common.Authorization
}

export const register = (details) => http.post('/auth/register', details).then((r) => r.data)
export const login = (details) => http.post('/auth/login', details).then((r) => r.data)
export const getNews = (category, page) =>
  http.get(`/news/${category}`, { params: { page } }).then((r) => r.data)
export const saveClick = (article) => http.post('/clicks', article)

export const errorMessage = (err) =>
  err.response?.data?.error || 'Something went wrong. Please try again.'
