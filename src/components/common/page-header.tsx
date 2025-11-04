
import React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode; // For actions like buttons
}

export const PageHeader = ({ title, description, children }: PageHeaderProps) => {
  return (
    <div className="mb-6 border-b pb-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="mt-1 text-muted-foreground">{description}</p>
          )}
        </div>
        {children && <div className="flex items-center gap-2 self-start sm:self-center shrink-0">{children}</div>}
      </div>
    </div>
  );
};
