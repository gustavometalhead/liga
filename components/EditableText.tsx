import React, { useState, useEffect, useRef } from 'react';

interface EditableTextProps {
  value: string | number;
  onChange: (newValue: string) => void;
  className?: string;
  type?: 'text' | 'number';
  placeholder?: string;
}

export const EditableText: React.FC<EditableTextProps> = ({ 
  value, 
  onChange, 
  className = '', 
  type = 'text',
  placeholder = ''
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTempValue(value.toString());
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleBlur = () => {
    setIsEditing(false);
    onChange(tempValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    }
    if (e.key === 'Escape') {
      setTempValue(value.toString());
      setIsEditing(false);
    }
  };

  // Fix: Explicitly check if value is 0, otherwise 0 is falsy and returns placeholder
  const displayValue = value === 0 || value ? value : placeholder;

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type={type}
        value={tempValue}
        onChange={(e) => setTempValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={`bg-white/10 text-inherit border-b-2 border-white outline-none w-full min-w-[20px] text-center ${className}`}
      />
    );
  }

  return (
    <span 
      onClick={() => setIsEditing(true)} 
      className={`cursor-pointer hover:bg-white/10 hover:ring-2 hover:ring-black/20 rounded px-1 transition-all duration-200 select-none ${className}`}
      title="Click to edit"
    >
      {displayValue}
    </span>
  );
};