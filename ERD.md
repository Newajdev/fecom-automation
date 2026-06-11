Enum UserRole {
SYSTEM_ADMIN
SYSTEM_MANAGER

OWNER
MANAGER
SUPPORT_AGENT
ORDER_MANAGER
}

Enum PlanType {
TRIAL
MONTHLY
YEARLY
}

Enum SubscriptionStatus {
ACTIVE
EXPIRED
CANCELLED
PENDING
}

Enum PageAnalysisStatus {
PENDING
PROCESSING
COMPLETED
FAILED
}

Enum AgentStatus {
DRAFT
TRAINING
READY
DISABLED
}

Enum AgentResponseMode {
COMMENT_ONLY
MESSENGER_ONLY
COMMENT_AND_MESSENGER
}

Enum ConversationSource {
FACEBOOK_COMMENT
FACEBOOK_MESSENGER
}

Enum ConversationStatus {
ACTIVE
CLOSED
HUMAN_HANDOFF
}

Enum SenderType {
CUSTOMER
AI_AGENT
HUMAN_AGENT
}

Enum OrderStatus {
NEW
PENDING_CONFIRMATION
CONFIRMED
PROCESSING
COURIER_ASSIGNED
SHIPPED
DELIVERED
CANCELLED
RETURNED
}

Enum ProductStatus {
ACTIVE
INACTIVE
OUT_OF_STOCK
}

Enum CourierProvider {
STEADFAST
PATHAO
REDX
}

Enum CourierStatus {
PENDING
BOOKED
PICKED_UP
IN_TRANSIT
DELIVERED
FAILED
}

Enum KnowledgeSourceType {
FACEBOOK_POST
FACEBOOK_COMMENT
PRODUCT
FAQ
POLICY
MANUAL_TRAINING
}

Table organizations {
id uuid [pk]
name varchar
slug varchar [unique]

created_at timestamp
updated_at timestamp
}

Table users {
id uuid [pk]
organization_id uuid

role UserRole

name varchar
email varchar
phone varchar

created_at timestamp
}

Table plans {
id uuid [pk]

type PlanType

name varchar

price decimal

duration_days int

max_pages int
max_users int
}

Table subscriptions {
id uuid [pk]

organization_id uuid
plan_id uuid

status SubscriptionStatus

start_date timestamp
end_date timestamp

created_at timestamp
}

Table facebook_pages {
id uuid [pk]

organization_id uuid

facebook_page_id varchar
page_name varchar

access_token text

analysis_status PageAnalysisStatus

connected_at timestamp
}

Table ai_agent_configs {
id uuid [pk]

page_id uuid

status AgentStatus

response_mode AgentResponseMode

language varchar
personality varchar

human_handoff boolean
order_collection boolean

created_at timestamp
}

Table keyword_triggers {
id uuid [pk]

page_id uuid

keyword varchar
auto_message text

is_active boolean
}

Table products {
id uuid [pk]

page_id uuid

name varchar
description text

price decimal

stock int

status ProductStatus

created_at timestamp
}

Table product_variants {
id uuid [pk]

product_id uuid

variant_name varchar
variant_value varchar

stock int
}

Table product_images {
id uuid [pk]

product_id uuid

image_url text
}

Table customers {
id uuid [pk]

organization_id uuid

facebook_user_id varchar

name varchar
phone varchar

address text

created_at timestamp
}

Table conversations {
id uuid [pk]

page_id uuid
customer_id uuid

source ConversationSource

status ConversationStatus

created_at timestamp
}

Table messages {
id uuid [pk]

conversation_id uuid

sender_type SenderType

message text

ai_generated boolean

created_at timestamp
}

Table orders {
id uuid [pk]

organization_id uuid

page_id uuid

customer_id uuid

total_amount decimal

status OrderStatus

tracking_number varchar

created_at timestamp
updated_at timestamp
}

Table order_items {
id uuid [pk]

order_id uuid
product_id uuid

quantity int

unit_price decimal
}

Table courier_integrations {
id uuid [pk]

organization_id uuid

provider CourierProvider

api_key text
api_secret text

status CourierStatus

created_at timestamp
}

Table knowledge_base_documents {
id uuid [pk]

page_id uuid

source_type KnowledgeSourceType

source_reference varchar

content text

embedding_id varchar

created_at timestamp
}

Table page_analysis_logs {
id uuid [pk]

page_id uuid

status PageAnalysisStatus

started_at timestamp
completed_at timestamp
}

Ref: users.organization_id > organizations.id

Ref: subscriptions.organization_id > organizations.id
Ref: subscriptions.plan_id > plans.id

Ref: facebook_pages.organization_id > organizations.id

Ref: ai_agent_configs.page_id > facebook_pages.id

Ref: keyword_triggers.page_id > facebook_pages.id

Ref: products.page_id > facebook_pages.id

Ref: product_variants.product_id > products.id
Ref: product_images.product_id > products.id

Ref: customers.organization_id > organizations.id

Ref: conversations.page_id > facebook_pages.id
Ref: conversations.customer_id > customers.id

Ref: messages.conversation_id > conversations.id

Ref: orders.organization_id > organizations.id
Ref: orders.page_id > facebook_pages.id
Ref: orders.customer_id > customers.id

Ref: order_items.order_id > orders.id
Ref: order_items.product_id > products.id

Ref: courier_integrations.organization_id > organizations.id

Ref: knowledge_base_documents.page_id > facebook_pages.id

Ref: page_analysis_logs.page_id > facebook_pages.id
