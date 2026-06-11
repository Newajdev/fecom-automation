# AppCommerce Automation

# Queue & Event Architecture v1.0

## Infrastructure

Queue System:

* Redis
* BullMQ

Architecture:

Facebook Webhook

↓

Event

↓

Queue

↓

Worker

↓

Business Logic

---

# Why Queue?

Without Queue

Facebook Message

↓

AI Response

↓

Database

↓

Order Extraction

↓

Notification

↓

Slow Response

---

With Queue

Facebook Message

↓

MESSAGE_RECEIVED Event

↓

Queue

↓

Worker

↓

Process

↓

Response

Fast & Scalable

---

# Event Naming Convention

DOMAIN_ACTION

Examples:

PAGE_CONNECTED

PAGE_ANALYSIS_STARTED

PAGE_ANALYSIS_COMPLETED

PRODUCT_CREATED

PRODUCT_UPDATED

AGENT_READY

COMMENT_RECEIVED

MESSAGE_RECEIVED

MESSAGE_REPLIED

ORDER_CREATED

ORDER_CONFIRMED

ORDER_CANCELLED

COURIER_ASSIGNED

ORDER_DELIVERED

KNOWLEDGE_BASE_UPDATED

EMBEDDING_CREATED

---

# Queue Structure

## Facebook Queue

facebook.queue

Handles:

* New Comments
* New Messenger Messages
* Page Events

---

## AI Queue

ai.queue

Handles:

* AI Responses
* Order Extraction
* FAQ Detection
* Knowledge Processing

---

## Embedding Queue

embedding.queue

Handles:

* Product Embeddings
* Page Content Embeddings
* FAQ Embeddings

---

## Order Queue

order.queue

Handles:

* Order Creation
* Order Confirmation
* Status Updates

---

## Courier Queue

courier.queue

Handles:

* Courier Booking
* Tracking Updates

---

## Notification Queue

notification.queue

Handles:

* Customer Messages
* Internal Notifications

---

# Page Connect Flow

User Connects Page

↓

PAGE_CONNECTED

↓

facebook.queue

↓

Page Analysis Worker

↓

PAGE_ANALYSIS_STARTED

↓

Extract Page Data

↓

Build Knowledge Base

↓

Create Embeddings

↓

PAGE_ANALYSIS_COMPLETED

↓

AGENT_READY

---

# Product Flow

Product Created

↓

PRODUCT_CREATED

↓

embedding.queue

↓

Generate Embedding

↓

Store In Vector DB

↓

KNOWLEDGE_BASE_UPDATED

---

# Facebook Comment Flow

Customer Comment

↓

Facebook Webhook

↓

COMMENT_RECEIVED

↓

facebook.queue

↓

AI Queue

↓

Generate Response

↓

Reply Comment

↓

MESSAGE_REPLIED

---

# Messenger Flow

Customer Message

↓

Facebook Webhook

↓

MESSAGE_RECEIVED

↓

facebook.queue

↓

Conversation Service

↓

AI Queue

↓

Generate Reply

↓

Send Reply

↓

MESSAGE_REPLIED

---

# Order Extraction Flow

Customer

↓

I want 2 bags

↓

MESSAGE_RECEIVED

↓

AI Queue

↓

Extract Order

↓

ORDER_CREATED

↓

Order Queue

↓

Create Order

↓

Save Database

↓

Notify Owner

---

# Courier Flow

Owner Confirms Order

↓

ORDER_CONFIRMED

↓

Order Queue

↓

Courier Queue

↓

Create Consignment

↓

Tracking Number Received

↓

COURIER_ASSIGNED

---

# Knowledge Base Flow

Page Analysis

↓

Products

↓

FAQs

↓

Business Policies

↓

EMBEDDING_CREATED

↓

Vector DB

↓

Knowledge Base Updated

---

# Queue Workers

src/jobs/

facebook-worker

ai-worker

embedding-worker

order-worker

courier-worker

notification-worker

---

# Event Handlers

src/events/

page-events

product-events

message-events

order-events

courier-events

knowledge-events

---

# BullMQ Queues

facebook.queue

ai.queue

embedding.queue

order.queue

courier.queue

notification.queue

---

# Future V3 Events

CAMPAIGN_CREATED

CAMPAIGN_UPDATED

CAMPAIGN_PUBLISHED

CAMPAIGN_PAUSED

ADSET_CREATED

AD_CREATED

LEAD_RECEIVED

---

# Architecture Rule

Controllers must never call:

* AI Service
* Courier Service
* Embedding Service

directly.

Controller

↓

Publish Event

↓

Queue

↓

Worker

↓

Business Logic

Always

This keeps the system scalable and maintainable.
