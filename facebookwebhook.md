# AppCommerce Automation

# Facebook Webhook Flow v1.0

## Webhook Endpoint

POST

/api/v1/webhooks/facebook

---

# Facebook Event Types

## Messenger Events

message

messaging_postbacks

message_deliveries

message_reads

---

## Comment Events

feed

comment

post

---

# Webhook Verification Flow

Facebook

↓

GET /webhooks/facebook

↓

Verify Token Match

↓

Return Challenge

↓

Webhook Connected

---

# Message Flow

Customer

↓

Facebook Messenger

↓

Facebook Webhook

↓

POST /webhooks/facebook

↓

Webhook Controller

↓

Publish Event

MESSAGE_RECEIVED

↓

facebook.queue

↓

AI Worker

↓

Generate Response

↓

Send Reply

↓

Store Conversation

↓

Store Message

↓

MESSAGE_REPLIED

---

# Comment Flow

Customer Comment

↓

Facebook Post

↓

Facebook Webhook

↓

POST /webhooks/facebook

↓

Webhook Controller

↓

COMMENT_RECEIVED

↓

facebook.queue

↓

Comment Worker

↓

Keyword Check

↓

If Match

Send Inbox Message

Else

AI Generate Reply

↓

Post Comment Reply

↓

Save Comment

↓

COMMENT_REPLIED

---

# Page Connect Flow

User Connect Page

↓

Facebook OAuth

↓

Get Page Access Token

↓

Save Token

↓

Subscribe Webhook

↓

PAGE_CONNECTED

↓

facebook.queue

↓

Page Analysis Worker

↓

PAGE_ANALYSIS_STARTED

↓

Analyze Page

↓

Generate Knowledge Base

↓

Create Embeddings

↓

PAGE_ANALYSIS_COMPLETED

↓

AGENT_READY

---

# Message Processing Flow

MESSAGE_RECEIVED

↓

Find Page

↓

Find Customer

↓

Create Conversation

↓

Store Message

↓

AI Queue

↓

Generate AI Response

↓

Reply To Facebook

↓

Save AI Message

---

# Order Detection Flow

MESSAGE_RECEIVED

↓

AI Worker

↓

Intent Detection

↓

ORDER_INTENT_FOUND

↓

Collect:

Name

Phone

Address

Product

Quantity

↓

Create Order Draft

↓

ORDER_CREATED

↓

Notify Owner

---

# Keyword Automation Flow

Customer Comment

↓

ARGENTINA

↓

COMMENT_RECEIVED

↓

Keyword Worker

↓

Find Trigger

↓

ARGENTINA Found

↓

Send Messenger Message

↓

Log Activity

---

# Human Handoff Flow

Customer Question

↓

AI Confidence Check

↓

Confidence < Threshold

↓

HUMAN_HANDOFF_REQUIRED

↓

Assign Conversation

↓

Support Agent

↓

Manual Reply

---

# Facebook Webhook Controller Rule

Webhook Controller MUST NOT:

❌ Call open AI

❌ Call Database Heavy Operations

❌ Create Embeddings

❌ Process Orders

Controller ONLY:

1. Validate Signature

2. Parse Event

3. Publish Event

4. Return 200 OK

---

# Example Controller

Facebook Event

↓

Webhook Controller

↓

MESSAGE_RECEIVED

↓

Queue

↓

Return Success

Response Time:

< 500ms

---

# Database Tables Used

facebook_pages

customers

conversations

messages

orders

keyword_triggers

knowledge_base_documents

---

# Future V3

Additional Events

CAMPAIGN_CREATED

LEAD_RECEIVED

AD_CLICKED

AD_COMMENT_RECEIVED

These events will use the same event architecture.

---

# Final Flow

Facebook

↓

Webhook

↓

Controller

↓

Event

↓

Queue

↓

Worker

↓

Business Logic

↓

Database

↓

Response

Never:

Facebook

↓

Webhook

↓

AI Directly

This will create performance and scalability problems.
