import { createStore } from "vuex";
import auth from "./modules/auth";
import user from "./modules/user";
import order from "./modules/order";
import dispatch from "./modules/dispatch";
import dashboard from "./modules/dashboard";
import vehicle from "./modules/vehicle";
import warehouse from "./modules/warehouse";
import system from "./modules/system";

const store = createStore({
  modules: {
    auth,
    user,
    order,
    dispatch,
    dashboard,
    vehicle,
    warehouse,
    system,
  },

  getters: {
    token: (state) => state.auth.token,
    userInfo: (state) => state.auth.userInfo,
    roles: (state) => state.auth.roles,
    routesAdded: (state) => state.auth.routesAdded,
    sidebarCollapsed: (state) => state.app?.sidebarCollapsed || false,
  },
});

export default store;
