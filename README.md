# Food Delivery App - A Cloud-Native Microservices Project

This project is a complete, full-stack food delivery application built to demonstrate the core principles of cloud-native development, including microservices architecture, containerization, scalability, and modern deployment practices.

The application features a modern React frontend and a backend powered by four independent Node.js microservices, each with its own dedicated PostgreSQL database.

---

## 🚀 Features

* **Modern User Interface:** A responsive, card-based UI built with React and Tailwind CSS for a seamless user experience.
* **Secure Authentication:** Full user registration and login system using JSON Web Tokens (JWT) for secure API access.
* **Browse Restaurants & Menus:** View a list of restaurants with images, and click to see detailed menus.
* **Real-Time Ordering & Notifications:** Add items to your cart and receive instant UI notifications upon placing an order via WebSockets.
* **Order History:** View a complete history of all past orders.

---

## 🏛️ Architecture

This application follows a **microservices architecture**, where each core business capability is handled by its own independent service.

* **Frontend:** A React single-page application, served by an Nginx web server that also acts as a reverse proxy to the backend services.
* **User Service:** Manages user registration and login, issuing JWTs.
* **Restaurant Service:** Manages restaurant information, menus, and images.
* **Order Service:** Handles the creation and retrieval of orders, secured by JWT.
* **Notification Service:** A WebSocket server that consumes messages from a queue and pushes real-time notifications to the UI.

Communication between the `order-service` and `notification-service` is **asynchronous** via a RabbitMQ message queue, making the system resilient and scalable.

---

## 🛠️ Tech Stack

* **Frontend:** React, Tailwind CSS
* **Backend:** Node.js, Express.js
* **Databases:** PostgreSQL
* **Message Queue:** RabbitMQ
* **Containerization:** Docker, Docker Compose
* **Web Server / Proxy:** Nginx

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
* **High Availability:** BBy running multiple instances of each container (as defined in the Kubernetes manifests), the application can remain available even if one instance fails. Kubernetes will automatically manage traffic and restart failed containers.
* **Security:** The API Gateway pattern (implemented with Nginx) provides a single entry point for all client requests. All critical backend endpoints are secured and require a valid JSON Web Token (JWT) for access.
* **Deployment:** The entire application is containerized with Docker, making it easy to deploy consistently. For local development, it runs with a single docker-compose command. For a production cloud environment, a complete set of Kubernetes manifests are provided in the k8s/ directory.