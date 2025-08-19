# Food Delivery App - A Cloud-Native Microservices Project

This project is a complete, full-stack food delivery application built to demonstrate the core principles of cloud-native development, including microservices architecture, containerization, scalability, and modern deployment practices.

The application features a modern React frontend and a backend powered by four independent Node.js microservices, each with its own dedicated PostgreSQL database.

---

## 🚀 Features

* **Modern User Interface:** A responsive, card-based UI built with React for a seamless user experience.
* **Browse Restaurants:** View a list of all available restaurants on the main page.
* **View Menus:** Click on any restaurant to see its detailed menu, including item descriptions and prices.
* **Real-Time Ordering:** Add items to your cart and see the total update instantly.
* **Persistent Data:** All restaurant, menu, and order data is saved in dedicated PostgreSQL databases.

---

## 🏛️ Architecture

This application follows a **microservices architecture**, where each core business capability is handled by its own independent service.

* **Frontend:** A React single-page application, served by an Nginx web server that also acts as a reverse proxy to the backend services.
* **User Service:** Manages user data. (Currently basic, can be expanded).
* **Restaurant Service:** Manages restaurant information, menus, and search functionality.
* **Order Service:** Handles the creation and processing of new orders.
* **Notification Service:** A simple service responsible for handling notifications when an order is placed.

Each service that requires data persistence (`user-service`, `restaurant-service`, `order-service`) has its own **dedicated PostgreSQL database**, ensuring loose coupling and independent scalability.

---

## 🛠️ Tech Stack

* **Frontend:** React, Tailwind CSS
* **Backend:** Node.js, Express.js
* **Databases:** PostgreSQL
* **Containerization:** Docker, Docker Compose
* **Web Server / Proxy:** Nginx

---

## ⚙️ Running the Project Locally

### Prerequisites

* [Docker](https://www.docker.com/get-started)
* [Docker Compose](https://docs.docker.com/compose/install/)

### Step-by-Step Instructions

1.  **Clone the Repository**
    ```bash
    git clone <your-repository-url>
    cd food-delivery-app
    ```

2.  **Build and Run the Application**
    This single command will build the images for all services, start the containers, and set up the databases.
    ```bash
    docker-compose up --build
    ```
    The initial build, especially for the React frontend, may take a few minutes.

2.  **Access the Application**
    Once all the services are running, open your web browser and navigate to:
    **[http://localhost:8081](http://localhost:8081)**

4.  **Stopping the Application**
    To stop all running containers, press `Ctrl + C` in the terminal where the app is running, and then run:
    ```bash
    docker-compose down
    ```

---

## ☁️ Cloud Deployment Principles

This application is designed with the following cloud-native principles in mind:

* **Scalability:** Each microservice can be scaled independently. For example, if the `order-service` is under heavy load, we can scale it up without affecting the other services.
* **High Availability:** By running multiple instances of each container behind a load balancer (e.g., in a Kubernetes cluster), the application can remain available even if one instance fails.
* **Security:** The API Gateway pattern (implemented with Nginx) provides a single, secure entry point for all client requests. Further security can be added here (e.g., authentication, rate limiting).
* **Deployment:** The entire application is containerized, making it easy to deploy consistently across different environments using tools like Kubernetes.