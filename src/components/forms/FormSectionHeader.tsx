"use client";

import React from "react";
import type { ReactNode } from "react";

interface FormSectionHeaderProps {
  title: string;
  icon?: ReactNode;
  badge?: string;
}

export function FormSectionHeader({ title, icon, badge }: FormSectionHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-[#BBF7D0]/60 pb-1">
      <h2 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.02em] text-[#15803D]">
        {icon}
        {title}
      </h2>
      {badge && <span className="text-[12px] text-[#15803D]">{badge}</span>}
    </div>
  );
}
