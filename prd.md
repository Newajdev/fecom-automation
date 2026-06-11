# AppCommerce Automation MVP - Backend Architecture & Development Priority

## Project Overview

AppCommerce Automation is a SaaS platform designed for Bangladesh Facebook Commerce (F-Commerce) businesses.

The system automatically handles:

* Facebook Comment Reply
* Facebook Messenger Reply
* AI Order Collection
* Product Knowledge Base
* Order Management
* Courier Integration
* Inventory Management

The MVP will focus on Facebook Commerce Automation.

---

# Technology Stack

## Frontend

* Next.js
* TypeScript
* Tailwind CSS
* ShadCN UI
* TanStack Query

## Backend

* Node.js
* Express 5
* TypeScript
* Modular Monolith Architecture

## Authentication

* Better Auth
* JWT Access Token
* Refresh Token

## Database

### Primary Database

* PostgreSQL

### AI Knowledge Storage

* Vector Database

Suggested:

* PostgreSQL + pgvector


## Queue System

* Redis
* BullMQ

## AI Layer

* Open API

## Storage

* Cloudinary

## Quick response

* socket.io
---

# User Roles

## System Admin

Full system access.

Permissions:

* Manage users
* Manage subscriptions
* Manage plans
* View all pages
* View all orders
* Manage system settings
* View analytics

---

## System Manager

Operational management role.

Permissions:

* Review onboarding requests
* Monitor customer activities
* Manage support tickets
* View system reports
* Cannot modify system settings

---

## Page Owner

Customer role.

Permissions:

* Connect Facebook page
* Connect courier
* Manage products
* Manage orders
* Configure AI agent
* View analytics

---

# Subscription Plans

## Trial Plan

Duration:

* 3 Days or 7 Days

Features:

* Full access
* Limited Facebook pages

---

## Monthly Premium

Price:

1500 BDT

Features:

* Full access
* 1 Facebook Page
* AI Agent
* Order Management
* Courier Integration

---

## Yearly Premium

Regular Price:

18000 BDT

Discount Price:

15000 BDT

Features:

* Full access
* Priority Support

---

# Core User Flow

## Step 1

User Registration

↓

Login

↓

Dashboard

---

## Step 2

Connect Facebook Page

Required before using any feature.

System blocks all business modules until Facebook page is connected.

---

## Step 3

Facebook Analysis

System starts automatic page analysis.

Tasks:

* Analyze page profile
* Analyze posts
* Analyze comments
* Analyze page content
* Extract FAQs
* Detect business category

Estimated Time:

2-5 minutes

Dashboard Status:

"Analyzing Page..."

---

## Step 4

Add Products

User adds:

* Product Name
* Product Description
* Product Price
* Product Images
* Product Stock
* Product Variants

---

## Step 5

Knowledge Base Generation

System combines:

* Page Data
* Product Data

Creates AI Knowledge Base.

Stores embeddings in VectorDB.

---

## Step 6

Agent Activation

Status:

"Agent Ready"

User selects:

### Option A

Comment Automation Only

### Option B

Messenger Automation Only

### Option C

Comment + Messenger Automation

---

# Comment Automation Module

## Generic AI Replies

Customer Comment:

"Price?"

Agent Reply:

"Price is 1250 BDT."

---

## Keyword Trigger Automation

Example:

Campaign:

"Comment ARGENTINA to get 10% discount"

Customer:

ARGENTINA

System:

Auto send Messenger message.

Example:

"Congratulations! You received 10% discount."

---

# Messenger Automation Module

## AI Conversation

Customer:

"I want to order"

Agent collects:

* Name
* Phone
* Address
* Product
* Quantity

---

## Order Extraction

AI converts conversation into structured order.

Creates Order Record.

---

## Customer Response

Agent sends:

"We are processing your order. Our team will call you shortly for confirmation."

---

# Order Management Module

Order Status:

* New Order
* Pending Confirmation
* Confirmed
* Processing
* Courier Assigned
* Delivered
* Cancelled

---

# Inventory Management

Features:

* Stock Tracking
* Auto Stock Reduction
* Low Stock Alert

---

# Courier Integration Module

Supported Couriers:

* Steadfast
* Pathao Courier
* RedX

Flow:

Order Confirmed

↓

Create Courier Request

↓

Receive Tracking Number

↓

Update Order

---

# Backend Modules

src/modules

auth/

users/

roles/

subscriptions/

facebook/

products/

knowledge-base/

ai-agent/

comments/

messenger/

orders/

inventory/

courier/

analytics/

notifications/

admin/

---

# Event Architecture

Events:

PAGE_CONNECTED

PAGE_ANALYSIS_STARTED

PAGE_ANALYSIS_COMPLETED

PRODUCT_CREATED

AGENT_READY

COMMENT_RECEIVED

MESSAGE_RECEIVED

ORDER_CREATED

ORDER_CONFIRMED

COURIER_ASSIGNED

ORDER_DELIVERED

---

# Future Reserved Modules

ads/

campaigns/

audiences/

meta-marketing/

These modules will remain empty during MVP but architecture should support future integration.

---

# Success Criteria

A Facebook seller should be able to:

1. Connect Facebook page.
2. Add products.
3. Activate AI agent.
4. Automatically reply to comments.
5. Automatically reply to Messenger.
6. Automatically collect orders.
7. Manage orders from dashboard.
8. Send orders to courier.

Without manual customer support involvement.
