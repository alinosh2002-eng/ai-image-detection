import os
import glob
import cv2
import numpy as np
from PIL import Image
import imagehash
from tqdm import tqdm

TARGET_SIZE = (224, 224)
NORMALIZATION_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
NORMALIZATION_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

def is_valid_image(filepath):
    try:
        with Image.open(filepath) as img:
            img.verify()
        cv_img = cv2.imread(filepath)
        return cv_img is not None and cv_img.size > 0
    except Exception:
        return False

def preprocess_single_image(filepath, target_size=TARGET_SIZE):
    img_bgr = cv2.imread(filepath)
    if img_bgr is None:
        raise ValueError(f"Could not load image: {filepath}")
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    resized = cv2.resize(img_rgb, target_size, interpolation=cv2.INTER_CUBIC)
    normalized = resized.astype(np.float32) / 255.0
    standardized = (normalized - NORMALIZATION_MEAN) / NORMALIZATION_STD
    return np.transpose(standardized, (2, 0, 1))

def clean_and_deduplicate_dataset(raw_dir, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    seen_hashes = set()
    corrupted_count, duplicate_count, processed_count = 0, 0, 0
    image_paths = glob.glob(os.path.join(raw_dir, "**/*.*"), recursive=True)

    for path in tqdm(image_paths, desc="Preprocessing"):
        ext = os.path.splitext(path)[1].lower()
        if ext not in ['.jpg', '.jpeg', '.png'] or not is_valid_image(path):
            corrupted_count += 1
            continue
        try:
            with Image.open(path) as pil_img:
                h = imagehash.dhash(pil_img)
            if h in seen_hashes:
                duplicate_count += 1
                continue
            seen_hashes.add(h)
            img = cv2.imread(path)
            resized = cv2.resize(img, TARGET_SIZE, interpolation=cv2.INTER_CUBIC)
            cv2.imwrite(os.path.join(output_dir, f"img_{processed_count:06d}.jpg"), resized)
            processed_count += 1
        except Exception:
            corrupted_count += 1

    print(f"Done. Removed {corrupted_count} corrupted, {duplicate_count} duplicates. Valid: {processed_count}")

if __name__ == "__main__":
    print("Dataset Preprocessing Pipeline Ready.")