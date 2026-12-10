import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import type { RegisterRequest } from '@/features/auth/auth-api';

/**
 * Data collected across the signup steps (replaces the web's Redux `authSlice.formData`).
 * Lives in signup/_layout.tsx, so it's discarded when the user leaves the flow.
 */
export type SignupData = {
  email: string;
  username: string;
  nombre: string;
  apellido: string;
  fechaNacimiento: Date | null;
  genero: RegisterRequest['genero'] | null;
  terminosAceptados: boolean;
};

const initialData: SignupData = {
  email: '',
  username: '',
  nombre: '',
  apellido: '',
  fechaNacimiento: null,
  genero: null,
  terminosAceptados: false,
};

type SignupContextValue = {
  data: SignupData;
  update: (patch: Partial<SignupData>) => void;
};

const SignupContext = createContext<SignupContextValue | null>(null);

export function SignupProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [data, setData] = useState<SignupData>(initialData);
  const value = useMemo(
    () => ({ data, update: (patch: Partial<SignupData>) => setData((d) => ({ ...d, ...patch })) }),
    [data]
  );
  return <SignupContext value={value}>{children}</SignupContext>;
}

export function useSignup(): SignupContextValue {
  const value = use(SignupContext);
  if (!value) throw new Error('useSignup must be used inside <SignupProvider>');
  return value;
}

/** Local calendar date as YYYY-MM-DD (toISOString would shift it by the UTC offset). */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
