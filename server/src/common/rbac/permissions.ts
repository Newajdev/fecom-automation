export const Permission = {
  // Organizations
  MANAGE_ORGANIZATIONS: "can_manage_organizations",
  VIEW_ORGANIZATIONS: "can_view_organizations",
  DELETE_ORGANIZATIONS: "can_delete_organizations",

  // Users
  MANAGE_USERS: "can_manage_users",
  VIEW_USERS: "can_view_users",

  // Plans & Subscriptions
  MANAGE_PLANS: "can_manage_plans",
  MANAGE_SUBSCRIPTIONS: "can_manage_subscriptions",
  VIEW_SUBSCRIPTIONS: "can_view_subscriptions",

  // Facebook
  MANAGE_FACEBOOK_PAGES: "can_manage_facebook_pages",
  VIEW_FACEBOOK_PAGES: "can_view_facebook_pages",

  // Products
  MANAGE_PRODUCTS: "can_manage_products",
  VIEW_PRODUCTS: "can_view_products",

  // AI Agent
  MANAGE_AI_AGENT: "can_manage_ai_agent",
  VIEW_AI_AGENT: "can_view_ai_agent",
  CONFIGURE_AI_AGENT: "can_configure_ai_agent",

  // Knowledge Base
  MANAGE_KNOWLEDGE_BASE: "can_manage_knowledge_base",
  VIEW_KNOWLEDGE_BASE: "can_view_knowledge_base",

  // Conversations
  VIEW_CONVERSATIONS: "can_view_conversations",
  REPLY_CONVERSATIONS: "can_reply_conversations",
  TAKE_HUMAN_HANDOFF: "can_take_human_handoff",

  // Customers
  MANAGE_CUSTOMERS: "can_manage_customers",
  VIEW_CUSTOMERS: "can_view_customers",

  // Orders
  MANAGE_ORDERS: "can_manage_orders",
  VIEW_ORDERS: "can_view_orders",
  UPDATE_ORDER_STATUS: "can_update_order_status",
  CONFIRM_ORDERS: "can_confirm_orders",
  CANCEL_ORDERS: "can_cancel_orders",
  ASSIGN_COURIER: "can_assign_courier",

  // Courier
  MANAGE_COURIER: "can_manage_courier",
  VIEW_COURIER: "can_view_courier",

  // Analytics & System
  VIEW_ANALYTICS: "can_view_analytics",
  MANAGE_SYSTEM_SETTINGS: "can_manage_system_settings",
  VIEW_LOGS: "can_view_logs",
  VIEW_SUPPORT_TICKETS: "can_view_support_tickets",
  MONITOR_AI_ACTIVITIES: "can_monitor_ai_activities",

  // Keywords & Training
  CONFIGURE_KEYWORDS: "can_configure_keywords",
  CONFIGURE_AGENT_TRAINING: "can_configure_agent_training",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];
