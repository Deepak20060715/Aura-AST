import torch
import torch.nn as nn

from transformers import AutoModel, AutoTokenizer
from peft import LoraConfig, get_peft_model
from diffusers import StableDiffusionPipeline
from bitsandbytes import BitsAndBytesConfig


# -------------------------
# Transformer Model
# -------------------------
class TransformerClassifier(nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = AutoModel.from_pretrained("bert-base-uncased")

    def forward(self, x):
        return self.encoder(x)


# -------------------------
# CNN Model
# -------------------------
class CNNClassifier(nn.Module):
    def __init__(self):
        super().__init__()

        self.conv1 = nn.Conv2d(3, 32, 3)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        return self.pool(self.conv1(x))


# HuggingFace
tokenizer = AutoTokenizer.from_pretrained(
    "bert-base-uncased"
)

# LoRA
lora_config = LoraConfig(
    r=8,
    lora_alpha=16,
    target_modules=["query", "value"]
)

# PEFT
base_model = AutoModel.from_pretrained(
    "bert-base-uncased"
)

peft_model = get_peft_model(
    base_model,
    lora_config
)

# QLoRA
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True
)

# Stable Diffusion
sd_pipeline = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5"
)

# SDXL
sdxl_pipeline = StableDiffusionPipeline.from_pretrained(
    "stabilityai/stable-diffusion-xl-base-1.0"
)

# CUDA
device = torch.device("cuda")
peft_model.to(device)

print("Student AI Project Loaded")