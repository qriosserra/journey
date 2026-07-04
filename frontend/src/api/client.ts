import axios from 'axios'

/** Axios instance configured for the backend API */
const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default apiClient
