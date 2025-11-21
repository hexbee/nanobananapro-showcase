# Nano Banana Pro Showcase

A sophisticated, waterfall-style gallery designed to showcase AI-generated masterpieces created by **Nano Banana Pro**. This project features a dynamic, responsive interface with seamless image uploading and viewing capabilities.

## Features

- **Waterfall Gallery Layout**: A visually appealing masonry layout that adapts to different screen sizes, perfect for displaying images of varying aspect ratios.
- **Interactive Lightbox**: Click on any image to expand it into a focused view, complete with its description/title.
- **Seamless Uploading**:
  - Floating Action Button (FAB) to easily access the upload interface.
  - Drag-and-drop support or click-to-browse for selecting images.
  - Live image preview before submission.
  - Custom description/alt text input for each upload.
- **Backend Integration**:
  - Built with Node.js and Express.
  - Persistent storage of images in the local `upload/` directory.
  - Metadata (descriptions) stored in `upload/metadata.json`.
- **Responsive Design**: Optimized for both desktop and mobile viewing.

## Technologies Used

- **Frontend**: HTML5, CSS3 (Custom styling, no frameworks), JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **File Handling**: Multer (for handling `multipart/form-data`)
- **Fonts**: Google Fonts (Outfit)

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher recommended)
- npm (Node Package Manager)

## Installation

1.  **Clone the repository** (or navigate to the project directory):
    ```bash
    cd nanobananapro-showcase
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```
    This will install `express`, `multer`, and `cors`.

## Usage

1.  **Start the server**:
    ```bash
    node server.js
    ```
    The server will start running on port 3000.

2.  **Access the application**:
    Open your web browser and navigate to:
    [http://localhost:3000](http://localhost:3000)

3.  **Upload Images**:
    - Click the "+" button in the bottom right corner.
    - Drag and drop an image or click to select one.
    - Enter a description (optional).
    - Click "Add to Gallery".

## Project Structure

```
nanobananapro-showcase/
├── index.html          # Main frontend entry point
├── style.css           # Global styles and layout definitions
├── script.js           # Frontend logic (DOM manipulation, API calls)
├── server.js           # Express backend server
├── package.json        # Project dependencies and scripts
├── upload/             # Directory where uploaded images are stored
│   └── metadata.json   # JSON file storing image descriptions
└── README.md           # Project documentation
```

## API Endpoints

-   **GET `/api/images`**: Retrieves a list of all uploaded images with their metadata.
-   **POST `/api/upload`**: Endpoint to upload a new image. Expects `multipart/form-data` with an `image` file and optional `altText`.

## License

This project is open source and available under the [ISC License](LICENSE).
