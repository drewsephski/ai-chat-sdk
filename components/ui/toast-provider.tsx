import React, { createContext, useContext } from 'react';
import { toast as sonnerToast, Toaster } from 'sonner';

interface ToastOptions {
  duration?: number;
  description?: string;
  action?: {
    label: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  };
}

interface ToastMethods {
  success: (message: string, options?: ToastOptions) => string | number;
  error: (message: string, options?: ToastOptions) => string | number;
  info: (message: string, options?: ToastOptions) => string | number;
  warning: (message: string, options?: ToastOptions) => string | number;
  loading: (message: string, options?: ToastOptions) => string | number;
  promise: (promise: Promise<unknown>, options: { loading: string; success: string; error: string }) => Promise<unknown>;
  dismiss: (toastId?: string | number) => void;
}

interface ToastContextType {
  toast: ToastMethods;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context.toast;
};

interface ToastProviderProps {
  children: React.ReactNode;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  expand?: boolean;
  visibleToasts?: number;
  closeButton?: boolean;
  richColors?: boolean;
  duration?: number;
  gap?: number;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  position = 'bottom-right',
  expand = false,
  visibleToasts = 3,
  closeButton = false,
  richColors = true,
  duration = 4000,
  gap = 14,
}) => {
  const toast: ToastMethods = {
    success: (message: string, options?: ToastOptions) => sonnerToast.success(message, { duration, ...options }),
    error: (message: string, options?: ToastOptions) => sonnerToast.error(message, { duration, ...options }),
    info: (message: string, options?: ToastOptions) => sonnerToast.info(message, { duration, ...options }),
    warning: (message: string, options?: ToastOptions) => sonnerToast.warning(message, { duration, ...options }),
    loading: (message: string, options?: ToastOptions) => sonnerToast.loading(message, { duration, ...options }),
    promise: (promise: Promise<unknown>, options: { loading: string; success: string; error: string }) => {
      return sonnerToast.promise(promise, {
        loading: options.loading,
        success: options.success,
        error: options.error,
        duration,
      }) as unknown as Promise<unknown>;
    },
    dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <Toaster
        position={position}
        expand={expand}
        visibleToasts={visibleToasts}
        closeButton={closeButton}
        richColors={richColors}
        gap={gap}
        toastOptions={{
          style: {
            background: 'hsl(var(--background))',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--foreground))',
            fontSize: '14px',
            borderRadius: '8px',
            padding: '12px 16px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
          className: 'aui-toast',
        }}
      />
    </ToastContext.Provider>
  );
};
