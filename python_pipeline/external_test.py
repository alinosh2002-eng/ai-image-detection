import os
import csv
import torch
import torch.nn as nn
from PIL import Image
from pillow_heif import register_heif_opener
register_heif_opener()
from torchvision import models, transforms

# ==============================
# 1. Paths and settings
# ==============================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(BASE_DIR, "efficientnet_b0_best.pth")
AI_DIR = os.path.join(BASE_DIR, "AI")
REAL_DIR = os.path.join(BASE_DIR, "Real" , "Real")

OUTPUT_FILE = os.path.join(BASE_DIR, "external_test_results.csv")

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# ==============================
# 2. Image preprocessing
# ==============================

eval_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# ==============================
# 3. Build EfficientNet-B0
# ==============================

def build_efficientnet_model():
    model = models.efficientnet_b0(weights=None)

    in_features = model.classifier[1].in_features

    model.classifier = nn.Sequential(
        nn.Dropout(p=0.4),
        nn.Linear(in_features, 2)
    )

    return model

# ==============================
# 4. Load trained checkpoint
# ==============================

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

model = build_efficientnet_model()

checkpoint = torch.load(
    MODEL_PATH,
    map_location=DEVICE,
    weights_only=True
)

if isinstance(checkpoint, dict):
    if "state_dict" in checkpoint:
        checkpoint = checkpoint["state_dict"]
    elif "model_state_dict" in checkpoint:
        checkpoint = checkpoint["model_state_dict"]

# Handle DataParallel checkpoints
checkpoint = {
    key.replace("module.", "", 1) if key.startswith("module.") else key: value
    for key, value in checkpoint.items()
}

model.load_state_dict(checkpoint)
model.to(DEVICE)
model.eval()

print("EfficientNet-B0 model loaded successfully!")
print("Device:", DEVICE)

# ==============================
# 5. Test images
# ==============================

image_extensions = (".jpg", ".jpeg", ".png", ".bmp", ".webp", ".heic")

test_folders = [
    (REAL_DIR, "Real", 0),
    (AI_DIR, "AI-Generated", 1)
]

results = []

for folder_path, true_label, true_index in test_folders:

    if not os.path.isdir(folder_path):
        raise FileNotFoundError(f"Folder not found: {folder_path}")

    image_names = sorted(os.listdir(folder_path))

    valid_images = [
        name for name in image_names
        if name.lower().endswith(image_extensions)
    ]

    print(f"\nTesting {true_label}: {len(valid_images)} images")

    for image_name in valid_images:

        image_path = os.path.join(folder_path, image_name)

        try:
            image = Image.open(image_path).convert("RGB")
            image_tensor = eval_transforms(image).unsqueeze(0).to(DEVICE)

            with torch.no_grad():
                logits = model(image_tensor)
                probabilities = torch.softmax(logits, dim=1)

                confidence, predicted_index = torch.max(
                    probabilities, dim=1
                )

            predicted_index = predicted_index.item()

            predicted_label = (
                "AI-Generated" if predicted_index == 1 else "Real"
            )

            confidence_value = confidence.item() * 100

            correct = predicted_index == true_index

            results.append({
                "Image": image_name,
                "Actual": true_label,
                "Prediction": predicted_label,
                "Confidence (%)": round(confidence_value, 2),
                "Result": "Correct" if correct else "Incorrect"
            })

            print(
                f"{image_name} | "
                f"Actual: {true_label} | "
                f"Predicted: {predicted_label} | "
                f"Confidence: {confidence_value:.2f}%"
            )

        except Exception as error:
            print(f"Could not process {image_name}: {error}")

# ==============================
# 6. Calculate results
# ==============================

if not results:
    raise RuntimeError("No images were tested. Check the image folders.")

total = len(results)
correct_total = sum(
    1 for item in results if item["Result"] == "Correct"
)
incorrect_total = total - correct_total

accuracy = (correct_total / total) * 100

print("\n========== EXTERNAL TEST RESULTS ==========")
print("Total images:", total)
print("Correct predictions:", correct_total)
print("Incorrect predictions:", incorrect_total)
print(f"Overall accuracy: {accuracy:.2f}%")

for actual_class in ["Real", "AI-Generated"]:

    class_results = [
        item for item in results
        if item["Actual"] == actual_class
    ]

    class_correct = sum(
        1 for item in class_results
        if item["Result"] == "Correct"
    )

    class_total = len(class_results)

    class_accuracy = (
        (class_correct / class_total) * 100
        if class_total > 0 else 0
    )

    print(
        f"{actual_class}: "
        f"{class_correct}/{class_total} correct "
        f"({class_accuracy:.2f}%)"
    )

# ==============================
# 7. Save detailed results
# ==============================

with open(OUTPUT_FILE, "w", newline="", encoding="utf-8-sig") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=[
            "Image",
            "Actual",
            "Prediction",
            "Confidence (%)",
            "Result"
        ]
    )

    writer.writeheader()
    writer.writerows(results)

print("\nDetailed results saved to:")
print(OUTPUT_FILE)