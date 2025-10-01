import os
from PIL import Image

# Path to your posters folder
POSTERS_FOLDER = "D:/Projects/V3.0/dataset"

# Maximum width/height for thumbnails
MAX_WIDTH = 200
MAX_HEIGHT = 200

# Optional: save resized images in a "thumbs" subfolder to keep originals
SAVE_IN_SUBFOLDER = True
THUMBS_FOLDER_NAME = "thumbs"

# Loop through all poster folders
for poster_number in os.listdir(POSTERS_FOLDER):
    poster_path = os.path.join(POSTERS_FOLDER, poster_number)
    if not os.path.isdir(poster_path):
        continue

    # Determine save folder
    save_folder = poster_path
    if SAVE_IN_SUBFOLDER:
        save_folder = os.path.join(poster_path, THUMBS_FOLDER_NAME)
        os.makedirs(save_folder, exist_ok=True)

    # Loop through all jpg images
    for filename in os.listdir(poster_path):
        if filename.lower().endswith(".jpg") or filename.lower().endswith(".jpeg"):
            img_path = os.path.join(poster_path, filename)
            img = Image.open(img_path)
            img.thumbnail((MAX_WIDTH, MAX_HEIGHT))  # Resize keeping aspect ratio
            save_path = os.path.join(save_folder, filename)
            img.save(save_path)
            print(f"Saved resized image: {save_path}")

print("All images resized!")