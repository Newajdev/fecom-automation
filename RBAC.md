# AppCommerce Automation - RBAC Permission Matrix v1.0

## Platform Roles

### SYSTEM_ADMIN

Full platform access.

Permissions:

✅ Manage Organizations

✅ Manage Users

✅ Manage Plans

✅ Manage Subscriptions

✅ View All Facebook Pages

✅ View All Orders

✅ View All Analytics

✅ Manage System Settings

✅ Manage AI Settings

✅ Manage Courier Providers

✅ View Logs

✅ Delete Organizations

---

### SYSTEM_MANAGER

Operational management access.

Permissions:

✅ View Organizations

✅ View Users

✅ View Subscriptions

✅ View Orders

✅ View Analytics

✅ View Support Tickets

✅ Monitor AI Activities

❌ Manage Plans

❌ Manage System Settings

❌ Delete Organizations

❌ Access Billing Settings

---

# Organization Roles

### OWNER

Highest permission inside organization.

Permissions:

✅ Manage Team Members

✅ Manage Facebook Pages

✅ Manage Products

✅ Manage AI Agent

✅ Manage Knowledge Base

✅ Manage Orders

✅ Manage Courier Integration

✅ Manage Subscription

✅ View Analytics

✅ Configure Keywords

✅ Configure Agent Training

---

### MANAGER

Business management role.

Permissions:

✅ View Team Members

✅ Manage Products

✅ Manage Orders

✅ Manage Customers

✅ Manage Conversations

✅ Configure AI Agent

✅ Configure Keywords

✅ View Analytics

❌ Manage Subscription

❌ Manage Team Roles

❌ Delete Facebook Page

---

### SUPPORT_AGENT

Customer communication role.

Permissions:

✅ View Conversations

✅ Reply Conversations

✅ Take Human Handoff

✅ View Customers

✅ View Orders

❌ Manage Products

❌ Manage AI Settings

❌ Manage Subscription

❌ Manage Courier

❌ Manage Team Members

---

### ORDER_MANAGER

Order processing role.

Permissions:

✅ View Orders

✅ Update Order Status

✅ Confirm Orders

✅ Cancel Orders

✅ Assign Courier

✅ View Customers

✅ View Products

❌ Manage Products

❌ Manage AI Agent

❌ Manage Team Members

❌ Manage Subscription

---

# Module Permission Matrix

| Module         | System Admin | System Manager | Owner | Manager | Support Agent | Order Manager |
| -------------- | ------------ | -------------- | ----- | ------- | ------------- | ------------- |
| Organizations  | FULL         | VIEW           | VIEW  | VIEW    | NO            | NO            |
| Users          | FULL         | VIEW           | FULL  | VIEW    | NO            | NO            |
| Subscription   | FULL         | VIEW           | FULL  | NO      | NO            | NO            |
| Facebook Pages | FULL         | VIEW           | FULL  | MANAGE  | VIEW          | VIEW          |
| Products       | FULL         | VIEW           | FULL  | FULL    | VIEW          | VIEW          |
| AI Agent       | FULL         | VIEW           | FULL  | MANAGE  | NO            | NO            |
| Knowledge Base | FULL         | VIEW           | FULL  | MANAGE  | VIEW          | NO            |
| Conversations  | FULL         | VIEW           | FULL  | FULL    | FULL          | VIEW          |
| Customers      | FULL         | VIEW           | FULL  | FULL    | FULL          | VIEW          |
| Orders         | FULL         | VIEW           | FULL  | FULL    | VIEW          | FULL          |
| Courier        | FULL         | VIEW           | FULL  | MANAGE  | NO            | FULL          |
| Analytics      | FULL         | VIEW           | FULL  | VIEW    | NO            | VIEW          |
| Settings       | FULL         | NO             | FULL  | NO      | NO            | NO            |

# Future V3 Permissions

Ads Module

### OWNER

✅ Create Campaign

✅ Edit Campaign

✅ Launch Campaign

✅ Pause Campaign

---

### MANAGER

✅ Create Campaign

✅ Edit Campaign

❌ Launch Campaign

---

### SUPPORT_AGENT

❌ No Access

---

### ORDER_MANAGER

❌ No Access

# Authorization Strategy

Backend Guard Flow

Request

↓

JWT Verification

↓

Organization Validation

↓

Role Validation

↓

Permission Validation

↓

Controller

Example:

OWNER

→ can_manage_products

→ can_manage_ai_agent

→ can_manage_subscription

SUPPORT_AGENT

→ can_view_conversations

→ can_reply_conversations

→ can_take_human_handoff

Only

# Recommended Permission Storage

Use enum-based permissions.

Avoid database permission tables in MVP.

Role → Permission Mapping

Store in codebase:

src/common/rbac/

roles.ts

permissions.ts

access-map.ts

This approach is simpler, faster, and easier to maintain during MVP stage.
