'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { InputField, type InputFieldProps } from './InputField';

/** InputField de contraseña con botón para mostrar u ocultar el valor. */
export const PasswordField = React.forwardRef<
  HTMLInputElement,
  Omit<InputFieldProps, 'type' | 'endAdornment'>
>((props, ref) => {
  const [visible, setVisible] = React.useState(false);

  return (
    <InputField
      {...props}
      ref={ref}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          className="rounded-chip p-1 text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
    />
  );
});
PasswordField.displayName = 'PasswordField';
