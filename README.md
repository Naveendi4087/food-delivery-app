# EpicEats - A Cloud-Native Microservices Platform

EpicEats is a comprehensive, full-stack food delivery application engineered to demonstrate core cloud-native principles, including microservices architecture, event-driven communication, container orchestration, and high availability.

The system features a modern React frontend and a backend powered by five independent Node.js microservices, each optimized for scalability and secured for production environments.

---

## 🚀 Features

* **Modern User Interface:** Responsive, card-based UI built with React and Tailwind CSS.
* **Secure Authentication:** User lifecycle management and registration using JSON Web Tokens (JWT).
* **Dynamic Restaurant Discovery:** Dynamic cuisine filtering and detailed menu management.
* **Real-Time Payment Workflow:** Integrated simulated payment processing microservice.
* **Event-Driven Notifications:** Instant order status updates via WebSockets and RabbitMQ.
* **Persistent Order History:** Snapshot-based order tracking to ensure historical price accuracy.

---

## 🏛️ Architecture

The application follows a **Decoupled Microservices Architecture**, where business logic is separated into independent services:

* **Frontend:** React SPA served by Nginx, acting as the primary entry point.
* **User Service:** Handles identity management and JWT issuance.
* **Restaurant Service:** Manages catalogs, cuisines, and menu metadata.
* **Order Service:** Orchestrates order creation and state management.
* **Payment Service:** Processes simulated transactions and emits success events.
* **Notification Service:** Consumes RabbitMQ events to push real-time WebSocket alerts.

**Asynchronous Communication:** The system uses **RabbitMQ** to decouple the `payment-service` from the `order-service` and `notification-service`, ensuring eventual consistency and system resilience.

---

## 🛠️ Tech Stack

* **Frontend:** React, Tailwind CSS
* **Backend:** Node.js, Express.js
* **Orchestration:** Kubernetes (K8s)
* **Databases:** PostgreSQL (4 Dedicated Instances)
* **Message Broker:** RabbitMQ
* **API Gateway:** Nginx Ingress Controller

---

## ⚙️ Running the Project Locally

### Prerequisites

* [Docker](https://www.docker.com/get-started)
* [Docker Compose](https://docs.docker.com/compose/install/)

### Step-by-Step Instructions

1.  **Clone the Repository**
    
2.  **Clear Old Data (Optional but Recommended for First Run)**
    If you have run the project before and want a fresh start, you must remove the old Docker volumes.
    ```bash
    docker-compose down
    docker volume rm food-delivery-app_user-data food-delivery-app_restaurant-data food-delivery-app_order-data
    ```

3.  **Build and Run the Application**
    This single command will build the images for all services, start the containers, and set up the databases.
    ```bash
    docker-compose up --build
    ```

4.  **Access the Application**
    Once all services are running, open your web browser and navigate to:
    **[http://localhost:8081](http://localhost:8081)**

5.  **Stopping the Application**
    To stop all running containers, press `Ctrl + C` in the terminal where the app is running, and then run:
    ```bash
    docker-compose down
    ```
---

## ☁️ Cloud Deployment Principles

This application is designed with the following cloud-native principles in mind:

* **Scalability:** Each microservice can be scaled independently. For example, if the `order-service` is under heavy load, we can scale it up without affecting the other services. s. The provided Kubernetes deployment files are pre-configured to run multiple instances of each service.
* **High Availability:** By running multiple instances of each container (as defined in the Kubernetes manifests), the application can remain available even if one instance fails. Kubernetes will automatically manage traffic and restart failed containers.
* **Security:** The API Gateway pattern (implemented with Nginx) provides a single entry point for all client requests. All critical backend endpoints are secured and require a valid JSON Web Token (JWT) for access.
* **Deployment:** The entire application is containerized with Docker, making it easy to deploy consistently. For local development, it runs with a single docker-compose command. For a production cloud environment, a complete set of Kubernetes manifests are provided in the k8s/ directory.

## ☸️ Professional Deployment (Kubernetes)

This project is engineered for production-grade orchestration using **Kubernetes**. It utilizes a Declarative Deployment strategy to manage scalability and high availability.

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) with **Kubernetes Enabled**
* `kubectl` CLI
* NGINX Ingress Controller

### One-Command Production Setup
To deploy the entire ecosystem, including 6 microservices, 4 PostgreSQL databases, RabbitMQ, and the Nginx Ingress Controller.

1. **Build updated images with standardized /api routes**
2. **Deploy infrastructure (Secrets must be applied first)**
```bash
kubectl apply -f k8s/secrets.yaml  
kubectl apply -f k8s/
 ```
3. **Access the Application** : Navigate to
    **[http://localhost](http://localhost)**