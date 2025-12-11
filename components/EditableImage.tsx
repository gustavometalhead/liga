import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

interface EditableImageProps {
  src: string;
  alt: string;
  onImageUpload: (file: File) => void;
  className?: string;
  containerClassName?: string;
}

export const EditableImage: React.FC<EditableImageProps> = ({ 
  src, 
  alt, 
  onImageUpload, 
  className = '',
  containerClassName = ''
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
    // Reset value to allow uploading the same file again if needed
    if (event.target) {
      event.target.value = '';
    }
  };

  return (
    <div 
      className={`relative group cursor-pointer flex items-center justify-center ${containerClassName}`} 
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      
      <img 
        src={src} 
        alt={alt} 
        className={`transition-opacity duration-300 group-hover:opacity-70 ${className}`}
      />
      
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/40 rounded-full sm:rounded-none pointer-events-none">
        <Upload className="text-white w-6 h-6 drop-shadow-md" />
      </div>
    </div>
  );
};
