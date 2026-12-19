import { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const PRESET_SAMPLES = [
  '/images/pink-cardigan.jpg',
  '/images/cobalt-tote.jpg',
  '/images/flower-bouquet.jpg',
  '/images/ivory-cardi.jpg',
  '/images/bucket-hat.jpg',
  '/images/plush-bunny.jpg',
];

function compressImageToDataUrl(file, maxSize = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ImageUploader({
  label = 'Upload Image',
  value,
  onChange,
  multiple = false,
  values = [],
  onChangeMultiple,
}) {
  const inputRef = useRef(null);
  const [processing, setProcessing] = useState(false);
  const { addToast } = useStore();

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setProcessing(true);
    try {
      const maxDim = multiple ? 600 : 720;
      const dataUrls = await Promise.all(
        Array.from(files).map((file) => compressImageToDataUrl(file, maxDim, 0.72))
      );
      if (multiple && onChangeMultiple) {
        onChangeMultiple([...values, ...dataUrls]);
      } else if (onChange) {
        onChange(dataUrls[0]);
      }
      addToast('Image compressed & ready to save in Firestore');
    } catch (err) {
      console.error('Image compression failed:', err);
      addToast('Could not process image file', 'info');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium text-[#090909]">{label}</label>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !processing && inputRef.current?.click()}
        className="border-2 border-dashed border-[#D6D3CD] hover:border-[#FF3193] rounded-xl p-5 text-center cursor-pointer transition-colors bg-[#F4F2EE]/50"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        {processing ? (
          <>
            <Loader2 className="w-5 h-5 text-[#FF3193] mx-auto mb-2 animate-spin" />
            <p className="text-xs font-medium text-[#090909]">Compressing image for Firestore...</p>
          </>
        ) : (
          <>
            <Upload className="w-5 h-5 text-[#FF3193] mx-auto mb-2" />
            <p className="text-xs font-medium text-[#090909]">
              Drag & drop or <span className="text-[#FF3193] underline">browse</span>
            </p>
            <p className="text-[11px] text-[#999999] mt-0.5">
              Auto-compressed for Firestore (PNG, JPG, WEBP)
            </p>
          </>
        )}
      </div>

      {/* Quick studio sample picker */}
      {!multiple && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-mono-meta uppercase text-[#999999] mr-1">
            Studio Presets:
          </span>
          {PRESET_SAMPLES.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => onChange(src)}
              className={`w-7 h-7 rounded-md overflow-hidden border transition-all cursor-pointer ${
                value === src ? 'border-[#FF3193] ring-2 ring-[#FF3193]/30' : 'border-[#E5E2DC]'
              }`}
              title="Use studio image"
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Single preview */}
      {!multiple && value && (
        <div className="relative inline-block">
          <img
            src={value}
            alt="Preview"
            className="w-24 h-24 rounded-xl object-cover border border-[#E5E2DC]"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#090909] text-white flex items-center justify-center hover:bg-[#FF3193] cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Multiple previews */}
      {multiple && values.length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {values.map((src, idx) => (
            <div key={`${idx}-${src.slice(0, 24)}`} className="relative">
              <img
                src={src}
                alt={`Gallery ${idx + 1}`}
                className="w-16 h-16 rounded-lg object-cover border border-[#E5E2DC]"
              />
              <button
                type="button"
                onClick={() => onChangeMultiple(values.filter((_, i) => i !== idx))}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#090909] text-white flex items-center justify-center hover:bg-[#FF3193] cursor-pointer"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {!multiple && !value && (
        <div className="flex items-center gap-1.5 text-[11px] text-[#999999]">
          <ImageIcon className="w-3.5 h-3.5" /> No image selected yet
        </div>
      )}
    </div>
  );
}
