# JavaScript Image Recognition Demo

Browser-based image classification using TensorFlow.js and MobileNet. Includes Cloudinary integration for optimized image delivery and preprocessing.

## Quick Start

No build tools needed. Open `index.html` in your browser.

```bash
git clone https://github.com/graeme10142/js-image-recognition-demo.git
cd js-image-recognition-demo
open index.html
```

Or use a local server (recommended for file uploads):

```bash
python -m http.server 8000
# Visit http://localhost:8000
```

## What's Included

| Demo | Description |
|------|-------------|
| **Image Classification** | Classify any image using MobileNet (1,000 categories) |
| **File Upload** | Select local images for instant classification |
| **URL Classification** | Classify images from any public URL |
| **Cloudinary Transforms** | See how preprocessing affects recognition |
| **Confidence Filtering** | Adjust threshold to filter weak predictions |

## How It Works

1. **Load Model**: MobileNet (~17MB) downloads and caches in your browser
2. **Select Image**: Upload a file, enter a URL, or use sample images
3. **Classify**: Model analyzes pixel data and returns predictions
4. **View Results**: Top predictions shown with confidence percentages

## File Structure

```
js-image-recognition-demo/
├── index.html      # Main demo page
├── styles.css      # Clean UI styling
├── script.js       # TensorFlow.js + MobileNet logic
└── README.md       # You're here
```

## Using with Cloudinary

Sample images use Cloudinary's demo cloud. For your own images:

1. [Sign up free](https://cloudinary.com/users/register/free)
2. Upload images to your Media Library
3. Use URLs like: `https://res.cloudinary.com/YOUR_CLOUD/image/upload/IMAGE.jpg`

### Transformations for Better Recognition

Standardize inputs to improve accuracy:

```
w_224,h_224,c_fill    # Resize to MobileNet's expected size
g_auto                # Smart crop focusing on subject
q_auto                # Optimize quality
e_improve             # Auto-enhance lighting/contrast
```

Example optimized URL:
```
https://res.cloudinary.com/demo/image/upload/w_224,h_224,c_fill,g_auto,q_auto/sample.jpg
```

## Model Details

**MobileNet v2**
- Size: ~17MB (cached after first load)
- Categories: 1,000 ImageNet classes
- Input: 224×224 RGB images
- Output: Top predictions with confidence scores

### Confidence Scores

- **> 80%**: Strong prediction, likely correct
- **50-80%**: Moderate confidence, probably correct
- **< 50%**: Weak prediction, may be incorrect

## Browser Support

- Chrome 60+ ✓
- Firefox 55+ ✓
- Safari 12+ ✓
- Edge 79+ ✓

Requires WebGL for GPU acceleration. Falls back to CPU if unavailable (slower).

## Performance Tips

- Load the model once, reuse for all classifications
- Use Cloudinary transforms to deliver pre-sized images
- First classification is slowest (model warmup)
- Subsequent classifications run in ~100-500ms

## Common Issues

**CORS Errors**: Images from external URLs need `crossOrigin = 'anonymous'`. Cloudinary URLs work by default.

**Model Not Loading**: Check your internet connection. The model downloads from jsDelivr CDN.

**Slow Performance**: Ensure WebGL is enabled. Check `chrome://gpu` in Chrome.

## License

MIT — use freely in your projects.

## Resources

- [TensorFlow.js](https://www.tensorflow.org/js)
- [MobileNet Model](https://github.com/tensorflow/tfjs-models/tree/master/mobilenet)
- [Cloudinary Image Transformations](https://cloudinary.com/documentation/image_transformations)
- [Cloudinary AI Add-ons](https://cloudinary.com/addons)
