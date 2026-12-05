import torch
import torch.nn as nn
from torchvision import models

def build_efficientnet_model():
    model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.DEFAULT)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.4),
        nn.Linear(in_features, 2)
    )
    return model

def inference_sample(model, image_tensor):
    model.eval()
    with torch.no_grad():
        logits = model(image_tensor)
        probabilities = torch.softmax(logits, dim=1)
        confidence, predicted_idx = torch.max(probabilities, 1)
        class_label = "AI-Generated" if predicted_idx.item() == 1 else "Real"
        return {"prediction": class_label, "confidence": round(confidence.item() * 100.0, 2)}