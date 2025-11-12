# Cloudflare AI Internship Application
![demo](https://github.com/user-attachments/assets/4985b9bd-66a6-4beb-996f-af2e9b3bf6da)

This is my submission for the optional AI-powered application assignment. I built a full-stack, AI-powered RAG (Retrieval-Augmented Generation) assistant that answers questions about Cloudflare's own documentation.

The entire application is built and deployed on the Cloudflare stack.

### 🚀 Live Demos

* **Live Chat App:** `https://main.cloudflare-ai-assistant.pages.dev`
* **Backend Worker URL:** `cloudflare-ai-assistant.vansi-ganeshs.workers.dev`

### 🎬 Demo



*(**Recommendation:*** *Record a 10-second GIF of you asking "What are Cloudflare Workers?" and then the follow-up "how fast do they start?" and embed it here. This is the fastest way to show your project works.*)

---

## ✅ Assignment Checklist: Technical Stack

I successfully implemented all four required components using the recommended Cloudflare services:

* **1. LLM (Workers AI):**
    * `@cf/meta/llama-3-8b-instruct` is used for generating chat responses.
    * `@cf/baai/bge-small-en-v1.5` is used for creating vector embeddings for the RAG workflow.

* **2. Workflow / Coordination (Workers):**
    * A **Cloudflare Worker** acts as the main API backend. It receives user queries, orchestrates the RAG workflow (embedding the query, querying Vectorize, building the prompt), and forwards the request to the correct Durable Object.

* **3. User Input (Pages):**
    * A **Cloudflare Pages** site, built with React and TypeScript, provides the real-time chat interface.

* **4. Memory / State (Durable Objects & Vectorize):**
    * **Durable Objects** are used for **conversational memory**. Each user's chat session is stored in a unique Durable Object instance, allowing the AI to understand the context of follow-up questions.
    * **Cloudflare Vectorize** is used for **knowledge memory**. It stores the vector embeddings of the Cloudflare documentation, allowing the RAG workflow to find relevant context.

---

## 🛠️ How to Run Locally

This project is a monorepo containing the `backend` Worker and the `frontend` React app. You will need two terminals open.

**Important:** You must use **Node.js v20** (e.g., by running `nvm use 20`).

### Terminal 1: Backend (Worker)

1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the local development server:
    ```bash
    wrangler dev
    ```
    (This runs in remote mode by default to connect to your live AI and Vectorize bindings). The backend will be available at `http://localhost:8787`.

### Terminal 2: Frontend (Pages)

1.  Navigate to the frontend folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the local development server:
    ```bash
    npm run dev
    ```
    The frontend will be available at `http://localhost:5173`.

---

## 📂 Project Structure
/
|-- /backend/       # Cloudflare Worker, Durable Object, and RAG logic
|   |-- src/
|   |   |-- index.ts      # Main Worker (router & Durable Object class)
|   |-- docs/             # Source documentation for RAG
|   |-- wrangler.jsonc    # Backend configuration
|
|-- /frontend/      # React + TypeScript frontend
|   |-- src/
|   |   |-- App.tsx     # Main chat UI and logic
|   |-- package.json
|
|-- .gitignore      # Monorepo gitignore
|-- README.md       # This file
