import torch
import torch.nn as nn
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms, models

BATCH_SIZE = 32
NUM_EPOCHS = 25
LEARNING_RATE = 1e-4
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

train_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomRotation(degrees=15),
    transforms.ColorJitter(brightness=0.1, contrast=0.1),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

test_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

def load_data(data_dir="./dataset"):
    full_dataset = datasets.ImageFolder(root=data_dir, transform=train_transforms)
    total_count = len(full_dataset)
    train_count = int(0.80 * total_count)
    test_count = total_count - train_count

    train_subset, test_subset = random_split(
        full_dataset, [train_count, test_count],
        generator=torch.Generator().manual_seed(42)
    )
    return DataLoader(train_subset, batch_size=BATCH_SIZE, shuffle=True), DataLoader(test_subset, batch_size=BATCH_SIZE, shuffle=False)

def build_resnet_model():
    model = models.resnet50(weights=models.ResNet50_Weights.DEFAULT)
    in_features = model.fc.in_features
    model.fc = nn.Sequential(
        nn.Dropout(p=0.3),
        nn.Linear(in_features, 2)  # [0: Real, 1: AI-Generated]
    )
    return model.to(DEVICE)

if __name__ == "__main__":
    model = build_resnet_model()
    print("ResNet-50 ready for 80/20 train/test classification.")