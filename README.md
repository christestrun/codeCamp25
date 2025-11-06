# 🚀 codeCamp25

A web application built with .NET 9 and Blazor for the Code Camp 25 event. This project serves as a clean, modern starting point for building interactive web applications.

---

## ✨ Features

*   **Modern .NET 9 Stack:** Built on the latest long-term support version of .NET.
*   **Blazor Web App:** Utilizes the flexible Blazor model for interactive server-side UI.
*   **API Integration:** Demonstrates integration with external APIs like Azure Maps.
*   **Clean Architecture:** A minimal, well-structured solution ready for new features.
*   **Developer-Ready:** Includes settings for local development and a comprehensive `.gitignore`.

---

## 🛠️ Technology Stack

*   **Framework:** .NET 9
*   **UI:** Blazor Web App
*   **Language:** C#
*   **APIs:** Azure Maps
*   **IDE:** Visual Studio Code

---

## 🏁 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You must have the following tools installed on your machine:

| Tool | Purpose |
| :--- | :--- |
| **.NET 9 SDK** | Core development platform |
| **Visual Studio Code** | Code editor |

### Installation and Setup

1.  **Clone the repository**
    ```bash
    git clone https://github.com/christestrun/codeCamp25.git
    cd codeCamp25
    ```

2.  **Configure User Secrets (for Azure Maps)**
    * This project requires an Azure Maps subscription key to function.
    * In a terminal at the project root, run the following command, replacing `YOUR_KEY` with your actual key:
    ```bash
    dotnet user-secrets set "AzureMaps:SubscriptionKey" "YOUR_KEY"
    ```

3.  **Restore Dependencies**
    *   Open the project folder in a terminal and run the following command to download all required packages:
    ```bash
    dotnet restore
    ```

4.  **Run the Application**
    *   You can run the application in two ways:

    *   **A) From the terminal:**
        ```bash
        dotnet run
        ```
    *   **B) Using the VS Code Debugger (Recommended):**
        *   Simply press **F5** in Visual Studio Code.

    *   The application will be available at the URLs listed in the terminal (e.g., `https://localhost:7123`).

---

## 📂 Project Structure

A brief overview of the key folders in this project:

*   **/Components**: Contains all Blazor components, which are the building blocks of the UI.
    *   **/Layout**: Holds the main layout components like the navigation menu and main layout.
    *   **/Pages**: Contains the routable pages of the application.
*   **/Data**: Contains all data-related classes, including the Entity Framework Core `ApplicationDbContext` and data models.
*   **/wwwroot**: The public-facing root for static assets like CSS, JavaScript, and images.
*   **Program.cs**: The main entry point of the application where services and middleware are configured.
*   **appsettings.json**: The base configuration file for the application.

## 📜 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.