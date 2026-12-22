import { useRef } from 'react';
import { ImagePlus, Check } from 'lucide-react';

const LIBRARY = Object.values(
  import.meta.glob('/src/assets/**/*.{jpeg,jpg,png,webp}', { eager: true, import: 'default' }) as Record<string, string>,
).filter((src) => !/logo|hero\.png/.test(src));

/**
 * Pick a photo from the church library or upload one.
 * Uploads are preview-only (object URL) until Supabase Storage is connected.
 */
export const ImagePicker = ({ value, onChange }: { value: string; onChange: (src: string) => void }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="w-28 h-28 rounded-xl overflow-hidden bg-slate-100 ring-1 ring-slate-200 shrink-0">
          {value ? <img src={value} alt="Selected" className="w-full h-full object-cover" /> : null}
        </div>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover"
          >
            <ImagePlus className="w-4 h-4" /> Upload image
          </button>
          <p className="text-[11px] text-on-surface-variant max-w-[16rem]">
            Or choose a church photo below. Uploaded files are kept only until the page is refreshed (prototype).
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onChange(URL.createObjectURL(f));
            e.target.value = '';
          }}
        />
      </div>
      <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-40 overflow-y-auto pr-1">
        {LIBRARY.map((src) => (
          <button
            type="button"
            key={src}
            onClick={() => onChange(src)}
            className={`relative aspect-square rounded-lg overflow-hidden ring-2 transition-all ${value === src ? 'ring-primary' : 'ring-transparent hover:ring-slate-300'}`}
          >
            <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
            {value === src && (
              <span className="absolute inset-0 bg-primary/40 flex items-center justify-center text-white">
                <Check className="w-5 h-5" strokeWidth={3} />
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
