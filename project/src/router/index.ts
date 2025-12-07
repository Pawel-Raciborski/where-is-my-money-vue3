import { createRouter, createWebHistory } from 'vue-router'
import StartView from '../views/StartView.vue'
import GroupView from '../views/GroupView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'start',
      component: StartView
    },
    {
      path: '/group/:groupId',
      name: 'group',
      component: GroupView
    }
  ]
})

export default router
