"use client";

import React from "react";

interface TextFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  list?: string;
  className?: string;
}

export function TextField({
  id,
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  required,
  disabled,
  list,
  className = "w-full",
}: TextFieldProps) {
  const errorId = error ? `error-${id}` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-medium text-[#15803D] mb-1">
        {label}
        {required && <span className="text-[#991B1B]">*</span>}
      </label>
      <input
        id={id}
        type="text"
        list={list}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`mc-input px-3 py-2 ${className} ${error ? "border-[#EF4444]" : ""}`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-[12px] text-[#991B1B]">
          {error}
        </p>
      )}
    </div>
  );
}
