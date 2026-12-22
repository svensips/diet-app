# Photo model

Names the food in a photo. It runs on the phone and is used by `src/photo`.

| File | Contents |
| --- | --- |
| `model.txt` | The ONNX model with 8-bit weights, as base64 text because a Claude artifact serves no `.onnx` files |
| `model.json` | The class names in order, the chance from which the model counts as sure, and the photo size |
| `runtime.wasm` | ONNX Runtime Web (MIT). Not in the repository: the build copies it from `node_modules` |

It is [ViT-S/16 by Google](https://github.com/google-research/vision_transformer) (Apache 2.0, trained on ImageNet-21k). The last half was trained further on 28,087 photos from [Open Images V7](https://storage.googleapis.com/openimages/web/factsfigures_v7.html), in 90 classes (12 rarer foods were left out for lack of photos). Google lists those photos as CC BY 2.0 and the labels as CC BY 4.0.

Results on 2,957 other photos from Open Images, on 22 December 2026:

| | |
| --- | --- |
| Loose food named correctly | 82% |
| Loose food for which the model is sure | 69% |
| Correct when it is sure | 97% |
| Other photos wrongly named as loose food | 1.4% |

Many of these photos show plants, dishes or several foods, and some labels are wrong. Photos taken in a kitchen can score differently.
