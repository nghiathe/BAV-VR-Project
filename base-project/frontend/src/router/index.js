import { createRouter, createWebHistory } from "vue-router";
import Home from "@/views/Home.vue";
import Login from "@/views/Login.vue";
import Register from "@/views/Register.vue";
import PostsList from "@/views/PostsList.vue";
import PostDetail from "@/views/PostDetail.vue";
import Profile from "@/views/Profile.vue";
import Settings from "@/views/Settings.vue";
import VirtualRoomsList from "@/views/admin/VirtualRoomsList.vue";
import VirtualRoomEdit from "@/views/admin/VirtualRoomEdit.vue";
import VirtualRoomView from "@/views/VirtualRoomView.vue";
import Dashboard from "@/views/admin/Dashboard.vue";
import AdminUploads from "@/views/admin/AdminUploads.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/login", name: "Login", component: Login },
  { path: "/register", name: "Register", component: Register },
  { path: "/posts", name: "Posts", component: PostsList },
  { path: "/posts/:id", name: "PostDetail", component: PostDetail },
  { path: "/profile", name: "Profile", component: Profile },
  { path: "/settings", name: "Settings", component: Settings, meta: { requiresAdmin: true } },
  { path: "/virtual-room/:id", name: "VirtualRoom", component: VirtualRoomView },
  { path: "/admin", redirect: { name: "AdminDashboard" } },
  {
    path: "/admin/dashboard",
    name: "AdminDashboard",
    component: Dashboard,
    meta: { requiresAdmin: true },
  },
  {
    path: "/admin/virtual-rooms",
    name: "AdminVirtualRooms",
    component: VirtualRoomsList,
    meta: { requiresAdmin: true },
  },
  {
    path: "/admin/virtual-rooms/:id",
    name: "AdminVirtualRoomEdit",
    component: VirtualRoomEdit,
    meta: { requiresAdmin: true },
  },
  {
    path: "/admin/uploads",
    name: "AdminUploads",
    component: AdminUploads,
    meta: { requiresAdmin: true },
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

function getStoredUser() {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function isAdminUser() {
  const user = getStoredUser();
  const roles = user?.roles;
  return Array.isArray(roles) && roles.includes("ADMIN");
}

router.beforeEach((to) => {
  if (!to.meta.requiresAdmin) return;
  const hasToken =
    typeof localStorage !== "undefined" && !!localStorage.getItem("token");
  if (!hasToken) {
    return { path: "/login", query: { redirect: to.fullPath } };
  }
  if (!isAdminUser()) {
    return { path: "/" };
  }
});

export default router;
