import tensorflow as tf
import tensorflow_hub as hub
import numpy as np
import os
import json
from PIL import Image

# Folder containing your poster folders
DATASET_DIR = "dataset"
OUTPUT_FILE = "poster_embeddings.json"

# Load MobileNet V2 from TensorFlow Hub
model = tf.keras.applications.MobileNetV2(weights='imagenet', include_top=False, pooling='avg', input_shape=(224,224,3))

def load_and_preprocess(img_path):
    img = Image.open(img_path).convert('RGB')
    img = img.resize((224,224))
    img_array = np.array(img)/255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

embeddings_data = []

for poster_folder in os.listdir(DATASET_DIR):
    folder_path = os.path.join(DATASET_DIR, poster_folder)
    if os.path.isdir(folder_path):
        for img_file in os.listdir(folder_path):
            if img_file.endswith(".jpg"):
                img_path = os.path.join(folder_path, img_file)
                img_array = load_and_preprocess(img_path)
                embedding = model.predict(img_array)[0].tolist()
                embeddings_data.append({
                    "poster": poster_folder,
                    "embedding": embedding
                })

# Save all embeddings to JSON
with open(OUTPUT_FILE, "w") as f:
    json.dump(embeddings_data, f)

print(f"Saved embeddings for all posters to {OUTPUT_FILE}")