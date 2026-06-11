# AppCommerce Automation

# RAG Pipeline Design v1.0

## Goal

Create an AI Agent that answers customers using:

- Facebook Page Data
- Product Data
- Business Policies
- FAQ Data
- Manual Training Data

without fine-tuning any LLM.

---

# Architecture

Data Sources

↓

Knowledge Extraction

↓

Chunking

↓

Embedding

↓

Vector Storage

↓

Retrieval

↓

open AI

↓

Response

---

# Knowledge Sources

## Source 1

Business Configuration

Priority: Highest

Examples:

- Business Name
- Delivery Charge
- Delivery Time
- Return Policy
- Exchange Policy

---

## Source 2

Product Catalog

Examples:

- Product Name
- Product Description
- Price
- Stock
- Variants

---

## Source 3

Facebook Page Analysis

Examples:

- About Section
- Page Description
- Page Category
- Previous Posts

---

## Source 4

FAQ Training

Examples:

Question:
Delivery charge koto?

Answer:
Dhaka 70 taka.

---

## Source 5

Manual Training

Owner teaches AI manually.

Question:
Wholesale available?

Answer:
Currently wholesale unavailable.

---

# Knowledge Priority

1. Manual Training

2. Business Configuration

3. Product Data

4. FAQ Data

5. Facebook Page Analysis

Never reverse this order.

---

# Ingestion Pipeline

Page Connected

↓

PAGE_ANALYSIS_COMPLETED

↓

Extract Knowledge

↓

Create Chunks

↓

Generate Embeddings

↓

Store Vector DB

---

# Product Pipeline

PRODUCT_CREATED

↓

PRODUCT_UPDATED

↓

embedding.queue

↓

Generate Embedding

↓

Store Vector

---

# Manual Training Pipeline

Owner Creates FAQ

↓

TRAINING_CREATED

↓

embedding.queue

↓

Generate Embedding

↓

Store Vector

---

# Chunking Strategy

## Business Rules

One Rule = One Chunk

Example:

Delivery Charge:
Dhaka 70 taka

Chunk 1

---

Return Policy:
7 Days Replacement

Chunk 2

---

## Product Data

One Product = One Chunk

Example:

Premium Panjabi

Price 1450

Sizes M L XL

Stock 20

Chunk 1

---

## FAQ

One FAQ Pair = One Chunk

Question:
Delivery charge?

Answer:
Dhaka 70 taka

Chunk 1

---

# Embedding Structure

metadata:

organization_id

page_id

source_type

source_id

priority

created_at

---

# Vector Database

Recommended:

PostgreSQL + pgvector

Reason:

Single Database

Lower Cost

Easy Deployment

MVP Friendly

---

# Retrieval Pipeline

Customer Question

↓

MESSAGE_RECEIVED

↓

AI Worker

↓

Generate Query Embedding

↓

Vector Search

Top K = 5

↓

Retrieve Chunks

↓

Build Context

↓

open AI

↓

Generate Answer

↓

Send Response

---

# Context Builder

Customer Question:

Delivery charge koto?

Retrieved:

Business Policy

FAQ

Previous Relevant Answer

↓

Context Builder

↓

Prompt

↓

open AI

---

# Prompt Structure

System Role

Business Rules

Relevant Products

Relevant FAQs

Customer Question

Generate Answer

Only using supplied information.

If information unavailable:

Ask customer for clarification.

Never invent answers.

---

# Hallucination Prevention

AI MUST:

Use retrieved knowledge only.

If answer unavailable:

Respond:

"আমি এই তথ্যটি নিশ্চিতভাবে জানি না। একজন প্রতিনিধির সাথে আপনাকে যুক্ত করছি।"

Never guess.

---

# Human Handoff Trigger

Conditions:

Low Confidence

Missing Product

Missing Policy

Repeated Customer Confusion

↓

HUMAN_HANDOFF_REQUIRED

---

# Future Knowledge Sources

V2

Conversation Learning

Order History

Customer Preferences

---

V3

Meta Ads Data

Campaign Data

Lead Data

---

# Tables Used

knowledge_base_documents

products

facebook_pages

ai_agent_configs

customers

messages

---

# Final RAG Flow

Page Data

Products

FAQs

Business Rules

Manual Training

↓

Chunking

↓

Embedding

↓

pgvector

↓

Retrieval

↓

Context Builder

↓

open AI

↓

Customer Response

No Fine-Tuning Required

Pure RAG Architecture
