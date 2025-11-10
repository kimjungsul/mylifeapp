# **App Name**: My Life App

## Core Features:

- User Authentication and Role Management: Manage user authentication and roles (admin, premium, general).
- Category Management with Memory Focus: Manage categories with a focus on past memories.
- Record Creation and Editing: Create and edit photo and text records.
- Data Persistence with Firestore: Persistently store data using Firebase Firestore.
- Role-Based UI and Access Control: Change the UI and control access permissions based on roles.
- AI-Powered Memoir Generation: Generate life memoirs using the Gemini API; uses it as a tool to decide when to include information.
- Automatic Example Record Generation: Automatically generate and modify/delete example records for each category.
- Admin Account Promotion: Promote a logged-in account to 'full administrator'.
- Voice Recording and Storage: Add voice recording and storage functionality.
- Dummy Photo Addition to Examples: Add dummy photos to each example record.
- Subtopics for Each Category: Add subtopics for each category.

## Style Guidelines:

- HTML, Tailwind CSS for UI and styling
- JavaScript (ES Modules) for application logic.
- Firebase Authentication for user login, logout, and status management.
- Firebase Firestore for storing structured data.
- Firebase Storage for storing media files.
- Google Gemini API to generate memoirs.
- Web MediaRecorder API to record audio.