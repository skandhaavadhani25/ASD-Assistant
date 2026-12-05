# **App Name**: EmotionAlly

## Core Features:

- Image Upload and Analysis: Allows users to upload an image, detects the face, estimates age using DeepFace, and predicts emotion using DeepFace's built-in emotion detection. A recommended activity is suggested based on the detected emotion.
- Age Detection: Utilizes the DeepFace library to estimate the age of the person in the uploaded image.
- Emotion Prediction: Employs the DeepFace library to predict the primary emotion (happy, sad, angry, neutral) present in the image, returning both the predicted label and its confidence score.  DeepFace handles model loading and prediction.
- Activity Recommendation: Suggests a relevant activity (drawing or breathing exercise) based on the predicted emotion. Uses simple decision logic to guide users towards suitable self-soothing techniques.
- Interactive Drawing Tool: Provides a simple HTML5 canvas for users to express themselves creatively. Users can clear their drawings and save them to the server, promoting a sense of accomplishment and emotional release. Saved images are stored with timestamped filenames.
- Guided Breathing Exercise: Features a breathing exercise page with a guided animation and a timer. Helps users regulate their breathing and calm down when experiencing negative emotions, providing a practical coping mechanism.
- Interaction Logging: Optionally logs each user interaction (timestamp, predicted age, emotion, confidence, saved image) to a CSV file, providing valuable data for monitoring trends and potential improvements to the application.

## Style Guidelines:

- Primary color: Soft blue (#A0D2EB), offering a sense of calmness and reassurance.
- Background color: Light grey (#F0F0F0) to create a neutral and unobtrusive backdrop.
- Accent color: Warm yellow (#FFD700) to highlight important elements like buttons and notifications.
- Body and headline font: 'PT Sans' for a modern yet approachable feel.
- Use simple, clear icons that are easily understandable, with consistent styling across the app. Icons related to emotions and activities should be intuitive.
- Maintain a clean and intuitive layout across all pages. Use a grid system for consistency. Ensure that elements are well-spaced and easy to find. Content should be readable and accessible on various screen sizes.
- Incorporate subtle animations, such as fade-in effects and smooth transitions, to enhance the user experience without being distracting. Animations should provide feedback to user actions.